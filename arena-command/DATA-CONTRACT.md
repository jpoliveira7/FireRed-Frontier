# Arena Command 2.1 RC — data contract and next integration
- Data in this preview: existing Supabase accounts, order deliveries, wallet ledger, backups, commercial policy. Source failure is isolated, not converted to zero. No write permission added.
- Orders created in the period are distinct from orders delivered in the period. Delivery value is not bank settlement. Refund value uses the current refunded status of orders created in the period; refund timestamps and processor reconciliation are not yet integrated.
- The API currently caps source reads at 10,000 rows and lists at 100. Partial results are flagged. Next: SQL aggregates, indexes, cursor pagination, comparison periods, exports.
- Proposed telemetry envelope: schema version, event UUID, server-validated actor pseudonym, UTC timestamp, game version, session identifier and enumerated event name. No email, password, chat text, fingerprint or payment details.
- Event names: session_start/end, onboarding_step, battle_start/end, summon_result, ad_request/impression/completed, client_error. Battle result, rarity, resource quantity, mode and duration are allow-listed attributes; payments and ad revenue must be verified server-side.
- Consent/privacy review, retention, deduplication, sampling and server-side validation are prerequisites to enabling collection. No telemetry events emitted by this preview; production game unchanged.
- Production promotion: validate actual login and recovery in Safari, test with a real account and source access, test all modules, then deploy the compatible server/build configuration. Keep v1 rollback.

## 2.2 RC
- Database telemetry migration applied; the table and aggregate RPC are service-role-only. The admin API verifies the caller before requesting aggregated statistics.
- The collector is intentionally **not enabled**. No production game code changed. UI distinguishes uninstrumented, unavailable, and empty datasets; there are no seeded or synthetic records in production.
- DAU means observed account session starts on the UTC day; WAU/MAU are rolling 7/30 UTC calendar days. Retention cohorts use the first observed session, not signup. Battle results and session durations, when collected, are client-reported and are not authoritative payment or reward records.
- Before enabling: implement explicit opt-in and withdrawal, apply a defined retention limit and scheduled deletion, enforce per-account ingestion rate limits and event-specific allowlists, verify game authentication and update manifest/hash together in a separate game preview branch. Test session lifecycle and reconnects. Never include administrative accounts or preview traffic in production analytics unless explicitly tagged and filtered.
- Security advisor: intentional RLS with no public policies on service-only table. Existing leaked-password protection warning remains separate from this migration.

## 4.0 Live Operations
- Internal planning only. New event, reward, promotion and configuration drafts are isolated from the game and its commercial policy. Review is not approval for publication. No public game endpoint, code redemption, resource grant or remote setting is enabled.
- Draft status changes use an expected revision, preserve up to 100 audit entries and permit archive/restore. Promotion codes are unique among non-archived drafts. Date windows are UTC calendar days. Up to 100 recent records are returned; totals are SQL aggregates.
- Reward quantity and redemption cap are planning values only. A future server-authoritative delivery engine must enforce dates, limits, player eligibility and idempotency before activation. Configuration changes require typed game-side support and an independent rollback/release process.

## 4.1 Security & Performance
- Preview server issues an opaque 256-bit session identifier in an HttpOnly Secure SameSite=Strict cookie. Access and refresh tokens stay in the server process; single-flight renewal avoids concurrent refresh-token rotation. Maximum session lifetime 8 hours, inactivity timeout 30 minutes. Deploys/restarts invalidate all preview sessions; this is intentional until a secure shared session store is installed. No authentication or privilege changes to the game or main Command service.
- Server validates origin and JSON media type; requests have a 16 KiB bound. The Edge validates current user and administrative role on every call, limits body and upstream calls, and distinguishes authentication outages from invalid credentials. Static assets have ETags; all private API responses are no-store. Obsolete browser snapshot requests are aborted and private in-memory cache is cleared on session expiry.
- MFA enrollment, durable sessions across server restarts, actual Safari sign-in and role-revocation integration tests are pending. Leaked password protection remains disabled at project level; changing shared auth policy is not part of this preview release.

## 5.0 Definitive Edition RC
- 18 menus with searchable navigation, quick access, consistent compact surfaces and accessible scrollable tables. CSV exports use section-specific datasets and escape spreadsheet formula-like text. Missing chart values are omitted, not converted to zero.
- Browser caches are short-lived and cleared on logout, page hide and authorization failure. No private information is persisted by the browser. The preview server continues to use process-local sessions.
- Release gates: CI regression suite, successful Render build and health check, authenticated Safari test, permissions check and rollback verification. Production promotion is separate from preview deployment. Stripe reconciliation, game telemetry, LiveOps delivery, ad network reporting and MFA remain incomplete integrations, not production-ready features.

## 5.1 Cloud56 native analytics
- Read-only SQL aggregation of the actual arena_league schema; distinct from Supabase Auth and from uninstrumented session telemetry. Only service_role can invoke the RPC and read explicitly granted columns. Password hashes, salts, session tokens, email addresses and saved-game content are not included or granted by this migration.
- Observed players are unique Cloud56 IDs with a latest save, a saved revision or PvP result inside the selected UTC period. This is not a session-active or currently-online count. Latest-save chart counts each account's current latest save, not all historical saves. PvP results, ranked/eligible counts, interruptions and League balances come from native tables. No local-only or PvE battle statistics are inferred.
- CSV in Home and Game exports daily Cloud56 series; Players exports up to 100 cloud save metadata rows, not the administrative Auth directory. Economy separates League coins/tickets from resource wallets.
- SQL and service-role access tests passed; the game and Cloud56 service code remain unchanged. Authenticated browser validation, new game telemetry collection, Stripe, ad reporting, LiveOps delivery and MFA are still pending.

## 5.2 Remember session
- Optional unchecked login checkbox for private devices. A dedicated HttpOnly Secure SameSite=Strict cookie contains an AES-256-GCM encrypted refresh credential and fixed seven-day expiry. The encryption key is configured only as a Render secret; it is not committed. No passwords, raw credentials or admin data are stored in browser localStorage. Ordinary login continues using a process-local opaque cookie, with 30-minute idle and 8-hour maximum session limits.
- Remembered login restores the server session through Supabase after process restarts and uses the existing per-request administrator authorization. Token rotation is reflected in the encrypted cookie. Logout clears both cookies and attempts Supabase session revocation. A revoked/expired credential, cleared browser data or encryption-key rotation requires new login. Real Safari sign-in and restart recovery remain to be tested with the administrator.

## 5.3 Core Stabilization
- Finance summaries run as a service-role-only security-invoker SQL function over all orders in the period. Transaction detail remains capped at 100; totals are independent of that cap. Refund value is an order-status measure, not Stripe settlement. Partial Auth counts and wallet sums are suppressed rather than presented as exact.
- Login and logout requests are serialized in the UI; failed logout can be retried. Private dashboard data is hidden after 30 minutes without a verified read. Password setup validates the administrative role; recovery stays on the configured origin. Remembered-cookie revocation is isolated per cookie during the server process lifetime; concurrent restores are discarded on revocation. Durable server-side device revocation, MFA and authenticated Safari tests are not yet implemented.
- Invalid Cloud56 dates no longer crash CSV generation. Tests cover encryption, concurrency and per-device revocation, all 18 menus and HTTP controls. The original game is unchanged.

## 6.1 RC1 — Player Control, read-only directory
- Search by Cloud56 ID and sort recent save metadata by date, ID or revision. Expand individual records without additional data requests. CSV remains the full loaded list, up to 100 recent saves, not all game accounts.
- No game changes, account mutations, identity joins, inventory or individual battle results. Unavailable data is explicitly labelled. Native telemetry remains off pending consent/browser validation, retention scheduling and an isolated rollout.

## 6.1 RC2 — Detailed Cloud56 profiles candidate
- Add a service-role-only read-only RPC for coins, tickets, verified-email boolean (not addresses), saved revisions and official PvP counts / 10 latest dates and ranked flags for the selected period. No opponent identities or raw saves. Null wallet means unavailable, not zero. No win/loss inference. Source failure does not invalidate the directory.
- SQL query checked against the existing schema; migration and Edge deployment are separate release steps. Browser/build validation and telemetry retention/activation remain outstanding. Inventory, actual level, write actions and moderation are not implemented.

## 6.1 RC3 — League inventory and progression
- Individual profiles include up to 100 acquired League items, equipped cosmetics and 12 recorded competitive seasons. Match outcomes use the documented server encoding: 0 = side a, 1 = side b, -1 = draw. No raw saves, credentials or email addresses are exposed. These are League items and ranking progress, not the PvE Pokémon roster or experience. The game code remains unchanged.

## 6.1 RC4 — Internal account review
- Append-only administrator review decisions, preset categories, server-derived actor and timestamp, request UUID for idempotent retry. Up to 10 latest events per loaded Cloud56 profile. RLS with no public policies, service-role SELECT/INSERT only and restricted RPCs. No free text, no bans or game writes; the latest decision is an internal workflow label, not account status. Full authenticated browser and production enforcement are separate gates.

## 6.2 RC1 — Financial comparison and transaction discovery
- Same elapsed UTC interval shifted by the selected number of days, comparing current order creation and currently-delivered EUR orders. Current refund status may change historical comparisons; this is not settlement or historical accounting. No percentage is calculated for a zero or missing baseline. Product breakdown uses all currently-delivered EUR orders in the delivery interval, not the 100 displayed orders. Pending over 24h counts only orders created in the selected interval. Local transaction filters search ID/resource/status over the loaded list; CSV exports that full list. No payments, balances or game data changed.

## 6.2 RC2 — Economic health
- Adds wallet distribution counts, average and maximum balances, resource consumption ratio, daily issuance/spending/net movement and local ledger filters. These measure only Supabase resource wallets/ledger, not local or League economies. Zero denominator yields no ratio. No automatic changes to balances, resource supply or pricing. CSV continues to export the resource summary. Daily series includes zeros for missing movement days. Earlier-period net comparison uses UTC calendar-day intervals; today's period is partial.

## 6.3 RC1 — Advertising Intelligence / manual reporting
- Administrator-entered daily EUR reports, explicitly unverified by ad networks. Unique date/provider/placement, idempotent retry, immutable records, no player identifiers or ad delivery changes. Optional fill/completion fields remain unavailable unless supplied across all rows; no ratio for zero denominator. Avoid overlapping report dimensions. No automatic provider API, campaign attribution, verified payout or correction workflow yet. Existing commercial gates unchanged.

## 6.3 RC2 — Ad trends and audited corrections
- Daily revenue and provider totals derive from the newest effective revision of each manual report; missing report days stay null. Numeric corrections preserve originals and append an immutable event with expected revision, actor, timestamp and reason. Retry is idempotent and conflicts reject stale versions. Provider/date/placement cannot be changed in RC2. Up to five recent corrections shown per loaded report. Network verification and automatic ingestion remain unavailable.

## 6.4 RC1 — Player analytics from retained Cloud56 records
- Separate analytics menu. Deduplicated player-days use latest saves, retained save revisions and server-recorded PvP results for existing Cloud56 accounts. A 180-day bounded history is not account creation or comprehensive session history. D1/D7/D30 measure exact-day observed return for first-observed cohorts in the selected window, excluding today's incomplete return day. Period comparison includes today's partial day, so absence does not prove churn. No synthetic data, new telemetry collection, session duration claims or public game changes. CSV exports daily aggregate rows.

## 6.5 RC1 — Administrative notifications and message planning
- Notification menu shows snapshot-derived alerts (source failure, pending orders >24h created within period, policy emergency stop, LiveOps drafts). No continuous alerts. Cloud56 audience sizes are aggregate estimates only and are not contact or marketing-consent lists. Notification drafts use existing LiveOps revision checks, preset segment/channel, 300-character text, dates, and forced delivery=not_connected. Review/archive does not send anything. No external recipients, push tokens, emails, public game changes or scheduled delivery. CSV only exports loaded notification drafts.

## 6.6 RC1 — Administrative security and partial access audit
- Append-only API audit, service-role SELECT/INSERT only, with authenticated administrator ID, fixed action, response status and timestamp. Covers verify and completed selected action handlers; early rejection, thrown errors, unauthenticated attempts and logout are not audited here. A failed audit write does not roll back an already completed action; server reports auditWarning on business responses. MFA factor count is reported only when Auth returns factors, with no enforcement or enrollment changes. No IP, email, credentials or request contents stored. Fix server module routing for notifications and security. No changes to public game or v1 admin app. Audit retention policy and full session inventory remain pending.

## 6.7 RC1 — Business Intelligence
- Separate authenticated profitability menu requests existing order, expense and ad-report aggregates for the same selected UTC window. Computation uses only successful sources and safe nonnegative integer cents; missing ad reports are unknown, not zero. Consolidated result = currently delivered EUR purchases + declared ad revenue − recorded expenses, before taxes, fees, later refunds, and unrecorded costs; it is not accounting profit or bank settlement. Refund values are shown separately, not double-subtracted. Campaign budgets excluded. CSV contains six aggregate metrics with currency, time bounds and missing values preserved. No schema or game changes.

## 7.0 RC1 — Premium interface and navigation polish
- Shared static area-specific accent system for all 21 menus, redesigned metric cards, forms (including notification textarea), scrollable tables, safe-area mobile chrome, six home shortcuts and accessible navigation labels. Navigation no longer recreates submenus on every data refresh, preserving their scroll position. Audit-write warnings propagated on login/business results and retained in the visible session; no audit retry or payment retry is performed. Existing data sources, authentication, game and advertising gates remain unchanged. Authenticated browser/device testing and real provider integration are still separate release gates.

## 7.0 RC2 — Native Cloud56 aggregate enabled
- Production native telemetry RPC installed, service-role read-only aggregate. Reader default enabled; explicit ARENA_NATIVE_TELEMETRY_V6=0 disables it. This switch does not enable game collection. Native source only reflects authenticated consenting Cloud56 users; no observed events means unknown activity coverage, not zero total players. Analytics displays approximate mean duration only for reported session-end events. No financial or game changes by Command.
