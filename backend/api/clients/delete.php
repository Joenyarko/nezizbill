<?php
// backend/api/clients/delete.php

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
    Cors::jsonResponse(['success' => false, 'message' => 'Client ID is required.'], 400);
}

$db = Database::getInstance();
$stmt = $db->prepare("DELETE FROM clients WHERE id = ? AND user_id = ?");
$stmt->execute([$id, $currentUser['id']]);

if ($stmt->rowCount() === 0) {
    Cors::jsonResponse(['success' => false, 'message' => 'Client not found.'], 404);
}

// Existing invoices keep their own copy of the client's details; just unlink the reference.
$db->prepare("UPDATE invoices SET client_id = NULL WHERE client_id = ? AND user_id = ?")
   ->execute([$id, $currentUser['id']]);

Cors::jsonResponse([
    'success' => true,
    'message' => 'Client deleted successfully.'
]);
