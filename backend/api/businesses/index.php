<?php
// backend/api/businesses/index.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

$currentUser = AuthMiddleware::authenticate();
$db = Database::getInstance();

$stmt = $db->prepare("SELECT * FROM businesses WHERE user_id = ? ORDER BY is_default DESC, id DESC");
$stmt->execute([$currentUser['id']]);
$businesses = $stmt->fetchAll();

Cors::jsonResponse([
    'success' => true,
    'data' => $businesses
]);
