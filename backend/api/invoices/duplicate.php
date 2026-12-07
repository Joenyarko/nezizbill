<?php
// backend/api/invoices/duplicate.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

$id = isset($input['id']) ? (int)$input['id'] : 0;
if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice ID is required.'], 400);
}

$db = Database::getInstance();

$stmt = $db->prepare("SELECT * FROM invoices WHERE id = ? AND user_id = ?");
$stmt->execute([$id, $currentUser['id']]);
$inv = $stmt->fetch();

if (!$inv) {
    Cors::jsonResponse(['success' => false, 'message' => 'Original invoice not found.'], 404);
}

// Plan limits: free accounts have a monthly invoice quota and no premium templates
// (a copy of a premium-template invoice silently falls back to the free "modern" template).
Subscription::requireInvoiceQuota($db, $currentUser);
if (in_array(strtolower((string)$inv['template']), Subscription::PREMIUM_TEMPLATES, true)
    && Subscription::effectivePlan($currentUser) !== 'pro') {
    $inv['template'] = 'modern';
}

// Fetch items
$itemStmt = $db->prepare("SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order ASC");
$itemStmt->execute([$id]);
$items = $itemStmt->fetchAll();

// Unique number: <original>-COPY, -COPY2, ... (never collides with an existing invoice of this user)
$base = mb_substr($inv['invoice_number'], 0, 90) . '-COPY';
$newInvoiceNumber = $base;
$n = 1;
$exists = $db->prepare("SELECT 1 FROM invoices WHERE user_id = ? AND invoice_number = ? LIMIT 1");
while (true) {
    $exists->execute([$currentUser['id'], $newInvoiceNumber]);
    if (!$exists->fetch()) break;
    $n++;
    $newInvoiceNumber = $base . $n;
}
$newPublicUuid = bin2hex(random_bytes(16));
$issueDate = date('Y-m-d');
$dueDate = date('Y-m-d', strtotime('+14 days'));

try {
    $db->beginTransaction();

    $ins = $db->prepare("INSERT INTO invoices (
        user_id, business_id, client_id, invoice_number, po_number,
        issue_date, due_date, status, template, currency, currency_symbol,
        client_name, client_email, client_phone, client_address, client_tax_id,
        subtotal, discount_type, discount_value, discount_amount,
        tax_rate, tax_amount, shipping, total, amount_paid, balance_due,
        notes, terms, payment_details, signature_data, public_uuid
    ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, 'draft', ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?,
        ?, ?, ?, ?, 0.00, ?,
        ?, ?, ?, ?, ?
    )");

    $ins->execute([
        $currentUser['id'], $inv['business_id'], $inv['client_id'], $newInvoiceNumber, $inv['po_number'],
        $issueDate, $dueDate, $inv['template'], $inv['currency'], $inv['currency_symbol'],
        $inv['client_name'], $inv['client_email'], $inv['client_phone'], $inv['client_address'], $inv['client_tax_id'],
        $inv['subtotal'], $inv['discount_type'], $inv['discount_value'], $inv['discount_amount'],
        $inv['tax_rate'], $inv['tax_amount'], $inv['shipping'], $inv['total'], $inv['total'],
        $inv['notes'], $inv['terms'], $inv['payment_details'], $inv['signature_data'], $newPublicUuid
    ]);

    $newId = $db->lastInsertId();

    $itemIns = $db->prepare("INSERT INTO invoice_items (
        invoice_id, description, details, quantity, unit_price, tax_rate, discount, amount, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");

    foreach ($items as $item) {
        $itemIns->execute([
            $newId, $item['description'], $item['details'], $item['quantity'],
            $item['unit_price'], $item['tax_rate'], $item['discount'], $item['amount'], $item['sort_order']
        ]);
    }

    $db->commit();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Invoice duplicated successfully as a new draft.',
        'data' => [
            'id' => (int)$newId,
            'invoice_number' => $newInvoiceNumber,
            'public_uuid' => $newPublicUuid
        ]
    ], 201);
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to duplicate invoice: ' . Cors::safeError($e)], 500);
}
