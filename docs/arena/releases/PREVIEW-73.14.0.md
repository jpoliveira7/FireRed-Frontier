# Arena 73.14 — Commercial Launch Candidate

Status: preview only. No official deployment, advertiser, revenue, licence or approval is implied.

## Activation checklist
- [ ] Written clearance for all IP, trademarks, game assets and commercial distribution.
- [ ] Signed sponsor agreement, appropriate advertiser and approved creative/destination.
- [ ] Privacy and audience review, including suitability for minors and applicable consent obligations.
- [ ] Verified 73.13/73.14 cumulative checks, real iPhone Safari smoke and performance baseline.
- [ ] Explicit owner release approval, rollback procedure and accountable operator.
- [ ] Server-controlled configuration and emergency stop, with fail-closed handling and expiry.
- [ ] Validate that direct commercial display is wired only to approved, static menu slots; no fight interruptions or rewarded clicks.

## Policy and rollback
`pokemon-arena/ads/commercial-launch-v7314.mjs` defines a default-disabled policy, mandatory approvals, dated campaign validation and a stop flag. The evaluator is pure and can be tested using synthetic data. The renderer is intentionally preview-only and cannot display a real link. The existing game still uses its fictional 73.10 preview; there is no production integration or remote switch yet.

Before any activation, enforce the approval policy on a trusted server, use authenticated operator access, verify actual contracts and rights outside the application, and confirm the public runtime cannot override approvals with local storage or URL parameters. On withdrawal, disable the trusted configuration, invalidate caches and verify public clients remove the advertising. The stop flag in this branch is a tested configuration design, not an operational remote kill switch.

Direct fixed-fee sponsorship is distinct from ad networks. No payment or billing system is enabled. No promises about reach, impressions, or revenue. Rewarded network advertising requires separate provider approval, verified completion and authoritative wallet integration.

## Testing
CI covers cumulative sponsor and commercial modules and Chromium/WebKit mobile workflows. Browser automation is not proof of performance on a physical iPhone. No production merge or deployment is included.
