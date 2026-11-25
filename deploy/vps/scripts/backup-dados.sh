#!/bin/sh
# Backup diário dos dados da API do protótipo em uso real (DEC-028): cópia consistente do
# SQLite (VACUUM INTO, feito dentro do container, com a API no ar) e a pasta de fotos.
# Retenção de 14 dias. Roda no crontab do usuário deploy (ver deploy/vps/README.md).
# Restaurar: parar a API, extrair o pacote em dados/ (mk.sqlite e fotos/) e subir a API.
set -eu

SITE=${SITE:-/opt/mksia/sites/mk-autoparts}
DESTINO="$SITE/backups/dados"
TEMP=backup-temp.sqlite
DATA=$(date -u +%Y%m%dT%H%M%SZ)

umask 077
mkdir -p "$DESTINO"
cd "$SITE"
rm -f "dados/$TEMP"

docker compose exec -T api node -e "
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync('/dados/mk.sqlite');
db.exec(\"VACUUM INTO '/dados/$TEMP'\");
db.close();
"

mkdir -p dados/fotos
tar -czf "$DESTINO/mk-dados-$DATA.tar.gz" -C dados \
  --transform "s|^$TEMP\$|mk.sqlite|" "$TEMP" fotos
rm -f "dados/$TEMP"

find "$DESTINO" -name 'mk-dados-*.tar.gz' -mtime +14 -delete
echo "$(date -u +%FT%TZ) backup ok: mk-dados-$DATA.tar.gz"
