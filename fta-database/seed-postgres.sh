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

assert_min_rows() {
  local database="$1"
  local table="$2"
  local count
  count=$(psql --tuples-only --no-align --username="$POSTGRES_USER" --dbname="$database" --command="SELECT COUNT(*) FROM $table")
  if [[ "$count" -lt 300 ]]; then
    echo "Seed validation failed: $database.$table contains $count rows (expected at least 300)." >&2
    exit 1
  fi
  echo "Validated $database.$table: $count rows"
}

assert_min_rows builder builders
assert_min_rows injury injuries
assert_min_rows organizer organizers
assert_min_rows referee referees
