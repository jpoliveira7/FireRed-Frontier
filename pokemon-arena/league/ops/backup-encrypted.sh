#!/usr/bin/env bash
# Encrypted application-schema export. No database or encryption secrets in this file.
set -euo pipefail
umask 077
: "${PGSERVICE:?Configure a libpq service outside the repository}"
: "${AGE_RECIPIENT:?Set the offline age public recipient}"
: "${BACKUP_DIR:?Set a private, independently hosted backup directory}"
[[ "$BACKUP_DIR" = /* && -d "$BACKUP_DIR" && -w "$BACKUP_DIR" ]] || { echo "Backup destination must be an existing writable absolute directory" >&2; exit 2; }
dest="$(cd "$BACKUP_DIR" && pwd -P)"
if command -v git >/dev/null 2>&1 && git -C "$dest" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Refusing to store backup in a Git worktree" >&2; exit 2
fi
for cmd in pg_dump age mktemp; do command -v "$cmd" >/dev/null || { echo "Missing dependency: $cmd" >&2; exit 2; }; done
tmp="$(mktemp "$dest/.arena-backup.XXXXXXXX")"
trap 'rm -f -- "$tmp"' EXIT
stamp="$(date -u +%Y%m%dT%H%M%SZ)"
file="$dest/arena-app-$stamp-${tmp##*.}.dump.age"
# Only application schemas; never silently treat this as full Supabase disaster recovery.
# Expired or revoked login material is not a suitable restore source.
pg_dump --format=custom --schema=arena_league --schema=public \
  --exclude-table-data=arena_league.sessions \
  --exclude-table-data=arena_league.email_challenges \
  --exclude-table-data=arena_league.recovery_codes \
  --lock-wait-timeout=5000 --no-password | age --encrypt --recipient "$AGE_RECIPIENT" > "$tmp"
[[ -s "$tmp" ]] || { echo "Empty encrypted archive" >&2; exit 1; }
# Publish only complete encrypted output, without overwriting an earlier backup.
ln -- "$tmp" "$file"
printf 'Encrypted application backup created: %s\n' "$file"
