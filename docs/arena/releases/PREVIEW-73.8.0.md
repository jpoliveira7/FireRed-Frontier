# Arena 73.8 — Monetization integration preview
Production remains 72.10.0. No commercial SDK loaded, no actual ad requests and no wallet modification.
## Provider decision
Candidate: Google Ad Manager rewarded web via GPT, because official docs confirm web SSV callbacks. This is a technical selection, not an approved publisher relationship.
- https://support.google.com/admanager/answer/9116812
- https://developers.google.com/publisher-tag/samples/display-rewarded-ad
- https://support.google.com/admanager/answer/13554116
Adapter handles one opt-in request at a time, supported device, slot ready, grant hint, close, no-fill, timeout, cancellation, and cleanup. Requires explicit authorization flags before accessing injected GPT. Client grant is not proof; do not use it to grant real rewards. Tests inject a fake GPT object. No game entry point imports this file.
## Release gates (all must be verified)
1. Written rights to commercial use of third-party Pokémon IP, provider acceptance and approved account/ad units; no ad activation without them.
2. Certified CMP and applicable privacy/age review; verify actual consent signals and revocation, not merely booleans. Conservative no-ad default for minors or unknown eligibility.
3. Obtain official web SSV signing/authentication and attempt-binding specification for the account. Implement verified provider callback and replay prevention; do not substitute the 73.7 sandbox HMAC or trust browser events.
4. Authenticated authoritative wallet and atomic crediting or durable idempotent reconciliation; no localStorage reward bridge. Confirm in-game currency and items are non-transferable and non-redeemable under provider policy. Review paid/random summon implications before launch.
5. Physical iPhone Safari validation, no-fill/withdrawal/regression tests, release approval and operational kill switch.
