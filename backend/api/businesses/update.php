<?php
// backend/api/businesses/update.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/BusinessHelper.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

$id = isset($input['id']) ? (int)$input['id'] : 0;
if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Business ID is required.'], 400);
}

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

// Verify ownership
$check = $db->prepare('SELECT * FROM businesses WHERE id = ? AND user_id = ?');
$check->execute([$id, $userId]);
$existing = $check->fetch();
if (!$existing) {
    Cors::jsonResponse(['success' => false, 'message' => 'Business profile not found.'], 404);
}

try {
    $b = BusinessHelper::sanitize($input, $existing['email'] ?? '');
} catch (ValidationException $e) {
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], 400);
}

try {
    $db->beginTransaction();

    $isDefault = !empty($input['is_default']) ? 1 : 0;
    if ($isDefault) {
        $db->prepare('UPDATE businesses SET is_default = 0 WHERE user_id = ?')->execute([$userId]);
    } elseif ((int)$existing['is_default'] === 1) {
        // Un-defaulting the only default would leave the account without one -> keep it.
        $other = $db->prepare('SELECT COUNT(*) FROM businesses WHERE user_id = ? AND id <> ? AND is_default = 1');
        $other->execute([$userId, $id]);
        if ((int)$other->fetchColumn() === 0) $isDefault = 1;
    }

    $set = implode(', ', array_map(fn($c) => "$c = ?", array_keys($b)));
    $stmt = $db->prepare("UPDATE businesses SET $set, is_default = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?");
    $stmt->execute(array_merge(array_values($b), [$isDefault, $id, $userId]));
    $db->commit();

    $getBiz = $db->prepare('SELECT * FROM businesses WHERE id = ?');
    $getBiz->execute([$id]);

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Business profile updated successfully.',
        'data' => $getBiz->fetch()
    ]);
} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to update business: ' . Cors::safeError($e)], 500);
}
