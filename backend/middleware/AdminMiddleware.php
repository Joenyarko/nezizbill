<?php
// backend/middleware/AdminMiddleware.php
// Verifies the requesting user is an authenticated, active admin.

require_once __DIR__ . '/../config/jwt.php';
require_once __DIR__ . '/../config/Database.php';
require_once __DIR__ . '/Cors.php';
require_once __DIR__ . '/AuthMiddleware.php';

class AdminMiddleware {
    public static function authenticate(): array {
        Cors::handle();                              // CORS + JSON headers + OPTIONS preflight
        $user = AuthMiddleware::authenticate();      // 401 / 403(suspended) handled here

        if (empty($user['is_admin'])) {
            Cors::jsonResponse([
                'success' => false,
                'error'   => 'Forbidden — admin access required',
                'message' => 'Forbidden — admin access required'
            ], 403);
        }
        return $user;
    }
}
