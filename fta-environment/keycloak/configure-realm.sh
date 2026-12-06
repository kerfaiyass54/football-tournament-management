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

# Set the confidential client secret from the deployment environment.
CLIENT_UUID=$("$KC/kcadm.sh" get clients -r football-app -q clientId=user-management-admin --fields id --format csv --noquotes | head -n 1)
if [[ -z "$CLIENT_UUID" ]]; then
  echo "user-management-admin client was not imported" >&2
  exit 1
fi
if [[ -n "${KEYCLOAK_ADMIN_CLIENT_SECRET:-}" ]]; then
  "$KC/kcadm.sh" update "clients/$CLIENT_UUID" -r football-app -s "secret=$KEYCLOAK_ADMIN_CLIENT_SECRET"
fi

# Grant only the user-query and user-management permissions required by this service.
"$KC/kcadm.sh" add-roles -r football-app \
  --uusername service-account-user-management-admin \
  --cclientid realm-management \
  --rolename manage-users \
  --rolename view-users \
  --rolename query-users \
  --rolename view-realm

# Optional first application administrator. Supply a strong password through .env.
if [[ -n "${FTA_BOOTSTRAP_ADMIN_PASSWORD:-}" ]]; then
  ADMIN_USERNAME="${FTA_BOOTSTRAP_ADMIN_USERNAME:-platform-admin}"
  ADMIN_EMAIL="${FTA_BOOTSTRAP_ADMIN_EMAIL:-platform-admin@example.local}"
  if ! "$KC/kcadm.sh" get users -r football-app -q "username=$ADMIN_USERNAME" --fields username | grep -q "$ADMIN_USERNAME"; then
    "$KC/kcadm.sh" create users -r football-app \
      -s "username=$ADMIN_USERNAME" -s "email=$ADMIN_EMAIL" -s enabled=true \
      -s 'attributes.actorType=["ADMIN"]' -s 'attributes.actorReferenceId=["platform"]'
  fi
  "$KC/kcadm.sh" set-password -r football-app --username "$ADMIN_USERNAME" \
    --new-password "$FTA_BOOTSTRAP_ADMIN_PASSWORD" --temporary
  "$KC/kcadm.sh" add-roles -r football-app --uusername "$ADMIN_USERNAME" --rolename ADMIN
fi

wait "$KC_PID"
