#!/usr/bin/env bash
set -u

APP_DIR="/app/applet"
PID_FILE="/tmp/keepalive.pid"
LOG_FILE="/app/applet/keepalive.log"
DEV_LOG="/app/applet/dev.log"
HEALTH_URL="http://127.0.0.1:3000/api/health"
INTERVAL_SEC=10

log() {
  echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] $1" >> "$LOG_FILE"
}

is_port_3000_listening() {
  ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE '(^|:)3000$'
}

# Ensure only one keepalive instance runs at a time
if [ -f "$PID_FILE" ]; then
  existing_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [ -n "$existing_pid" ] && kill -0 "$existing_pid" 2>/dev/null; then
    exit 0
  fi
fi

echo "$$" > "$PID_FILE"
trap '[ "$(cat "$PID_FILE" 2>/dev/null || true)" = "$$" ] && rm -f "$PID_FILE"' EXIT INT TERM

log "keepalive started (pid=$$, interval=${INTERVAL_SEC}s)"

fail_count=0

while true; do
  if curl -fs -m 3 "$HEALTH_URL" > /dev/null 2>&1; then
    fail_count=0
  else
    fail_count=$((fail_count + 1))
    if [ "$fail_count" -ge 2 ]; then
      if is_port_3000_listening; then
        log "health check failed ${fail_count}x, but port 3000 is already listening; skipping restart"
      else
        log "health check failed ${fail_count}x and port 3000 is down; restarting app"
        (cd "$APP_DIR" && setsid nohup npm run dev >> "$DEV_LOG" 2>&1 < /dev/null &)
      fi
      fail_count=0
    fi
  fi
  sleep "$INTERVAL_SEC"
done
