<?php
// backend/api/invoices/public.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

$uuid = isset($_GET['uuid']) ? trim($_GET['uuid']) : '';

if ($uuid === '' || !preg_match('/^[a-f0-9]{32}$/i', $uuid)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice not found or the link has expired.'], 404);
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
    WHERE i.public_uuid = ?");

$stmt->execute([$uuid]);
$invoice = $stmt->fetch();

// Drafts and cancelled invoices are private - they must not be reachable by link.
if (!$invoice || in_array($invoice['status'], ['draft', 'cancelled'], true)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice not found or the link has expired.'], 404);
}

// Fetch invoice items
$itemStmt = $db->prepare("SELECT description, details, quantity, unit_price, tax_rate, discount, amount, sort_order
                          FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order ASC, id ASC");
$itemStmt->execute([$invoice['id']]);
$invoice['items'] = $itemStmt->fetchAll();

// Do not leak internal identifiers to anonymous visitors
unset($invoice['id'], $invoice['user_id'], $invoice['business_id'], $invoice['client_id']);

Cors::jsonResponse([
    'success' => true,
    'data' => $invoice
]);
