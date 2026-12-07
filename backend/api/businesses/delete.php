<?php
// backend/api/businesses/delete.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

$id = isset($input['id']) ? (int)$input['id'] : (isset($_GET['id']) ? (int)$_GET['id'] : 0);
if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Business ID is required.'], 400);
}
$force = !empty($input['force']);

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

$own = $db->prepare('SELECT id, is_default FROM businesses WHERE id = ? AND user_id = ?');
$own->execute([$id, $userId]);
$biz = $own->fetch();
if (!$biz) {
    Cors::jsonResponse(['success' => false, 'message' => 'Business profile not found.'], 404);
}

$countStmt = $db->prepare('SELECT COUNT(*) FROM businesses WHERE user_id = ?');
$countStmt->execute([$userId]);
if ((int)$countStmt->fetchColumn() <= 1) {
    Cors::jsonResponse(['success' => false, 'message' => 'You must have at least one business profile.'], 400);
}

$invCount = $db->prepare('SELECT COUNT(*) FROM invoices WHERE business_id = ? AND user_id = ?');
$invCount->execute([$id, $userId]);
$numInvoices = (int)$invCount->fetchColumn();

// Never silently destroy financial records.
if ($numInvoices > 0 && !$force) {
    Cors::jsonResponse([
        'success' => false,
        'code' => 'business_has_invoices',
        'invoice_count' => $numInvoices,
        'message' => "This business has $numInvoices invoice(s). Deleting it will permanently delete them too."
    ], 409);
}

try {
    $db->beginTransaction();

    // Cascade so no orphaned rows remain behind.
    $db->prepare('DELETE FROM invoice_items WHERE invoice_id IN (SELECT id FROM invoices WHERE business_id = ? AND user_id = ?)')
       ->execute([$id, $userId]);
    $db->prepare('DELETE FROM invoices WHERE business_id = ? AND user_id = ?')->execute([$id, $userId]);
    $db->prepare('DELETE FROM clients WHERE business_id = ? AND user_id = ?')->execute([$id, $userId]);
    $db->prepare('DELETE FROM businesses WHERE id = ? AND user_id = ?')->execute([$id, $userId]);

    // Promote another business if the default one was removed.
    if ((int)$biz['is_default'] === 1) {
        $db->prepare('UPDATE businesses SET is_default = 1 WHERE id = (SELECT id FROM (SELECT MIN(id) AS id FROM businesses WHERE user_id = ?) t)')
           ->execute([$userId]);
    }
    $db->commit();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Business profile deleted successfully.',
        'deleted_invoices' => $numInvoices
    ]);
} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to delete business: ' . Cors::safeError($e)], 500);
}
