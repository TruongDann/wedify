#!/usr/bin/env bash
# Deploy a built release on the server. Called by .github/workflows/deploy.yml on the self-hosted runner,
# or by hand:  ~/wedify/deploy.sh ghcr.io/truongdann/wedify sha-1a2b3c4
# Order: pull images -> back up DB -> up (API applies migrations on start) -> wait healthy -> record tag.
# On failure it rolls back to the previous tag (migrations are NOT reverted; restore from backups/ if needed).
set -Eeuo pipefail
cd "$(dirname "$0")"

IMAGE_PREFIX="${1:?missing IMAGE_PREFIX}"
TAG="${2:?missing TAG}"
[ -f .env ] && [ -f api.env ] || { echo "Missing .env or api.env in $PWD"; exit 1; }
KEEP_BACKUPS="${KEEP_BACKUPS:-14}"
KEEP_IMAGES="${KEEP_IMAGES:-3}"
OWNER="$(stat -c %u:%g .)"
mkdir -p backups

# Update IMAGE_PREFIX/TAG in .env in place (keeps owner and mode), so plain `docker compose` uses the live release.
set_env() {
  local key="$1" value="$2" tmp
  tmp="$(mktemp)"
  grep -v "^${key}=" .env > "$tmp" || true
  echo "${key}=${value}" >> "$tmp"
  cat "$tmp" > .env
  rm -f "$tmp"
}
current() { grep -E "^$1=" .env | tail -1 | cut -d= -f2-; }

PREV_PREFIX="$(current IMAGE_PREFIX || true)"
PREV_TAG="$(current TAG || true)"
echo ">> Deploying $IMAGE_PREFIX:$TAG (previous: ${PREV_PREFIX:-wedify}:${PREV_TAG:-latest})"

export IMAGE_PREFIX TAG
docker compose pull api web

if docker compose ps --status running --services 2>/dev/null | grep -qx mysql; then
  F="backups/db-$(date +%Y%m%d-%H%M%S)-pre-${TAG}.sql.gz"
  echo ">> Backing up DB -> $F"
  docker compose exec -T mysql sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers --default-character-set=utf8mb4 "$MYSQL_DATABASE"' | gzip > "$F"
  [ -s "$F" ] || { echo "Empty backup, aborting"; rm -f "$F"; exit 1; }
  ls -1t backups/db-*.sql.gz | tail -n +$((KEEP_BACKUPS + 1)) | xargs -r rm -f
fi

rollback() {
  echo "!! Deploy failed"
  docker compose logs --tail=80 api web || true
  if [ -n "$PREV_TAG" ] && [ "$PREV_PREFIX:$PREV_TAG" != "$IMAGE_PREFIX:$TAG" ]; then
    echo "!! Rolling back to ${PREV_PREFIX}:${PREV_TAG}"
    IMAGE_PREFIX="$PREV_PREFIX" TAG="$PREV_TAG" docker compose up -d --remove-orphans || true
  fi
  chown -R "$OWNER" backups 2>/dev/null || true
  exit 1
}
trap rollback ERR

docker compose up -d --remove-orphans --wait --wait-timeout 240

trap - ERR
set_env IMAGE_PREFIX "$IMAGE_PREFIX"
set_env TAG "$TAG"
chown -R "$OWNER" backups 2>/dev/null || true

# Keep the newest KEEP_IMAGES tags per image plus the previous one (for rollback); never touch other projects.
for repo in "$IMAGE_PREFIX-api" "$IMAGE_PREFIX-web"; do
  docker image ls "$repo" --format '{{.Tag}}' | grep -v '^<none>$' | tail -n +$((KEEP_IMAGES + 1)) | while read -r t; do
    { [ "$t" = "$TAG" ] || [ "$t" = "$PREV_TAG" ]; } && continue
    docker rmi "$repo:$t" >/dev/null 2>&1 || true
  done
done
docker image prune -f >/dev/null || true
docker compose ps
echo ">> Done: $TAG"
