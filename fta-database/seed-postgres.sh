#!/usr/bin/env bash
set -euo pipefail

for database in builder injury organizer referee user_management; do
  if ! psql --username="$POSTGRES_USER" --dbname=postgres --tuples-only --no-align \
    --command="SELECT 1 FROM pg_database WHERE datname = '$database'" | grep -q 1; then
    createdb --username="$POSTGRES_USER" "$database"
  fi
done

psql --set=ON_ERROR_STOP=1 --username="$POSTGRES_USER" --dbname=builder --file=/seed/init.sql
psql --set=ON_ERROR_STOP=1 --username="$POSTGRES_USER" --dbname=injury --file=/seed/injury/init.sql
psql --set=ON_ERROR_STOP=1 --username="$POSTGRES_USER" --dbname=organizer --file=/seed/organizer/init.sql
psql --set=ON_ERROR_STOP=1 --username="$POSTGRES_USER" --dbname=referee --file=/seed/referee/init.sql
