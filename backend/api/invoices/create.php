<?php
// backend/api/invoices/create.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/InvoiceHelper.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

if (empty($input['business_id'])) {
    Cors::jsonResponse(['success' => false, 'message' => 'Business ID is required.'], 400);
}
if (empty(trim((string)($input['invoice_number'] ?? '')))) {
    $input['invoice_number'] = 'INV-' . strtoupper(substr(uniqid(), 7));
}
if (isset($input['items']) && !is_array($input['items'])) {
    Cors::jsonResponse(['success' => false, 'message' => 'items must be an array.'], 400);
}

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

// Plan limits (server-side): monthly quota + premium templates
Subscription::requireInvoiceQuota($db, $currentUser);
Subscription::requireTemplate($currentUser, (string)($input['template'] ?? 'modern'));

try {
    [$f, $items] = InvoiceHelper::prepare($db, $userId, $input, $input['items'] ?? [], null);
    $publicUuid = bin2hex(random_bytes(16));

    $db->beginTransaction();

    $cols = array_keys($f);
    $stmt = $db->prepare(
        'INSERT INTO invoices (user_id, public_uuid, ' . implode(', ', $cols) . ')
         VALUES (?, ?, ' . implode(', ', array_fill(0, count($cols), '?')) . ')'
    );
    $stmt->execute(array_merge([$userId, $publicUuid], array_values($f)));
    $invoiceId = (int)$db->lastInsertId();

    InvoiceHelper::insertItems($db, $invoiceId, $items);
    $db->commit();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Invoice created successfully.',
        'data' => [
            'id' => $invoiceId,
            'public_uuid' => $publicUuid,
            'invoice_number' => $f['invoice_number'],
            'status' => $f['status'],
            'subtotal' => $f['subtotal'],
            'discount_amount' => $f['discount_amount'],
            'tax_amount' => $f['tax_amount'],
            'total' => $f['total'],
            'amount_paid' => $f['amount_paid'],
            'balance_due' => $f['balance_due'],
        ]
    ], 201);

} catch (ValidationException $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], $e->getCode() ?: 400);
} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to create invoice: ' . Cors::safeError($e)], 500);
}
