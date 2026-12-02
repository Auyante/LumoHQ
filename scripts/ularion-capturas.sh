#!/usr/bin/env bash
# Capturas de la home de Ularion (y de la home anterior de Lumo HP, para la comparativa).
# Ejecutar FUERA del sandbox de Claude, desde la raíz del repo:
#   bash scripts/ularion-capturas.sh            # solo Ularion
#   bash scripts/ularion-capturas.sh --antes    # + home anterior (etiqueta pre-ularion-2026-12-01)
set -euo pipefail
cd "$(dirname "$0")/.."
REPO="$PWD"
LOG="${TMPDIR:-/tmp}/ularion-capturas"
mkdir -p "$LOG"

NEXT_TELEMETRY_DISABLED=1 npx next build >"$LOG/build.log" 2>&1 || { echo "Build falló: $LOG/build.log"; exit 1; }
npx next start -H 127.0.0.1 -p 3123 >"$LOG/start.log" 2>&1 & SRV=$!
PIDS="$SRV"
cleanup() { kill $PIDS 2>/dev/null || true; }
trap cleanup EXIT

ANTES=""
if [[ "${1:-}" == "--antes" ]]; then
  OLD="${TMPDIR:-/tmp}/lumo-antes"
  if [[ ! -d "$OLD" ]]; then
    git worktree add --detach "$OLD" pre-ularion-2026-12-01 >/dev/null
    ln -s "$REPO/node_modules" "$OLD/node_modules"
  fi
  (cd "$OLD" && NEXT_TELEMETRY_DISABLED=1 npx next dev -H 127.0.0.1 -p 3124 >"$LOG/antes.log" 2>&1) & PIDS="$PIDS $!"
  ANTES="http://127.0.0.1:3124"
fi

for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:3123/ && break; sleep 1; done
if [[ -n "$ANTES" ]]; then for i in $(seq 1 90); do curl -s -o /dev/null "$ANTES/" && break; sleep 1; done; curl -s -o /dev/null "$ANTES/" || true; fi

BASE=http://127.0.0.1:3123 BASE_ANTES="$ANTES" node scripts/ularion-capturas.cjs
if [[ -n "$ANTES" ]]; then echo "Worktree temporal de la versión anterior: $OLD (bórralo con: git worktree remove --force $OLD)"; fi
