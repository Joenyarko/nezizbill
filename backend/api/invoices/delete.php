<?php
// backend/api/invoices/delete.php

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
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice ID is required.'], 400);
}

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

// Ownership FIRST - never touch child rows of an invoice the caller does not own.
$own = $db->prepare('SELECT id FROM invoices WHERE id = ? AND user_id = ?');
$own->execute([$id, $userId]);
if (!$own->fetch()) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice not found.'], 404);
}

try {
    $db->beginTransaction();
    $db->prepare('DELETE FROM invoice_items WHERE invoice_id = ?')->execute([$id]);
    $db->prepare('DELETE FROM invoices WHERE id = ? AND user_id = ?')->execute([$id, $userId]);
    $db->commit();

    Cors::jsonResponse(['success' => true, 'message' => 'Invoice deleted successfully.']);
} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to delete invoice: ' . Cors::safeError($e)], 500);
}
