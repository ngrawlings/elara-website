#!/usr/bin/env bash
# Deploy the site to elaracore.eu: sync source, build on the server, restart.
set -euo pipefail

HOST="${DEPLOY_HOST:-root@elaracore.eu}"
DEST=/srv/elara-silicon/app
cd "$(dirname "$0")/.."

rsync -az --delete \
  --exclude node_modules --exclude .next --exclude .git --exclude infomercials --exclude research --exclude narration \
  --exclude 'next-env.d.ts' --exclude '.env*' \
  ./ "$HOST:$DEST/"

ssh "$HOST" "set -e
chown -R web:web $DEST
runuser -u web -- bash -c 'cd $DEST && npm ci --no-audit --no-fund && npm run build'
systemctl enable --now elara-silicon >/dev/null 2>&1
systemctl restart elara-silicon
sleep 2
systemctl is-active elara-silicon"

echo "Deployed: https://elaracore.eu"
