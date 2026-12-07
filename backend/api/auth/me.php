<?php
// backend/api/auth/me.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

$currentUser = AuthMiddleware::authenticate();
$db = Database::getInstance();

// Fetch businesses
$stmt = $db->prepare("SELECT * FROM businesses WHERE user_id = ? ORDER BY is_default DESC, id ASC");
$stmt->execute([$currentUser['id']]);
$businesses = $stmt->fetchAll();

Cors::jsonResponse([
    'success' => true,
    'data' => [
        'user' => $currentUser,
        'businesses' => $businesses,
        'subscription' => Subscription::status($db, $currentUser)
    ]
]);
