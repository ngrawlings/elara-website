#!/usr/bin/env bash
# Deploy the site to elaracore.eu: sync source, build on the server, restart.
set -euo pipefail

HOST="${DEPLOY_HOST:-root@elaracore.eu}"
DEST=/srv/elara-silicon/app
cd "$(dirname "$0")/.."

rsync -az --delete \
  --exclude node_modules --exclude .next --exclude .git --exclude infomercials --exclude research --exclude narration --exclude .data \
  --exclude 'next-env.d.ts' --exclude '.env*' \
  ./ "$HOST:$DEST/"

ssh "$HOST" "set -e
# The forum database lives outside the app folder, which every deploy replaces.
install -d -o web -g web -m 700 /srv/elara-silicon/data
mkdir -p /etc/systemd/system/elara-silicon.service.d
# Secrets (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, later mail settings) live in a root-only file on the server.
printf '[Service]\\nEnvironment=FORUM_DB=/srv/elara-silicon/data/forum.db\\nEnvironmentFile=-/etc/elara-silicon/forum.env\\n' > /etc/systemd/system/elara-silicon.service.d/forum.conf
systemctl daemon-reload
chown -R web:web $DEST
runuser -u web -- bash -c 'cd $DEST && npm ci --no-audit --no-fund && npm run build'
systemctl enable --now elara-silicon >/dev/null 2>&1
systemctl restart elara-silicon
sleep 2
systemctl is-active elara-silicon"

echo "Deployed: https://elaracore.eu"
