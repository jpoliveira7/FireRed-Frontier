#!/usr/bin/env bash
# Offline fault-injection tests; no real database, credentials, or cryptography.
set -euo pipefail
script="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/backup-encrypted.sh"
root="$(mktemp -d)"
trap 'rm -rf -- "$root"' EXIT
mkdir -p "$root/bin" "$root/out" "$root/repo"
cat > "$root/bin/pg_dump" <<'MOCK'
#!/usr/bin/env bash
printf 'synthetic database archive'
[[ "${DUMP_FAIL:-0}" = 0 ]]
MOCK
cat > "$root/bin/age" <<'MOCK'
#!/usr/bin/env bash
if [[ "${AGE_EMPTY:-0}" = 1 ]]; then cat >/dev/null; exit 0; fi
printf 'MOCK-CIPHER:'; cat
[[ "${AGE_FAIL:-0}" = 0 ]]
MOCK
chmod +x "$root/bin/pg_dump" "$root/bin/age"
export PATH="$root/bin:$PATH" PGSERVICE=synthetic AGE_RECIPIENT=synthetic BACKUP_DIR="$root/out"
count() { find "$root/out" -maxdepth 1 -type f | wc -l | tr -d ' '; }
check_failure() { if "$@" >/dev/null 2>&1; then echo 'Expected failure' >&2; exit 1; fi; }
bash -n "$script"
bash "$script" >/dev/null
[[ $(count) = 1 ]]
file=$(find "$root/out" -type f)
[[ $(cat "$file") = 'MOCK-CIPHER:synthetic database archive' ]]
[[ $(stat -c '%a' "$file") = 600 ]]
echo 'PASS: successful output and private permissions'
bash "$script" >/dev/null
[[ $(count) = 2 ]]
echo 'PASS: no overwrite'
check_failure env DUMP_FAIL=1 bash "$script"
[[ $(count) = 2 ]]
echo 'PASS: failed dump leaves no partial archive'
check_failure env AGE_FAIL=1 bash "$script"
[[ $(count) = 2 ]]
echo 'PASS: failed encryption leaves no partial archive'
check_failure env AGE_EMPTY=1 bash "$script"
[[ $(count) = 2 ]]
echo 'PASS: empty archive rejected'
check_failure env -u AGE_RECIPIENT bash "$script"
[[ $(count) = 2 ]]
echo 'PASS: missing recipient rejected'
git init -q "$root/repo"
check_failure env BACKUP_DIR="$root/repo" bash "$script"
[[ -z $(find "$root/repo" -maxdepth 1 -type f -print) ]]
echo 'PASS: Git worktree rejected'
check_failure env BACKUP_DIR=relative bash "$script"
echo 'PASS: relative destination rejected'
