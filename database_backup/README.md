# BEFA Press Database Backup

## Date: 2026-01-28

## Backup Contents

- **File**: `befa_press_backup_2026-01-28.sql`
- **Database**: `befa_press`
- **Includes**: All tables, data, routines, and triggers

## How to Import (Restore)

### Option 1: Using MySQL Command Line

```bash
mysql -u root -p < befa_press_backup_2026-01-28.sql
```

You will be prompted to enter your MySQL root password.

### Option 2: Using Full Path to MySQL

```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < befa_press_backup_2026-01-28.sql
```

### Option 3: Using MySQL Workbench

1. Open MySQL Workbench
2. Connect to your MySQL server
3. Go to **Server** → **Data Import**
4. Choose "Import from Self-Contained File"
5. Select the `.sql` file
6. Click **Start Import**

## Notes

- The backup includes `DROP DATABASE IF EXISTS` statement, so it will replace any existing `befa_press` database
- Make sure MySQL server is running before importing
- Default credentials: `root` / `Ermi12345`
