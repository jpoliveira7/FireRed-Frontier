# Verified adventure levels (staging)

The SQLite server accepts a signed snapshot for the current authenticated trainer via POST /api/adventure-receipt. GET /api/roster supplies the random account subject and active revision. A trusted adventure service must independently verify account linking, ownership, active specimens and earned XP before signing. Never sign browser saves, asserted levels or backups. The deployment has no such issuer yet.

Set ADVENTURE_PUBLIC_KEY to the issuer's Ed25519 public key in PEM format. Keep the signing key outside the League and browser. The envelope contains payload (exact UTF-8 JSON string) and signature (base64url of the signature of those bytes). Payload fields are aud ("arena-league-55"), subject, revision (increasing positive integer) and collection (complete eligible active specimens, one {id,xp} per species). The write is transactional. The server computes levels and requires the active revision on queue, room and join requests. Reopening the League fetches a new revision. Unverified profiles remain in separate normalized matches.

Before switching production, preserve and reconcile accounts, sessions, results, balances and account bindings on persistent storage. The existing temporary service cannot provide this export through its API. Never use a fresh database as a substitute for migration.

Run npm test and node check-levels55.mjs /path/to/pokemon-arena/game.html. Run the game repository's qa/league55.py with VERIFIED=1, TEST_DEMO=1 and LEAGUE_DIR pointing to this checkout. The fixture uses an ephemeral test key and requires Python cryptography. WEBKIT=1 selects Playwright WebKit.
