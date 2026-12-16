# Arena 74.3 — recovery operations

Status: backup utility prepared, NOT scheduled or verified against a real archive yet.

## Encrypted application backup
Use a trusted independent host with PostgreSQL 17+ client, age, and a private persistent backup directory outside Git and outside the production database/server. Configure a dedicated authorized database connection via libpq service and protected password file (TLS certificate verification); set PGSERVICE, AGE_RECIPIENT (public key only) and BACKUP_DIR. Keep the corresponding age identity offline, separate from the backup location. Never paste connection secrets into Git, logs, or chat. Run `bash pokemon-arena/league/ops/backup-encrypted.sh`. A nonzero exit means no completed backup. Monitor daily success and backup age; initial target RPO 24h. Rotate after 7 days only after verifying a newer restore and reviewing data retention/erasure requirements. Use encrypted, restricted storage, not public workflow artifacts.

Scope: arena_league and public schemas, excluding session, email challenge and recovery code data. This does not include Supabase Auth schema, Storage objects, global roles, environment variables or service configuration. Full project disaster recovery requires the separate Supabase documented backup procedure and secure configuration recovery. Do not claim full coverage.

## Restore rehearsal
On a trusted isolated machine, use `age --decrypt -i /secure/offline-identity backup.dump.age | pg_restore --list` (pipefail enabled) to inspect archive integrity. Use a disposable isolated PostgreSQL/Supabase-compatible instance with required roles/extensions and schema dependencies. Never target production. Decrypt and pipe to pg_restore with --exit-on-error; check schema, row counts, foreign keys, adventure snapshots, secure wallet/ledger consistency, and test account recovery. Revoke/reset any restored credentials and sessions before allowing access. Remove test database securely after rehearsal. Record timestamp, result, scope, archive age and elapsed recovery time without player data. Production restore requires explicit operator approval, a fresh pre-restore backup, maintenance and reconciliation of newer transactions and erasures.

## Release gate
Run recovery-coverage.sql against production (read-only). Verify a completed encrypted archive in independent storage, successful isolated restore, and daily schedule before declaring 74.3 production ready. Render free tier may suspend idle services; do not promise uptime. No paid upgrade without approval.

Reference: https://supabase.com/docs/guides/platform/backups
