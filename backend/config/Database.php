<?php
// backend/config/Database.php

class Database {
    private static $instance = null;
    private $pdo;

    // Set to 'mysql' or 'sqlite'
    // By default, 'sqlite' is used for zero-config plug-and-play, with auto-migration.
    // For VPS MySQL: Set DB_DRIVER=mysql and fill host/name/user/pass in config or env.
    private $driver = 'sqlite';
    private $dbFile = __DIR__ . '/../database/database.sqlite';

    // MySQL settings (optional VPS production switch)
    private $host = '127.0.0.1';
    private $db_name = 'neziz_invoices';
    private $username = 'root';
    private $password = '';
    private $port = 3306;

    private function __construct() {
        // Allow environment override
        $envDriver = getenv('DB_DRIVER');
        if ($envDriver) {
            $this->driver = $envDriver;
        }

        try {
            if ($this->driver === 'sqlite') {
                $dir = dirname($this->dbFile);
                if (!is_dir($dir)) {
                    mkdir($dir, 0777, true);
                }
                $this->pdo = new PDO("sqlite:" . $this->dbFile);
                $this->pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
                $this->pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
                // Enable foreign keys in SQLite
                $this->pdo->exec('PRAGMA foreign_keys = ON;');
            } else {
                $host = getenv('DB_HOST') ?: $this->host;
                $dbname = getenv('DB_NAME') ?: $this->db_name;
                $user = getenv('DB_USER') ?: $this->username;
                $pass = getenv('DB_PASS') !== false ? getenv('DB_PASS') : $this->password;
                $port = getenv('DB_PORT') ?: $this->port;

                $dsn = "mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4";
                $this->pdo = new PDO($dsn, $user, $pass, [
                    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                    PDO::ATTR_EMULATE_PREPARES => false,
                ]);
            }

            // Auto-initialize tables if not created yet
            $this->initializeTables();
        } catch (PDOException $e) {
            error_log('[Neziz API] DB init failed: ' . $e->getMessage());
            http_response_code(500);
            header('Content-Type: application/json');
            echo json_encode([
                'success' => false,
                'message' => getenv('APP_DEBUG')
                    ? 'Database connection error: ' . $e->getMessage()
                    : 'Database connection error. Please try again later.'
            ]);
            exit;
        }
    }

    public static function getInstance(): PDO {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance->pdo;
    }

    /** Returns the singleton object itself (for accessing getConnection()) */
    public static function getSingleton(): Database {
        if (self::$instance === null) {
            self::$instance = new Database();
        }
        return self::$instance;
    }

    public function getConnection(): PDO {
        return $this->pdo;
    }

    private function initializeTables() {
        $isSqlite = ($this->driver === 'sqlite');
        $autoInc = $isSqlite ? 'AUTOINCREMENT' : 'AUTO_INCREMENT';
        $primaryKey = $isSqlite ? 'INTEGER PRIMARY KEY AUTOINCREMENT' : 'INT AUTO_INCREMENT PRIMARY KEY';

        // Users table
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS users (
            id {$primaryKey},
            name VARCHAR(150) NOT NULL,
            email VARCHAR(191) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            avatar_url VARCHAR(255) DEFAULT NULL,
            is_admin INT DEFAULT 0,
            is_active INT DEFAULT 1,
            last_login_at DATETIME DEFAULT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Migration: add new columns to existing databases
        $this->runMigrations();

        // Auto-seed default administrator account
        $this->seedDefaultAdmin();

        // Businesses table
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS businesses (
            id {$primaryKey},
            user_id INT NOT NULL,
            name VARCHAR(191) NOT NULL,
            motto VARCHAR(255) DEFAULT '',
            description TEXT DEFAULT '',
            logo_url TEXT DEFAULT '',
            primary_color VARCHAR(50) DEFAULT '#e11d48',
            secondary_color VARCHAR(50) DEFAULT '#9f1239',
            email VARCHAR(191) DEFAULT '',
            phone VARCHAR(50) DEFAULT '',
            address TEXT DEFAULT '',
            city VARCHAR(100) DEFAULT '',
            state VARCHAR(100) DEFAULT '',
            zip_code VARCHAR(30) DEFAULT '',
            country VARCHAR(100) DEFAULT '',
            tax_id VARCHAR(100) DEFAULT '',
            currency VARCHAR(10) DEFAULT 'GHS',
            currency_symbol VARCHAR(10) DEFAULT 'GH₵',
            bank_name VARCHAR(150) DEFAULT '',
            bank_account_name VARCHAR(150) DEFAULT '',
            bank_account_number VARCHAR(100) DEFAULT '',
            bank_routing_or_swift VARCHAR(100) DEFAULT '',
            payment_terms TEXT DEFAULT '',
            digital_signature TEXT DEFAULT '',
            is_default INT DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Clients table
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS clients (
            id {$primaryKey},
            user_id INT NOT NULL,
            business_id INT DEFAULT NULL,
            name VARCHAR(191) NOT NULL,
            email VARCHAR(191) DEFAULT '',
            phone VARCHAR(50) DEFAULT '',
            company VARCHAR(191) DEFAULT '',
            address TEXT DEFAULT '',
            city VARCHAR(100) DEFAULT '',
            state VARCHAR(100) DEFAULT '',
            zip_code VARCHAR(30) DEFAULT '',
            country VARCHAR(100) DEFAULT '',
            tax_id VARCHAR(100) DEFAULT '',
            notes TEXT DEFAULT '',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Invoices table
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS invoices (
            id {$primaryKey},
            user_id INT NOT NULL,
            business_id INT NOT NULL,
            client_id INT DEFAULT NULL,
            invoice_number VARCHAR(100) NOT NULL,
            po_number VARCHAR(100) DEFAULT '',
            issue_date DATE NOT NULL,
            due_date DATE DEFAULT NULL,
            status VARCHAR(30) DEFAULT 'draft',
            template VARCHAR(50) DEFAULT 'modern',
            currency VARCHAR(10) DEFAULT 'GHS',
            currency_symbol VARCHAR(10) DEFAULT 'GH₵',
            client_name VARCHAR(191) DEFAULT '',
            client_email VARCHAR(191) DEFAULT '',
            client_phone VARCHAR(50) DEFAULT '',
            client_address TEXT DEFAULT '',
            client_tax_id VARCHAR(100) DEFAULT '',
            subtotal DECIMAL(12,2) DEFAULT 0.00,
            discount_type VARCHAR(20) DEFAULT 'percentage',
            discount_value DECIMAL(10,2) DEFAULT 0.00,
            discount_amount DECIMAL(12,2) DEFAULT 0.00,
            tax_rate DECIMAL(6,2) DEFAULT 0.00,
            tax_amount DECIMAL(12,2) DEFAULT 0.00,
            shipping DECIMAL(12,2) DEFAULT 0.00,
            total DECIMAL(12,2) DEFAULT 0.00,
            amount_paid DECIMAL(12,2) DEFAULT 0.00,
            balance_due DECIMAL(12,2) DEFAULT 0.00,
            notes TEXT DEFAULT '',
            terms TEXT DEFAULT '',
            payment_details TEXT DEFAULT '',
            signature_data TEXT DEFAULT '',
            public_uuid VARCHAR(64) UNIQUE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Invoice Items table
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS invoice_items (
            id {$primaryKey},
            invoice_id INT NOT NULL,
            description VARCHAR(255) NOT NULL,
            details TEXT DEFAULT '',
            quantity DECIMAL(10,2) DEFAULT 1.00,
            unit_price DECIMAL(12,2) DEFAULT 0.00,
            tax_rate DECIMAL(6,2) DEFAULT 0.00,
            discount DECIMAL(10,2) DEFAULT 0.00,
            amount DECIMAL(12,2) DEFAULT 0.00,
            sort_order INT DEFAULT 0
        )");

        // Subscription payments (one row per checkout attempt; activated by verify/webhook)
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS payments (
            id {$primaryKey},
            user_id INT NOT NULL,
            reference VARCHAR(100) NOT NULL UNIQUE,
            plan VARCHAR(20) NOT NULL,
            billing_interval VARCHAR(10) NOT NULL,
            amount INT NOT NULL,
            currency VARCHAR(10) NOT NULL,
            status VARCHAR(20) DEFAULT 'pending',
            provider VARCHAR(30) DEFAULT 'paystack',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            paid_at DATETIME DEFAULT NULL
        )");

        // Password reset tokens (stores SHA-256 hash only, 1-hour expiry, single-use)
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS password_resets (
            id {$primaryKey},
            user_id INT NOT NULL,
            token_hash VARCHAR(64) NOT NULL UNIQUE,
            expires_at INT NOT NULL,
            used_at DATETIME DEFAULT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )");

        // Rate limiting (login / register throttling)
        $this->pdo->exec("CREATE TABLE IF NOT EXISTS rate_limits (
            id {$primaryKey},
            bucket VARCHAR(255) NOT NULL,
            created_at INT NOT NULL
        )");
        try {
            $this->pdo->exec("CREATE INDEX idx_rate_limits_bucket ON rate_limits (bucket, created_at)");
        } catch (\Exception $e) { /* index already exists */ }
    }

    private function runMigrations(): void {
        // Safely add new columns to existing databases
        $isSqlite = ($this->driver === 'sqlite');
        $migrations = [];

        if ($isSqlite) {
            // SQLite: check columns via PRAGMA
            $cols = $this->pdo->query("PRAGMA table_info(users)")->fetchAll(PDO::FETCH_COLUMN, 1);
            if (!in_array('is_admin', $cols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0";
            }
            if (!in_array('is_active', $cols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN is_active INTEGER DEFAULT 1";
            }
            if (!in_array('last_login_at', $cols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN last_login_at DATETIME DEFAULT NULL";
            }
            if (!in_array('plan', $cols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN plan VARCHAR(20) DEFAULT 'free'";
            }
            if (!in_array('plan_expires_at', $cols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN plan_expires_at DATETIME DEFAULT NULL";
            }
        } else {
            // MySQL: use information_schema
            $db_name = getenv('DB_NAME') ?: $this->db_name;
            $existingCols = $this->pdo->query(
                "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='$db_name' AND TABLE_NAME='users'"
            )->fetchAll(PDO::FETCH_COLUMN, 0);

            if (!in_array('is_admin', $existingCols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN is_admin INT DEFAULT 0";
            }
            if (!in_array('is_active', $existingCols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN is_active INT DEFAULT 1";
            }
            if (!in_array('last_login_at', $existingCols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN last_login_at DATETIME DEFAULT NULL";
            }
            if (!in_array('plan', $existingCols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN plan VARCHAR(20) DEFAULT 'free'";
            }
            if (!in_array('plan_expires_at', $existingCols)) {
                $migrations[] = "ALTER TABLE users ADD COLUMN plan_expires_at DATETIME DEFAULT NULL";
            }
        }

        foreach ($migrations as $sql) {
            try { $this->pdo->exec($sql); } catch (\Exception $e) { /* Skip if already exists */ }
        }
    }

    private function seedDefaultAdmin(): void {
        try {
            // SECURITY: no built-in default credentials. An admin is only auto-created when the
            // operator supplies ADMIN_EMAIL + ADMIN_PASSWORD (>= 10 chars) via environment variables.
            // Otherwise promote a registered user with api/admin/make-first-admin.php (ADMIN_SETUP_KEY).
            $envEmail = strtolower(trim((string)getenv('ADMIN_EMAIL')));
            $envPass  = (string)getenv('ADMIN_PASSWORD');
            if ($envEmail === '' || strlen($envPass) < 10 || !filter_var($envEmail, FILTER_VALIDATE_EMAIL)) {
                return;
            }
            $count = (int)$this->pdo->query("SELECT COUNT(*) FROM users WHERE is_admin = 1")->fetchColumn();
            if ($count === 0) {
                $email = $envEmail;
                $password = password_hash($envPass, PASSWORD_BCRYPT);
                $stmt = $this->pdo->prepare("SELECT id FROM users WHERE email = ?");
                $stmt->execute([$email]);
                $id = $stmt->fetchColumn();
                if ($id) {
                    $this->pdo->prepare("UPDATE users SET is_admin = 1, is_active = 1, password_hash = ? WHERE id = ?")
                        ->execute([$password, $id]);
                } else {
                    $this->pdo->prepare("INSERT INTO users (name, email, password_hash, is_admin, is_active) VALUES (?, ?, ?, 1, 1)")
                        ->execute(['Neziz SuperAdmin', $email, $password]);
                }
            }
        } catch (\Exception $e) {
            error_log('[Neziz API] Admin seed error: ' . $e->getMessage());
        }
    }
}

