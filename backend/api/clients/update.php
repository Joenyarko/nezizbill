<?php
// backend/api/clients/update.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Validate.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

$id = isset($input['id']) ? (int)$input['id'] : 0;
if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Client ID is required.'], 400);
}

$db = Database::getInstance();
$check = $db->prepare("SELECT id FROM clients WHERE id = ? AND user_id = ?");
$check->execute([$id, $currentUser['id']]);
if (!$check->fetch()) {
    Cors::jsonResponse(['success' => false, 'message' => 'Client not found.'], 404);
}

$name = Validate::clip($input['name'] ?? '', 191);
if ($name === '') {
    Cors::jsonResponse(['success' => false, 'message' => 'Client name cannot be empty.'], 400);
}

try {
    $email = Validate::email(Validate::clip($input['email'] ?? '', 191), 'Client email');
} catch (ValidationException $e) {
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], 400);
}

try {
    $stmt = $db->prepare("UPDATE clients SET 
        name = ?, email = ?, phone = ?, company = ?,
        address = ?, city = ?, state = ?, zip_code = ?, country = ?, tax_id = ?, notes = ?,
        updated_at = CURRENT_TIMESTAMP
        WHERE id = ? AND user_id = ?");

    $stmt->execute([
        $name, $email,
        Validate::clip($input['phone'] ?? '', 50),
        Validate::clip($input['company'] ?? '', 191),
        Validate::clip($input['address'] ?? '', 1000),
        Validate::clip($input['city'] ?? '', 100),
        Validate::clip($input['state'] ?? '', 100),
        Validate::clip($input['zip_code'] ?? '', 30),
        Validate::clip($input['country'] ?? '', 100),
        Validate::clip($input['tax_id'] ?? '', 100),
        Validate::clip($input['notes'] ?? '', 5000),
        $id, $currentUser['id']
    ]);

    $get = $db->prepare("SELECT * FROM clients WHERE id = ?");
    $get->execute([$id]);

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Client updated successfully.',
        'data' => $get->fetch()
    ]);
} catch (Exception $e) {
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to update client: ' . Cors::safeError($e)], 500);
}
