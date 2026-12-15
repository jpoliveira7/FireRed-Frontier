# 73.0 — Security & Cloud: release gates

Status: staged backend, not a completed commercial economy. Keep 72.10.3 live until the following gates pass.

## Required before activation
- Confirm all security, recovery and existing authentication regression tests on the final commit.
- Verify a real email registration/recovery using an authorized test mailbox.
- Obtain a complete encrypted database backup in access-controlled storage, verify its timestamp and checksum, and restore it to a separate disposable database. Do not copy production personal data into GitHub logs, artifacts or public test environments. Confirm user/save/ledger counts and sample integrity without exposing individual records.
- Review schema grants and available database storage. Revision history can retain up to ten 256 KiB snapshots per user in addition to the current and previous snapshots. Set retention and monitoring accordingly.
- Apply additive migrations with an administrator only after backup verification. Check grants and RLS.
- Deploy with ARENA_SECURE_WALLET_ENABLED=0, ARENA_ADVENTURE_HISTORY_ENABLED=0 and ARENA_SAVE_INTEGRITY_LOG=0. Verify /health and the current client, then enable history separately and test a synthetic account. Do not enable the wallet until the interface, migration policy, reward rules and authoritative spending/inventory are complete.
- Run a controlled test on a staging server, not a load test on production. Measure p50/p95 latency, errors, database storage, CPU and memory. The isolated CI workload is not a production capacity estimate.
- Keep payments disabled. Never import client-reported resources into the authoritative wallet as trusted currency.

## Recovery
- Adventure history is a bounded revision archive, not a disaster recovery backup. Restoring a snapshot creates a new revision and never changes the secure wallet.
- For database loss, restore the verified encrypted backup to a separate environment and validate it before switching services.
- Never restore production over an active database without a controlled maintenance window and an explicit recovery point. Account for new transactions since the backup.

## Rollback
- Disable the feature flags and redeploy the last known healthy backend if needed.
- Preserve new tables and transaction records; do not drop tables or overwrite user balances during application rollback.
- Record incident time, affected versions and recovery validation. Never log secrets, passwords, confirmation codes or full snapshots.

## Remaining client work
- Provide a separate trusted wallet display and reward claim flow; do not conflate legacy adventure balances.
- Provide revision selection, explicit confirmation and conflict-safe reload in the recovery UI.
- Complete server-authoritative PvE rewards and spending before commercial activation.
