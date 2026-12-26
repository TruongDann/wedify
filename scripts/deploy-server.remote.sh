#!/usr/bin/env bash
# Server half of scripts/deploy-server.ps1. Runs in ~/wedify after the images wedify-{api,web}:$TAG
# have been loaded into Docker on this host (no registry pull, unlike deploy/deploy.sh).
# Order: back up DB -> up (API applies migrations on start) -> wait healthy -> record tag in .env.
# On failure it rolls back to the previous tag (migrations are NOT reverted; restore from backups/ if needed).
set -Eeuo pipefail
cd "$(dirname "$0")"

TAG="${1:?missing TAG}"
IMAGE_PREFIX="${IMAGE_PREFIX:-wedify}"
KEEP_BACKUPS="${KEEP_BACKUPS:-14}"
KEEP_IMAGES="${KEEP_IMAGES:-3}"
[ -f .env ] && [ -f api.env ] || { echo "Missing .env or api.env in $PWD"; exit 1; }
for r in api web; do
  docker image inspect "$IMAGE_PREFIX-$r:$TAG" >/dev/null 2>&1 || { echo "Image $IMAGE_PREFIX-$r:$TAG not loaded"; exit 1; }
done
OWNER="$(stat -c %u:%g .)"
mkdir -p backups

# Same .env handling as deploy/deploy.sh, so both deploy paths stay interchangeable.
set_env() {
  local key="$1" value="$2" tmp
  tmp="$(mktemp)"
  grep -v "^${key}=" .env > "$tmp" || true
  echo "${key}=${value}" >> "$tmp"
  cat "$tmp" > .env
  rm -f "$tmp"
}
current() { grep -E "^$1=" .env | tail -1 | cut -d= -f2-; }

PREV_PREFIX="$(current IMAGE_PREFIX || true)"; PREV_PREFIX="${PREV_PREFIX:-wedify}"
PREV_TAG="$(current TAG || true)"; PREV_TAG="${PREV_TAG:-latest}"
echo ">> Deploying $IMAGE_PREFIX:$TAG (previous: $PREV_PREFIX:$PREV_TAG)"

if [ "${SKIP_BACKUP:-0}" != "1" ] && docker compose ps --status running --services 2>/dev/null | grep -qx mysql; then
  F="backups/db-$(date +%Y%m%d-%H%M%S)-pre-${TAG}.sql.gz"
  echo ">> Backing up DB -> $F"
  docker compose exec -T mysql sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers --default-character-set=utf8mb4 "$MYSQL_DATABASE"' 2>/dev/null | gzip > "$F"
  zcat "$F" | tail -1 | grep -q 'Dump completed' || { echo "Incomplete backup, aborting"; rm -f "$F"; exit 1; }
  ls -1t backups/db-*.sql.gz | tail -n +$((KEEP_BACKUPS + 1)) | xargs -r rm -f
fi

rollback() {
  echo "!! Deploy failed"
  docker compose logs --tail=80 api web || true
  if [ "$PREV_PREFIX:$PREV_TAG" != "$IMAGE_PREFIX:$TAG" ]; then
    echo "!! Rolling back to $PREV_PREFIX:$PREV_TAG"
    IMAGE_PREFIX="$PREV_PREFIX" TAG="$PREV_TAG" docker compose up -d --remove-orphans || true
  fi
  chown -R "$OWNER" backups 2>/dev/null || true
  exit 1
}
trap rollback ERR

export IMAGE_PREFIX TAG
docker compose up -d --remove-orphans --wait --wait-timeout 240

trap - ERR
set_env IMAGE_PREFIX "$IMAGE_PREFIX"
set_env TAG "$TAG"
chown -R "$OWNER" backups 2>/dev/null || true
docker compose logs api 2>&1 | grep -E 'Applying migration|No pending migrations|successfully applied' | tail -5 || true

# Keep the newest KEEP_IMAGES tags per image plus the previous one (for rollback); never touch other projects.
for repo in "$IMAGE_PREFIX-api" "$IMAGE_PREFIX-web"; do
  docker image ls "$repo" --format '{{.Tag}}' | grep -v '^<none>$' | tail -n +$((KEEP_IMAGES + 1)) | while read -r t; do
    { [ "$t" = "$TAG" ] || [ "$t" = "$PREV_TAG" ]; } && continue
    docker rmi "$repo:$t" >/dev/null 2>&1 || true
  done
done
docker image prune -f >/dev/null || true
docker compose ps --format '{{.Name}}  {{.Status}}'
echo ">> Done: $TAG"
