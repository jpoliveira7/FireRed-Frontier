# Public launch — operational gates

Current public release: 73.0.0. Do not equate deployed with ready for commercial distribution.

## 1. Recovery gate (mandatory before schema changes)
- Operator verifies the database project Pokémon Arena Online and obtains a provider-supported complete database backup, or an administrator's logical backup with PostgreSQL-compatible tooling and verified TLS. Do not use the game's restricted database role to claim a complete backup.
- Include arena_league, commercial application tables and all other application schemas, database grants and required custom roles. Inventory separately any provider-managed auth, storage, secrets and service configuration not covered by the dump; a database dump does not contain storage object bytes.
- Keep the backup encrypted in private access-controlled storage, record UTC timestamp, SHA-256 checksum of the encrypted file, source version and operator. Never send a dump, credentials, snapshots or personal data to GitHub, CI, chat or a public preview.
- Restore to an approved, separate private recovery environment, with outbound email, advertising and payment side effects disabled. Do not restore over production. Verify schema, constraints, sequences, grants, RLS, counts and integrity against the same recovery point. Record recovery time and success without personal data.
- Verify recovery point objective and recovery time objective and establish a recurring backup policy. If the backup cannot be verified, keep wallet/history flags off and do not apply migrations.
- Rollback: preserve data and transaction records; disable new flags and redeploy known-good code. Never roll back player balances by reverting an entire live database without reconciling intervening transactions.

## 2. Capacity gate
The isolated CI matrix uses disposable local PostgreSQL 17 and synthetic identities only. 50/100/250 clients exercise concurrent reads with bounded write bursts. Each client checks its own wallet, saves and revision restore. p50/p95 are CI measurements, not production capacity. Next, run sustained staged workloads with production-equivalent resources and network, measure error rates, CPU, RSS, DB usage, p95 and recovery from overload. Do not load test public endpoints.

## 3. Economy and security gate
Enable history only after verified backup, additive migration, grants/RLS checks and real synthetic-user smoke tests. Wallet activation requires authoritative earning, inventory and spending, idempotency, concurrency protection and clear migration policy. Never credit authoritative currency based on client-submitted snapshots. Payments remain off.

## 4. Account and legal gate
Verify physical iPhone Safari, email registration/recovery with authorized mailbox, account deletion/export and privacy/retention policies. Obtain written rights clearance for all third-party IP and assets before public distribution; confirm sponsor agreements and audience/consent requirements before monetization. No approval is implied by these engineering tests.

Record evidence links, dates, responsible operator and PASS/FAIL for each gate before owner release approval.
