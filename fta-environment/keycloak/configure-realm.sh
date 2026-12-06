#!/usr/bin/env bash
set -euo pipefail

KC="/opt/keycloak/bin"
"$KC/kc.sh" start-dev --http-port 7080 --https-port 7443 --import-realm &
KC_PID=$!

cleanup() {
  kill "$KC_PID" 2>/dev/null || true
}
trap cleanup EXIT

until "$KC/kcadm.sh" config credentials \
  --server http://localhost:7080 \
  --realm master \
  --user "${KEYCLOAK_ADMIN:-admin}" \
  --password "${KEYCLOAK_ADMIN_PASSWORD:-admin}" >/dev/null 2>&1; do
  if ! kill -0 "$KC_PID" 2>/dev/null; then
    wait "$KC_PID"
    exit 1
  fi
  sleep 3
done

# Grant only the user-query and user-management permissions required by this service.
"$KC/kcadm.sh" add-roles -r football-app \
  --uusername service-account-user-management-admin \
  --cclientid realm-management \
  --rolename manage-users \
  --rolename view-users \
  --rolename query-users

wait "$KC_PID"
