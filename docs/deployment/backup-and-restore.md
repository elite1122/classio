# Classio Restaurant Management System — Backup & Disaster Recovery Guide

**Scope**: MongoDB Atlas Database Backups, Restores, and Disaster Recovery Procedures  
**Target RPO (Recovery Point Objective)**: Under 1 hour  
**Target RTO (Recovery Time Objective)**: Under 30 minutes  

---

## 1. Managed Cloud Backups (Recommended)

MongoDB Atlas provides automated, snapshot-based point-in-time recovery for cluster tiers.

### How to configure in MongoDB Atlas UI:
1. Navigate to **Cloud Clusters** > Select your Classio Cluster > **Backup**.
2. **Snapshot Schedule**:
   - Automated hourly or daily continuous snapshots.
   - 7-day retention for operational recovery.
   - Monthly snapshots retained for financial year-end auditing.
3. **Point-In-Time Restore**:
   - In case of accidental data corruption or hardware failure, click **Restore** > **Restore to a New Cluster** or **Restore to Point in Time**.

---

## 2. Manual Backup with `mongodump`

You can perform offsite backups directly using the official MongoDB Database Tools.

### Command to Create Backup
```bash
# Set your connection URI (replace placeholders)
URI="mongodb+srv://<username>:<password>@cluster0.mongodb.net/classio_db"

# Dump entire database to a timestamped folder
mongodump --uri="$URI" --out="./backups/backup_$(date +%Y%m%d_%H%M%S)"
```

### Compressed Archive Backup
```bash
mongodump --uri="$URI" --archive="./backups/classio_db_backup.gz" --gzip
```

---

## 3. Database Restore with `mongorestore`

> [!WARNING]
> Restoring with `--drop` deletes existing collections before populating from the dump. Always verify target database name before executing.

### Restore from Compressed Archive
```bash
mongorestore --uri="$URI" --archive="./backups/classio_db_backup.gz" --gzip --drop
```

### Restore from Directory Dump
```bash
mongorestore --uri="$URI" --dir="./backups/backup_20261011_120000/classio_db" --drop
```

---

## 4. Disaster Recovery Drill Verification

A disaster recovery rehearsal should be conducted quarterly:
1. Restore a production backup into a sandbox database: `classio_db_staging`.
2. Run `npm test` against `classio_db_staging` to verify entity integrity:
   - All `orders`, `bazar_bills`, and `daily_closings` records load without schema violations.
   - All staff accounts authenticate with their password hashes.
   - Stock deduction and reporting reconciliations pass with 100% precision.
