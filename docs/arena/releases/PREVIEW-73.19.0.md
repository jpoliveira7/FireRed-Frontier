# Arena 73.19 — Direct sponsorship delivery candidate

Isolated development branch. No real campaign, financial transaction, approval attestation or production deployment is made by this change.

The delivery resolver is off by default and requires an independent deployment authorization plus every existing policy check, a current campaign and a successful database read. The browser adapter uses credential-free requests and static sponsor cards, hides the placement on errors, and does not reward clicks.

The game candidate now mounts static placements in the shop, rewards and ordinary victory result, behind an explicit adsLiveRC=1 preview flag. Before release: verify the official game origin and its security policy, configure the already wired gated route with the exact HTTPS game origin, test menu lifecycle, age suitability, emergency stop, Safari, and deployment. Before any real activation obtain and record actual rights clearance, advertiser agreement and privacy/audience/release approvals. Do not mark approvals true without evidence. The 73.18 Render deployment remains unchanged.

The hosted candidate's public route accepts only the configured ARENA_GAME_ORIGIN for cross-origin browser delivery. ARENA_DELIVERY_AUTHORIZED must independently be true, and persistent storage and all launch policy checks must pass. Both settings remain unset in the current production preview. The dashboard status text and removing the explicit preview-only flag still require a separately reviewed release.
