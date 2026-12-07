<?php
// backend/api/clients/create.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Validate.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();
$userId = (int)$currentUser['id'];

$name = Validate::clip($input['name'] ?? '', 191);
if ($name === '') {
    Cors::jsonResponse(['success' => false, 'message' => 'Client name is required.'], 400);
}

try {
    $email = Validate::email(Validate::clip($input['email'] ?? '', 191), 'Client email');
} catch (ValidationException $e) {
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], 400);
}

$db = Database::getInstance();

// A client may only be attached to one of the caller's own businesses.
$businessId = !empty($input['business_id']) ? (int)$input['business_id'] : null;
if ($businessId !== null) {
    $chk = $db->prepare('SELECT id FROM businesses WHERE id = ? AND user_id = ?');
    $chk->execute([$businessId, $userId]);
    if (!$chk->fetch()) {
        Cors::jsonResponse(['success' => false, 'message' => 'Business profile not found.'], 404);
    }
}

try {
    $stmt = $db->prepare("INSERT INTO clients (
        user_id, business_id, name, email, phone, company,
        address, city, state, zip_code, country, tax_id, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");

    $stmt->execute([
        $userId, $businessId, $name, $email,
        Validate::clip($input['phone'] ?? '', 50),
        Validate::clip($input['company'] ?? '', 191),
        Validate::clip($input['address'] ?? '', 1000),
        Validate::clip($input['city'] ?? '', 100),
        Validate::clip($input['state'] ?? '', 100),
        Validate::clip($input['zip_code'] ?? '', 30),
        Validate::clip($input['country'] ?? '', 100),
        Validate::clip($input['tax_id'] ?? '', 100),
        Validate::clip($input['notes'] ?? '', 5000),
    ]);

    $get = $db->prepare("SELECT * FROM clients WHERE id = ?");
    $get->execute([$db->lastInsertId()]);

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Client added successfully.',
        'data' => $get->fetch()
    ], 201);
} catch (Exception $e) {
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to save client: ' . Cors::safeError($e)], 500);
}
