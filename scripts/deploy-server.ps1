<#
.SYNOPSIS
  Deploy any branch/commit straight to the self-hosted server, without GitHub Actions and without merging.

.DESCRIPTION
  1. Checks out the commit into a temporary worktree (deploy/ files are taken from -DeployRef if the commit lacks them).
  2. Builds wedify-api:<tag> and wedify-web:<tag> locally with Docker Desktop (starts it, and clears the stale
     socket files that make it crash on start, if needed).
  3. Streams the images to the server over SSH (docker save | ssh docker load), copies docker-compose.yml.
  4. On the server (scripts/deploy-server.remote.sh): backs up the DB, `docker compose up --wait`
     (API runs Prisma migrations on start), records the tag in .env, rolls back to the previous tag on failure.
  5. Smoke-tests the public site and API.
  Only committed code is deployed. Server secrets stay in ~/wedify/.env and ~/wedify/api.env.

.EXAMPLE
  npm run deploy:server                                   # current HEAD
  npm run deploy:server -- -Ref feat/48-add-ivory-keepsake-template-quick-text-e
  npm run deploy:server -- -Ref origin/dev -SkipBackup
  npm run deploy:server -- -DryRun                        # build only, touch nothing on the server
#>
[CmdletBinding()]
param(
  [string]$Ref = 'HEAD',
  [string]$Server = 'khang@192.168.100.5',
  [string]$RemoteDir = 'wedify',  # relative to the SSH user's home
  [string]$DeployRef = 'origin/chore/45-add-docker-self-host-setup-and-sync-pris',
  [string]$SiteUrl = 'https://wedify.365home.vn',
  [string]$ApiUrl = 'https://api-wedify.365home.vn/api/v1',
  [string]$RequirePremium = 'false',
  [switch]$SkipBackup,
  [switch]$NoCache,
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
[Console]::OutputEncoding = $utf8
$started = Get-Date

function Step($msg) { Write-Host "==> $msg" -ForegroundColor Cyan }
function Note($msg) { Write-Host "    $msg" -ForegroundColor DarkGray }
# Best-effort native call: ignores failures and stderr (PS 5.1 turns redirected stderr into terminating errors).
function Invoke-Quiet([scriptblock]$block) {
  $old = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
  try { & $block 2>$null | Out-Null } catch { } finally { $ErrorActionPreference = $old }
}
function Invoke-Native([string]$exe, [string[]]$arguments) {
  & $exe @arguments
  if ($LASTEXITCODE -ne 0) { throw "$exe $($arguments -join ' ') failed (exit $LASTEXITCODE)" }
}

# ---------- Docker Desktop ----------
function Test-DockerEngine {
  $job = Start-Job { docker info --format '{{.ServerVersion}}' 2>$null; $LASTEXITCODE }
  if (-not (Wait-Job $job -Timeout 15)) { Remove-Job $job -Force; return $false }
  $code = (Receive-Job $job)[-1]; Remove-Job $job -Force
  return ($code -eq 0)
}
function Get-DockerDesktopProcess {
  Get-Process | Where-Object { $_.Name -match '^(Docker Desktop|com\.docker\..*|docker-desktop|docker-ai)$' }
}
# Docker Desktop on this machine sometimes cannot delete its own unix socket files after a crash
# ("remove ...\engine.sock: The file cannot be accessed by the system") and quits with an error dialog.
# The sockets are only ever stale while Docker is stopped, so move their folders aside; Docker recreates them.
function Move-StaleDockerSockets {
  $ts = Get-Date -Format 'yyyyMMddHHmmss'
  foreach ($dir in @("$env:LOCALAPPDATA\Docker\run", "$env:LOCALAPPDATA\docker-secrets-engine")) {
    if (-not (Test-Path $dir)) { continue }
    $sockets = Get-ChildItem $dir -Force -ErrorAction SilentlyContinue | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }
    if ($sockets) {
      Rename-Item $dir "$(Split-Path $dir -Leaf).stale-$ts"
      Note "moved stale sockets aside: $dir"
    }
  }
  Remove-Item "$env:LOCALAPPDATA\Docker\backend.error.json" -ErrorAction SilentlyContinue
}
function Start-DockerEngine {
  if (Test-DockerEngine) { return }
  $exe = "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
  if (-not (Test-Path $exe)) { throw "Docker Desktop not found at $exe" }
  $errFile = "$env:LOCALAPPDATA\Docker\backend.error.json"
  for ($attempt = 1; $attempt -le 3; $attempt++) {
    if ((Test-Path $errFile) -or -not (Get-DockerDesktopProcess)) {
      Step "Starting Docker Desktop (attempt $attempt)"
      Get-DockerDesktopProcess | Stop-Process -Force -ErrorAction SilentlyContinue
      Start-Sleep -Seconds 3
      Move-StaleDockerSockets
      Start-Process $exe
    } else {
      Step 'Waiting for Docker Desktop to finish starting'
    }
    $deadline = (Get-Date).AddMinutes(4)
    while ((Get-Date) -lt $deadline) {
      Start-Sleep -Seconds 5
      if (Test-DockerEngine) { Note 'Docker engine is ready'; return }
      if (Test-Path $errFile) { Note 'Docker Desktop reported a start error, retrying'; break }
    }
  }
  throw 'Docker engine did not start. Open Docker Desktop and check its error dialog.'
}

# ---------- main ----------
Set-Location (git rev-parse --show-toplevel)
$repo = (Get-Location).Path

Step 'Resolving commit'
Invoke-Native git @('fetch', '--quiet', 'origin')
$sha = (git rev-parse --verify --quiet "$Ref^{commit}")
if (-not $sha) { $sha = (git rev-parse --verify --quiet "origin/$Ref^{commit}") }
if (-not $sha) { throw "Unknown ref: $Ref" }
$short = $sha.Substring(0, 7)
$tag = "local-$short"
Note "$Ref -> $short  $(git log -1 --format=%s $sha)"
if ($Ref -eq 'HEAD' -and (git status --porcelain --untracked-files=no)) {
  Write-Warning 'You have uncommitted changes: they are NOT deployed (only committed code is).'
}
$branch = $null
Invoke-Quiet { $script:branch = git rev-parse --abbrev-ref $Ref }
if ($branch -and $branch -ne 'HEAD') {
  $remoteSha = git rev-parse --verify --quiet "origin/$branch^{commit}"
  if ($remoteSha -and $remoteSha -ne $sha) { Write-Warning "$branch differs from origin/$branch (deploying the local commit $short)." }
}

Start-DockerEngine

$wt = Join-Path ([IO.Path]::GetTempPath()) "wedify-deploy-$short"
try {
  Step "Preparing worktree $wt"
  if (Test-Path $wt) { Invoke-Quiet { git worktree remove --force $wt }; Remove-Item $wt -Recurse -Force -ErrorAction SilentlyContinue }
  Invoke-Quiet { git worktree prune }
  Invoke-Native git @('worktree', 'add', '--detach', '--quiet', $wt, $sha)
  # The Docker setup (deploy/, standalone next.config, schema sync migration) lives on $DeployRef until it is merged
  # into dev/main: merge it into the throwaway worktree when the commit does not contain it yet.
  git merge-base --is-ancestor $DeployRef $sha
  if ($LASTEXITCODE -ne 0) {
    Note "merging $DeployRef (Docker setup) into the build"
    git -C $wt merge --quiet --no-edit --no-ff $DeployRef
    if ($LASTEXITCODE -ne 0) { throw "Merging $DeployRef into $short conflicts; merge it into your branch first." }
  }
  if (-not (Test-Path "$wt\deploy\web.Dockerfile")) { throw "No deploy/web.Dockerfile in the build (DeployRef $DeployRef)." }

  # Public build-time values (client ids are public); never read server secrets here.
  $envLocal = @{}
  if (Test-Path "$repo\.env.local") {
    Get-Content "$repo\.env.local" | ForEach-Object {
      if ($_ -match '^\s*(NEXT_PUBLIC_[A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$') { $envLocal[$Matches[1]] = $Matches[2] }
    }
  }
  $cache = @(); if ($NoCache) { $cache = @('--no-cache') }

  Step "Building wedify-api:$tag"
  Invoke-Native docker (@('build', '-q') + $cache + @('-f', "$wt\deploy\api.Dockerfile", '-t', "wedify-api:$tag", "$wt\api"))
  Step "Building wedify-web:$tag"
  Invoke-Native docker (@('build', '-q') + $cache + @(
      '-f', "$wt\deploy\web.Dockerfile",
      '--build-arg', "NEXT_PUBLIC_API_URL=$ApiUrl",
      '--build-arg', "NEXT_PUBLIC_REQUIRE_PREMIUM=$RequirePremium",
      '--build-arg', "NEXT_PUBLIC_GOOGLE_CLIENT_ID=$($envLocal['NEXT_PUBLIC_GOOGLE_CLIENT_ID'])",
      '--build-arg', "NEXT_PUBLIC_FACEBOOK_APP_ID=$($envLocal['NEXT_PUBLIC_FACEBOOK_APP_ID'])",
      '-t', "wedify-web:$tag", $wt))

  if ($DryRun) { Step "Dry run: images wedify-{api,web}:$tag built, server untouched"; return }

  Step "Checking $Server"
  Invoke-Native ssh @('-o', 'BatchMode=yes', '-o', 'ConnectTimeout=10', $Server, "test -f $RemoteDir/.env && test -f $RemoteDir/api.env")

  Step 'Uploading compose file and deploy helper'
  Invoke-Native scp @('-q', "$wt\deploy\docker-compose.yml", "${Server}:$RemoteDir/docker-compose.yml")
  Invoke-Native scp @('-q', "$repo\scripts\deploy-server.remote.sh", "${Server}:$RemoteDir/.deploy-local.sh")

  Step 'Sending images (docker save | ssh docker load)'
  # cmd.exe pipes bytes untouched; a PowerShell 5.1 pipe would corrupt the tar stream.
  cmd /c "docker save wedify-api:$tag wedify-web:$tag | ssh -o BatchMode=yes $Server docker load"
  if ($LASTEXITCODE -ne 0) { throw 'Sending images failed' }

  Step 'Deploying on the server'
  $skip = if ($SkipBackup) { '1' } else { '0' }
  Invoke-Native ssh @('-o', 'BatchMode=yes', $Server,
    "sed -i 's/\r$//' $RemoteDir/.deploy-local.sh && SKIP_BACKUP=$skip bash $RemoteDir/.deploy-local.sh $tag")

  Step 'Smoke test'
  $failed = @()
  foreach ($url in @("$SiteUrl/", "$ApiUrl/plans")) {
    $code = curl.exe -s -o NUL -w '%{http_code}' --max-time 30 $url
    Note "$code  $url"
    if ($code -ne '200') { $failed += $url }
  }
  if ($failed) { throw "Deployed, but these URLs are not 200: $($failed -join ', ')" }

  $mins = [Math]::Round(((Get-Date) - $started).TotalMinutes, 1)
  Write-Host "Deployed $short ($tag) to $SiteUrl in $mins min" -ForegroundColor Green
}
finally {
  Invoke-Quiet { git worktree remove --force $wt }
  Invoke-Quiet { git worktree prune }
  # Keep only this build's local images; older local-* tags are just disk usage.
  foreach ($name in @('wedify-api', 'wedify-web')) {
    Invoke-Quiet {
      docker image ls $name --format '{{.Tag}}' | Where-Object { $_ -like 'local-*' -and $_ -ne $tag } |
        ForEach-Object { docker rmi "${name}:$_" }
    }
  }
}
