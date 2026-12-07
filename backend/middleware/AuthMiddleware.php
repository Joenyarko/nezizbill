<?php
// backend/middleware/AuthMiddleware.php

require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Cors.php';

class AuthMiddleware {
    public static function authenticate() {
        $headers = null;
        if (isset($_SERVER['Authorization'])) {
            $headers = trim($_SERVER['Authorization']);
        } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) { // Nginx or fastcgi
            $headers = trim($_SERVER['HTTP_AUTHORIZATION']);
        } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) { // Apache rewrite
            $headers = trim($_SERVER['REDIRECT_HTTP_AUTHORIZATION']);
        } elseif (function_exists('apache_request_headers')) {
            $requestHeaders = apache_request_headers();
            $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
            if (isset($requestHeaders['Authorization'])) {
                $headers = trim($requestHeaders['Authorization']);
            }
        }

        if (!$headers) {
            Cors::jsonResponse([
                'success' => false,
                'message' => 'Authorization header missing or not provided.'
            ], 401);
        }

        if (preg_match('/^Bearer\s+(\S+)$/i', $headers, $matches)) {
            $payload = JWTHandler::validateToken($matches[1]);

            if (!$payload || !isset($payload['user_id'])) {
                Cors::jsonResponse([
                    'success' => false,
                    'message' => 'Invalid or expired token. Please log in again.'
                ], 401);
            }

            // Verify user still exists AND is active
            $db = Database::getInstance();
            $stmt = $db->prepare("SELECT id, name, email, is_admin, is_active, plan, plan_expires_at, last_login_at FROM users WHERE id = ?");
            $stmt->execute([(int)$payload['user_id']]);
            $user = $stmt->fetch();

            if (!$user) {
                Cors::jsonResponse([
                    'success' => false,
                    'message' => 'User account associated with this token was not found.'
                ], 401);
            }

            if ($user['is_active'] !== null && (int)$user['is_active'] === 0) {
                Cors::jsonResponse([
                    'success' => false,
                    'code' => 'account_suspended',
                    'message' => 'Your account has been suspended. Please contact support.'
                ], 403);
            }

            $user['is_admin'] = (int)($user['is_admin'] ?? 0);
            unset($user['is_active']);
            return $user;
        }

        Cors::jsonResponse([
            'success' => false,
            'message' => 'Malformed authorization header format. Expected Bearer <token>.'
        ], 401);
    }
}
