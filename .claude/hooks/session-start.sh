#!/bin/bash
# Cloud sessions only: start the Docker daemon so the Testcontainers tests (`just api-test`) can run.
set -euo pipefail

[ "${CLAUDE_CODE_REMOTE:-}" = "true" ] || exit 0
command -v dockerd >/dev/null || exit 0
docker info >/dev/null 2>&1 && exit 0

# Detach fully so the hook returns while the daemon keeps running.
setsid nohup dockerd >/tmp/dockerd.log 2>&1 < /dev/null &

for _ in $(seq 1 30); do
  docker info >/dev/null 2>&1 && exit 0
  sleep 1
done
echo "dockerd did not start within 30s; see /tmp/dockerd.log" >&2
exit 1
