<?php
/**
 * Statex-IDC Product Media Management System
 * Database Connection & Global Utilities
 */

// Secure session configuration
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', 1);
    ini_set('session.use_only_cookies', 1);
    ini_set('session.cookie_samesite', 'Lax');
    session_start();
}

// Load environment variables from backend/.env
$envFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . '.env';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || strpos($line, '#') === 0) {
            continue;
        }
        $parts = explode('=', $line, 2);
        if (count($parts) === 2) {
            $key = trim($parts[0]);
            $value = trim($parts[1]);
            $value = trim($value, "\"'");
            if ($key !== '' && getenv($key) === false) {
                putenv("$key=$value");
                $_ENV[$key] = $value;
            }
        }
    }
}

// Database Credentials from environment
if (!defined('DB_HOST')) define('DB_HOST', $_ENV['DB_HOST'] ?? getenv('DB_HOST') ?: 'localhost');
if (!defined('DB_PORT')) define('DB_PORT', $_ENV['DB_PORT'] ?? getenv('DB_PORT') ?: '3306');
if (!defined('DB_NAME')) define('DB_NAME', $_ENV['DB_NAME'] ?? getenv('DB_NAME') ?: '');
if (!defined('DB_USER')) define('DB_USER', $_ENV['DB_USER'] ?? getenv('DB_USER') ?: '');
if (!defined('DB_PASS')) define('DB_PASS', $_ENV['DB_PASS'] ?? getenv('DB_PASS') ?: '');

// Cloudinary Credentials from environment
if (!defined('CLOUDINARY_CLOUD_NAME')) define('CLOUDINARY_CLOUD_NAME', $_ENV['CLOUDINARY_CLOUD_NAME'] ?? getenv('CLOUDINARY_CLOUD_NAME') ?: '');
if (!defined('CLOUDINARY_API_KEY')) define('CLOUDINARY_API_KEY', $_ENV['CLOUDINARY_API_KEY'] ?? getenv('CLOUDINARY_API_KEY') ?: '');
if (!defined('CLOUDINARY_API_SECRET')) define('CLOUDINARY_API_SECRET', $_ENV['CLOUDINARY_API_SECRET'] ?? getenv('CLOUDINARY_API_SECRET') ?: '');
if (!defined('CLOUDINARY_FOLDER')) define('CLOUDINARY_FOLDER', $_ENV['CLOUDINARY_FOLDER'] ?? getenv('CLOUDINARY_FOLDER') ?: 'statex-idc/videos');

require_once __DIR__ . '/cloudinary.php';

// Root and Upload Paths
if (!defined('BASE_PATH')) define('BASE_PATH', dirname(__DIR__));
if (!defined('DATA_PATH')) define('DATA_PATH', BASE_PATH . DIRECTORY_SEPARATOR . 'data');
if (!defined('SQLITE_DB_PATH')) define('SQLITE_DB_PATH', DATA_PATH . DIRECTORY_SEPARATOR . 'database.sqlite');
if (!defined('UPLOADS_PATH')) define('UPLOADS_PATH', BASE_PATH . DIRECTORY_SEPARATOR . 'uploads');
if (!defined('VIDEOS_PATH')) define('VIDEOS_PATH', UPLOADS_PATH . DIRECTORY_SEPARATOR . 'videos');

/**
 * Returns the PDO SQLite database connection instance.
 * Automatically initializes database, tables, and seed data if missing.
 */
function getDB() {
    static $pdo = null;

    if ($pdo === null) {
        if (!is_dir(DATA_PATH)) {
            @mkdir(DATA_PATH, 0755, true);
        }

        $dsn = 'sqlite:' . SQLITE_DB_PATH;
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ];

        try {
            $pdo = new PDO($dsn, null, null, $options);
            $pdo->exec('PRAGMA foreign_keys = ON');
            $pdo->exec('PRAGMA journal_mode = WAL');

            ensureDatabaseTables($pdo);

        } catch (PDOException $e) {
            error_log('Database Connection Error: ' . $e->getMessage());
            if (php_sapi_name() !== 'cli') {
                http_response_code(500);
                echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
                exit;
            }
            throw $e;
        }
    }

    return $pdo;
}

/**
 * Ensures required SQLite tables and seed data exist.
 */
function ensureDatabaseTables(PDO $pdo) {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS categories (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_name TEXT NOT NULL UNIQUE,
            display_order INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category_id INTEGER NOT NULL,
            product_name TEXT NOT NULL,
            description TEXT DEFAULT NULL,
            display_order INTEGER NOT NULL DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS product_media (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product_id INTEGER NOT NULL,
            media_type TEXT NOT NULL DEFAULT 'video',
            file_name TEXT NOT NULL,
            original_name TEXT DEFAULT NULL,
            file_path TEXT NOT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            title TEXT DEFAULT NULL,
            description TEXT DEFAULT NULL,
            uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
        );
    ");

    // Seed from data_export.json if tables are empty
    $count = (int)$pdo->query("SELECT COUNT(*) FROM admin_users")->fetchColumn();
    if ($count === 0) {
        $exportFile = BASE_PATH . DIRECTORY_SEPARATOR . 'data_export.json';
        if (file_exists($exportFile)) {
            $data = json_decode(file_get_contents($exportFile), true);
            if (is_array($data)) {
                $pdo->beginTransaction();
                try {
                    foreach (['admin_users', 'categories', 'products', 'product_media'] as $table) {
                        if (empty($data[$table]) || !is_array($data[$table])) {
                            continue;
                        }
                        foreach ($data[$table] as $row) {
                            $cols = array_keys($row);
                            $placeholders = implode(', ', array_fill(0, count($cols), '?'));
                            $colList = implode(', ', $cols);
                            $stmt = $pdo->prepare("INSERT OR IGNORE INTO {$table} ({$colList}) VALUES ({$placeholders})");
                            $stmt->execute(array_values($row));
                        }
                    }
                    $pdo->commit();
                } catch (Throwable $e) {
                    $pdo->rollBack();
                    throw $e;
                }
            }
        }
    }
}

/**
 * Generates or retrieves existing CSRF token
 */
function getCsrfToken() {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Validates CSRF token from header or post body
 */
function validateCsrfToken() {
    $token = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? $_POST['csrf_token'] ?? '';
    if (empty($token) || empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $token)) {
        jsonResponse(['success' => false, 'message' => 'Invalid or missing CSRF token'], 403);
    }
}

/**
 * Standard JSON response helper
 */
function jsonResponse($data, $statusCode = 200) {
    // Clean any prior output buffer
    if (ob_get_length()) {
        ob_clean();
    }
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data);
    exit;
}

/**
 * Checks if admin is authenticated.
 * If not, halts API with 401 or redirects HTML requests to login.html.
 */
function requireAuth($isApi = true) {
    if (empty($_SESSION['admin_logged_in']) || $_SESSION['admin_logged_in'] !== true) {
        if ($isApi) {
            jsonResponse(['success' => false, 'message' => 'Unauthorized. Please login again.', 'redirect' => 'login.html'], 401);
        } else {
            header('Location: login.html');
            exit;
        }
    }
}

/**
 * Safely deletes a file from the server, preventing directory traversal.
 */
function safeDeleteFile($relativePath) {
    if (empty($relativePath)) {
        return false;
    }

    // Normalize path separators
    $cleanPath = str_replace(['/', '\\'], DIRECTORY_SEPARATOR, $relativePath);
    $fullPath = BASE_PATH . DIRECTORY_SEPARATOR . ltrim($cleanPath, DIRECTORY_SEPARATOR);

    // Verify it stays strictly inside the UPLOADS_PATH
    $realUploads = realpath(UPLOADS_PATH);
    $realTarget = realpath($fullPath);

    if ($realTarget && $realUploads && strpos($realTarget, $realUploads) === 0) {
        if (is_file($realTarget)) {
            return @unlink($realTarget);
        }
    }

    return false;
}

/**
 * Formats bytes to human-readable size
 */
function formatBytes($bytes, $precision = 2) {
    $units = ['B', 'KB', 'MB', 'GB'];
    $bytes = max($bytes, 0);
    $pow = floor(($bytes ? log($bytes) : 0) / log(1024));
    $pow = min($pow, count($units) - 1);
    $bytes /= pow(1024, $pow);
    return round($bytes, $precision) . ' ' . $units[$pow];
}

// Ensure upload folder exists
if (!is_dir(VIDEOS_PATH)) {
    @mkdir(VIDEOS_PATH, 0755, true);
}

