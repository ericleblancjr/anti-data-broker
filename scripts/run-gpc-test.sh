#!/bin/sh
# One-command GPC browser test. Exit 0 = PASS, non-zero = FAIL (decided by echo-server.mjs).
#
# Launches Chrome with a throwaway profile (never your normal profile), loads this
# extension unpacked, opens the echo page, and returns the echo server's exit code.
#
#   scripts/run-gpc-test.sh                 # with the extension (expect PASS)
#   NO_EXTENSION=1 scripts/run-gpc-test.sh  # negative control (expect FAIL)
#   CHROME_BIN=/path/to/chrome scripts/run-gpc-test.sh
#
# Branded Google Chrome may ignore --load-extension. Chrome for Testing or Chromium
# accept it. If Chrome ignores it, the test FAILS (it never passes by accident).
set -u
REPO=$(cd "$(dirname "$0")/.." && pwd)
CHROME_BIN=${CHROME_BIN:-"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"}
PORT=${PORT:-8787}
TIMEOUT_MS=${TIMEOUT_MS:-30000}
PROFILE=$(mktemp -d "${TMPDIR:-/tmp}/gpc-test-profile.XXXXXX")

node "$REPO/scripts/echo-server.mjs" &
SERVER=$!
sleep 1

EXT_FLAGS="--disable-extensions-except=$REPO --load-extension=$REPO --disable-features=DisableLoadExtensionCommandLineSwitch"
[ "${NO_EXTENSION:-0}" = "1" ] && EXT_FLAGS="--disable-extensions"

# shellcheck disable=SC2086
"$CHROME_BIN" --user-data-dir="$PROFILE" --headless=new --no-first-run --no-default-browser-check \
  $EXT_FLAGS "http://127.0.0.1:$PORT/" >/dev/null 2>&1 &
CHROME=$!

wait "$SERVER"
CODE=$?
kill "$CHROME" 2>/dev/null
wait "$CHROME" 2>/dev/null
rm -rf "$PROFILE"
echo "exit=$CODE"
exit "$CODE"
