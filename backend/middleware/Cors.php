<?php
// backend/middleware/Cors.php

class Cors {
    /** Origins allowed to call the API from a browser. Override with ALLOWED_ORIGINS="https://a.com,https://b.com" */
    private static function allowedOrigins(): array {
        $env = getenv('ALLOWED_ORIGINS');
        if ($env) {
            return array_values(array_filter(array_map('trim', explode(',', $env))));
        }
        return [
            'http://localhost:5173', 'http://127.0.0.1:5173',
            'http://localhost:4173', 'http://127.0.0.1:4173',
            'http://localhost',      'http://127.0.0.1',
        ];
    }

    private static function isAllowedOrigin(string $origin): bool {
        // Must be a plain scheme://host[:port] (also blocks header injection)
        if (!preg_match('~^https?://[A-Za-z0-9.\-]+(:\d+)?$~', $origin)) return false;
        if (in_array(rtrim($origin, '/'), self::allowedOrigins(), true)) return true;

        // Same-origin (frontend served from the same host as the API)
        $p = parse_url($origin);
        $hostPort = ($p['host'] ?? '') . (isset($p['port']) ? ':' . $p['port'] : '');
        return $hostPort !== '' && strcasecmp($hostPort, $_SERVER['HTTP_HOST'] ?? '') === 0;
    }

    public static function handle() {
        // Never leak PHP errors / file paths to clients; always answer with JSON.
        ini_set('display_errors', getenv('APP_DEBUG') ? '1' : '0');
        set_exception_handler(function ($e) {
            error_log('[Neziz API] ' . $e);
            if (!headers_sent()) {
                http_response_code(500);
                header('Content-Type: application/json; charset=UTF-8');
            }
            echo json_encode([
                'success' => false,
                'message' => getenv('APP_DEBUG') ? $e->getMessage() : 'An internal error occurred. Please try again.'
            ]);
        });

        header('X-Content-Type-Options: nosniff');

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && self::isAllowedOrigin($origin)) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Vary: Origin');
        }
        // Auth uses a Bearer header, not cookies -> no Allow-Credentials needed.
        header('Access-Control-Max-Age: 86400');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS, PATCH');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, Origin, Accept');

        // Respond to OPTIONS preflight immediately
        if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
            http_response_code(200);
            exit;
        }

        header('Content-Type: application/json; charset=UTF-8');
    }

    public static function jsonResponse($data, $statusCode = 200) {
        http_response_code($statusCode);
        echo json_encode($data, JSON_INVALID_UTF8_SUBSTITUTE);
        exit;
    }

    /** Log the real exception, return a client-safe message (details only when APP_DEBUG is set). */
    public static function safeError(Throwable $e): string {
        error_log('[Neziz API] ' . $e);
        return getenv('APP_DEBUG') ? $e->getMessage() : 'Please try again.';
    }

    public static function getJsonInput() {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') return [];
        if (strlen($raw) > 8 * 1024 * 1024) {
            self::jsonResponse(['success' => false, 'message' => 'Request body too large.'], 413);
        }
        $data = json_decode($raw, true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
            self::jsonResponse(['success' => false, 'message' => 'Invalid JSON request body.'], 400);
        }
        return $data;
    }
}
