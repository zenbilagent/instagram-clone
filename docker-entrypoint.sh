#!/bin/sh
set -e

PG_URL="${DATABASE_URL%%\?*}"

until pg_isready -d "$PG_URL" >/dev/null 2>&1; do
  echo "postgres bekleniyor..."
  sleep 2
done

npx prisma migrate deploy
exec npx next start -p 3000 -H 0.0.0.0
