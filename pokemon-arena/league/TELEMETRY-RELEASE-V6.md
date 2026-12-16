# Cloud56 telemetry — release candidate
Base backend: d56b47391d47c1f18e50c5b590ef3d9af85900ce. Base public game: 035c11c906b7af2cf6db01636a83dab945011921.
No changes to live service, database, or public static branch from this candidate.
- Collector default off; authenticated Cloud56 and approved origin only; server verifies identity; consent withdrawal clears historical events, even when ingestion disabled (provided schema exists).
- No raw saves, credentials, email, IP, chat or telemetry IDs in administrative UI. Session durations are approximate; closing browser can lose final events. PvE client results are indicative, not authoritative PvP or economic balances.
- Test against disposable DB and fixture origin. Candidate generator preserves original Cloud56 URL and storage keys; its output must not be used for testing against production.
- Mandatory release gates: verified encrypted backup, checksum and restore to separate database (RELEASE-73.md); apply additive telemetry-v6.sql; schedule retention and verify successful cleanup; check service_role privileges; deploy backend flag off; verify /health and normal login/save; publish exact tested client after browser consent/login/save and withdrawal tests in isolation; enable flag; verify admin aggregate, rollback by turning ingestion off while preserving consent withdrawal. Do not activate wallet or other flags.
- Command Edge reader currently controlled by ARENA_NATIVE_TELEMETRY_V6; activate after verified rollout, via its own config or a verified code gate. No production test data.
