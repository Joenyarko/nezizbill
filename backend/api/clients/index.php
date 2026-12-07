<?php
// backend/api/clients/index.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

$currentUser = AuthMiddleware::authenticate();
$db = Database::getInstance();

$businessId = isset($_GET['business_id']) ? (int)$_GET['business_id'] : 0;

if ($businessId > 0) {
    $stmt = $db->prepare("SELECT * FROM clients WHERE user_id = ? AND (business_id = ? OR business_id IS NULL) ORDER BY name ASC");
    $stmt->execute([$currentUser['id'], $businessId]);
} else {
    $stmt = $db->prepare("SELECT * FROM clients WHERE user_id = ? ORDER BY name ASC");
    $stmt->execute([$currentUser['id']]);
}

$clients = $stmt->fetchAll();

Cors::jsonResponse([
    'success' => true,
    'data' => $clients
]);
