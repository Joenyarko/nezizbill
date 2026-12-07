<?php
// backend/router.php - router script for PHP's built-in dev server ONLY.
// `php -S` ignores .htaccess, so without this the SQLite DB and JWT secret key would be
// downloadable. Usage:  php -S 127.0.0.1:8000 router.php

$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/');

// Block internal folders, secrets, databases, logs and hidden files.
if (preg_match('~(^|/)\.|^/(database|config|middleware)(/|$)|\.(sqlite|db|key|env|log|md)$~i', $path)
    || basename($path) === 'test_api.php' || basename($path) === 'router.php') {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Not found']);
    return true;
}

// Never execute scripts that were uploaded (belt and braces; uploads are images only).
if (preg_match('~^/uploads/.*\.(php|phtml|phar|pht)$~i', $path)) {
    http_response_code(404);
    return true;
}

return false; // let the built-in server handle everything else normally
