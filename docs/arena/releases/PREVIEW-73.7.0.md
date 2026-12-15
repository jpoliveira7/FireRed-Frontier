# Arena 73.7 — Advertising & Privacy (sandbox only)
Production 72.10.0 remains unchanged. This branch builds on the verified 73.6 ledger.
## Gateway
Off by default; only the explicit sandbox mode and a server-held 32-byte minimum secret can enable it. HMAC-SHA256 authenticates synthetic callbacks, binds account, attempt, offer, placement and time, and rejects malformed, tampered, expired and replayed events. Real providers cannot be enabled. Existing SQLite ledger is isolated from the wallet.
## Eligibility
Server-supplied eligibility must explicitly confirm an adult audience, current version of the preview notice, acknowledgment and no block. Missing or unknown eligibility fails closed. Participation is separate and voluntary; withdrawal cancels pending attempts. These flags are test fixtures and not legal consent, age verification or authenticated identity themselves.
## Before production
Select and verify a commercial web rewarded-ad provider, rights and platform acceptance, audience treatment, privacy notice and applicable CMP/consent requirements, and genuine provider callback verification. Implement authenticated server routes, durable authoritative eligibility and revocation atomically with claims, privacy retention/deletion, rate limits, production wallet integration and reconciliation, and a remote kill switch. The sandbox HMAC is not a real provider verifier. Keep ads out of combat, story and lobby, and retain static opt-in entry screens. Run physical iPhone Safari tests. No SDK, external calls, real rewards or deployment in this phase.
