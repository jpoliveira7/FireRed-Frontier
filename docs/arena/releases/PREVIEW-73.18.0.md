# Arena 73.18 — Commercial final preview

Cumulative branch, not published to production. Includes the protected graphical dashboard, visual campaign editor, finance-file indicators, policy revision control, emergency stop, SQLite persistence, operation history, and validated backup/restore.

## Private hosting
Node.js 22.13 or later is required. Install the project on a trusted Linux host, create the dedicated arena-commercial system user and group, and install deploy/arena-commercial/arena-commercial.service. Set distinct high-entropy ARENA_ADMIN_TOKEN and ARENA_DASHBOARD_PASSWORD in /etc/arena-commercial/secrets.env (root-owned, mode 0600). The service keeps data in /var/lib/arena-commercial and listens on loopback only. Access remotely through an authenticated SSH tunnel, forwarding local port 8788 to server port 8788. Do not expose the HTTP panel directly to the internet. Optional ARENA_LEDGER_FILE points to a private financial data file; it is not connected to a bank or payments provider.

## Backup and recovery
Use server/arena-commercial/backup.mjs with the private API credentials. Keep exported backups outside the server in encrypted, access-controlled storage. Restore against the current revision; restore deliberately disables commercial delivery and clears release/QA approvals. The exported policy is not a full historical database backup; use SQLite-aware backups for the complete database and audit history.

## Launch restrictions
The public endpoint remains deliberately disabled. No campaign is delivered and no advertising revenue is collected. Actual commercial activation requires written rights clearance, sponsor agreement, privacy and audience review, QA and explicit release approval, deployed hosting, and an independently reviewed live delivery integration. Do not treat boolean approval fields as documentary verification. No existing game deployment is modified.
