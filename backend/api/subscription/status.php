<?php
// backend/api/subscription/status.php  (auth) - the caller's plan, expiry, limits and usage.
require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();
$user = AuthMiddleware::authenticate();

Cors::jsonResponse(['success' => true, 'data' => Subscription::status(Database::getInstance(), $user)]);
