#!/usr/bin/env bash
# Pruebas visuales del hero de Ularion (antes vs después). Ejecutar FUERA del sandbox de Claude:
#   bash scripts/ularion-hero-pruebas.sh
# "Antes" = commit 6734198 (último push previo a la nueva animación), en un worktree temporal.
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="$PWD"
LOG="${TMPDIR:-/tmp}/ularion-hero"
mkdir -p "$LOG"
ANTES_REF="${ANTES_REF:-6734198}"

NEXT_TELEMETRY_DISABLED=1 npx next build >"$LOG/build.log" 2>&1 || { echo "Build falló: $LOG/build.log"; exit 1; }
npx next start -H 127.0.0.1 -p 3123 >"$LOG/start.log" 2>&1 & PIDS="$!"
cleanup() { kill $PIDS 2>/dev/null || true; }
trap cleanup EXIT

OLD="${TMPDIR:-/tmp}/ularion-hero-antes"
if [[ ! -d "$OLD" ]]; then
  git worktree add --detach "$OLD" "$ANTES_REF" >/dev/null
  ln -s "$REPO/node_modules" "$OLD/node_modules"
fi
(cd "$OLD" && NEXT_TELEMETRY_DISABLED=1 npx next dev -H 127.0.0.1 -p 3124 >"$LOG/antes.log" 2>&1) & PIDS="$PIDS $!"

for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3123/ && break; sleep 1; done
for i in $(seq 1 120); do curl -s -o /dev/null http://127.0.0.1:3124/ && break; sleep 1; done
curl -s -o /dev/null http://127.0.0.1:3124/ || true # first dev compile

BASE=http://127.0.0.1:3123 BASE_ANTES=http://127.0.0.1:3124 node scripts/ularion-hero-pruebas.cjs
echo "Worktree temporal de 'antes': $OLD (bórralo con: git worktree remove --force $OLD)"
