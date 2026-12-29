# NEON Database Backup & Recovery Guide

This runbook covers safe backup, verification, and restore procedures for NEON's MongoDB database.

## 1. Prerequisites

- Install MongoDB Database Tools (`mongodump`, `mongorestore`).
- Ensure `MONGODB_URI` is available in your secure environment (never commit credentials or URIs to Git).

## 2. Create a Backup

Run `mongodump` with `--gzip` to create a compressed, timestamped snapshot:

```bash
mongodump --uri="$MONGODB_URI" --archive="neon-backup-$(date +%Y%m%d-%H%M%S).archive.gz" --gzip
```

On Windows PowerShell:

```powershell
$ts = Get-Date -Format "yyyyMMdd-HHmmss"
mongodump --uri="$env:MONGODB_URI" --archive="neon-backup-$ts.archive.gz" --gzip
```

## 3. Verify the Backup

1. Confirm the archive file is non-empty.
2. Periodically test restoring the archive into a **separate staging database** (`--nsFrom` / `--nsTo` or a staging URI) to confirm collections and indexes rebuild cleanly.

## 4. Restore Procedure

> **Warning:** Never run `--drop` against a live production database without an up-to-date backup and explicit maintenance approval.

To restore to a target database:

```bash
mongorestore --uri="$MONGODB_URI" --archive="neon-backup-YYYYMMDD-HHMMSS.archive.gz" --gzip --nsInclude="neon.*"
```

If replacing corrupted data during a planned recovery window, add `--drop` only after verifying the target URI is correct.

## 5. Post-Restore Verification Checklist

1. Verify `/api/health` returns `database.status: "connected"`.
2. Confirm critical collections (`users`, `suppliers`, `products`, `categories`, `enquiries`, `orders`, `tradedocuments`, `shipments`, `auditlogs`) have expected document counts.
3. Confirm Mongoose indexes exist and application read/write flows succeed.
