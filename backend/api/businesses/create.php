<?php
// backend/api/businesses/create.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/BusinessHelper.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

try {
    $b = BusinessHelper::sanitize($input, $currentUser['email']);
} catch (ValidationException $e) {
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], 400);
}

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

Subscription::requireBusinessQuota($db, $currentUser);

try {
    $db->beginTransaction();

    // The first business is always the default; otherwise honour the request.
    $cnt = $db->prepare('SELECT COUNT(*) FROM businesses WHERE user_id = ?');
    $cnt->execute([$userId]);
    $isDefault = ((int)$cnt->fetchColumn() === 0 || !empty($input['is_default'])) ? 1 : 0;

    if ($isDefault) {
        $db->prepare('UPDATE businesses SET is_default = 0 WHERE user_id = ?')->execute([$userId]);
    }

    $cols = array_keys($b);
    $stmt = $db->prepare(
        'INSERT INTO businesses (user_id, is_default, ' . implode(', ', $cols) . ')
         VALUES (?, ?, ' . implode(', ', array_fill(0, count($cols), '?')) . ')'
    );
    $stmt->execute(array_merge([$userId, $isDefault], array_values($b)));
    $businessId = $db->lastInsertId();
    $db->commit();

    $getBiz = $db->prepare('SELECT * FROM businesses WHERE id = ?');
    $getBiz->execute([$businessId]);

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Business profile created successfully.',
        'data' => $getBiz->fetch()
    ], 201);

} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to create business profile: ' . Cors::safeError($e)], 500);
}
