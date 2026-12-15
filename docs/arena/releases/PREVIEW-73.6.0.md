# Arena 73.6 — server ledger preview (not deployed)
Base: 73.5 sponsor preview. No changes to the game, live economy, release manifest or production branch.
## Implemented
Server-only Node 22.13+ SQLite reference ledger. Durable preview counters, one pending attempt/account, expiry, cancellation, opt-in and withdrawal, server-side offer definitions, atomic daily UTC caps, unique provider event and attempt IDs. The injected verification adapter rejects all events by default; tests use synthetic verified receipts only. No HTTP endpoint or commercial SDK is enabled.
## Integration gates
- Verify game IP rights and ad provider approval (including audience/age requirements), choose provider and verify its supported web rewarded-ad format and server verification.
- Separate a local voluntary participation preference from legal consent. Define privacy notice, regional consent/CMP where required, age-appropriate treatment, no personalized ads for children, consent withdrawal and retention/deletion policy. Do not initialize SDK before required checks.
- Authenticated server routes must derive account from verified session; never accept account or reward amount from browser. Provider verification must authenticate callback and bind attempt, placement and subject, check timestamp, namespace event ID. The reference adapter is not a provider signature verifier.
- Before real rewards: use a durable production database, integrate existing authenticated wallet in the same transaction or an idempotent outbox with reconciliation, rate limits and audit; review multi-instance storage and backups. Preview grants are NOT wallet grants.
- Avoid interstitials and lobby/battle overlays; only voluntary entry from shop/rewards. Test cancellation, offline, timeout, ad unavailable, accessibility, actual iPhone Safari, and regressions. Use kill switch off by default. Publish only after explicit release approval.
