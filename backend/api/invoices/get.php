<?php
// backend/api/invoices/get.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

$currentUser = AuthMiddleware::authenticate();
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;

if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice ID is required.'], 400);
}

$db = Database::getInstance();

$stmt = $db->prepare("SELECT i.*, 
    b.name as business_name, b.motto as business_motto, b.description as business_description,
    b.logo_url as business_logo, b.primary_color as business_primary_color, b.secondary_color as business_secondary_color,
    b.email as business_email, b.phone as business_phone, b.address as business_address,
    b.city as business_city, b.state as business_state, b.zip_code as business_zip, b.country as business_country,
    b.tax_id as business_tax_id, b.bank_name, b.bank_account_name, b.bank_account_number, b.bank_routing_or_swift,
    b.payment_terms as business_payment_terms, b.digital_signature as business_signature
    FROM invoices i
    JOIN businesses b ON i.business_id = b.id
    WHERE i.id = ? AND i.user_id = ?");

$stmt->execute([$id, $currentUser['id']]);
$invoice = $stmt->fetch();

if (!$invoice) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice not found.'], 404);
}

// Fetch invoice items
$itemStmt = $db->prepare("SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order ASC, id ASC");
$itemStmt->execute([$id]);
$invoice['items'] = $itemStmt->fetchAll();

Cors::jsonResponse([
    'success' => true,
    'data' => $invoice
]);
