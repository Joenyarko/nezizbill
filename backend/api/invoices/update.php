<?php
// backend/api/invoices/update.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/InvoiceHelper.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();

$id = isset($input['id']) ? (int)$input['id'] : 0;
if (!$id) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice ID is required.'], 400);
}
if (isset($input['items']) && !is_array($input['items'])) {
    Cors::jsonResponse(['success' => false, 'message' => 'items must be an array.'], 400);
}

$db = Database::getInstance();
$userId = (int)$currentUser['id'];

$check = $db->prepare('SELECT * FROM invoices WHERE id = ? AND user_id = ?');
$check->execute([$id, $userId]);
$existing = $check->fetch();
if (!$existing) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invoice not found.'], 404);
}

// Plan limit: switching to a premium template needs Pro (existing invoices keep theirs untouched)
if (array_key_exists('template', $input)
    && strtolower((string)$input['template']) !== strtolower((string)$existing['template'])) {
    Subscription::requireTemplate($currentUser, (string)$input['template']);
}

// Partial updates keep the stored values for any field that was not sent.
$editable = ['business_id','client_id','invoice_number','po_number','issue_date','due_date','status','template',
    'currency','currency_symbol','client_name','client_email','client_phone','client_address','client_tax_id',
    'discount_type','discount_value','tax_rate','shipping','amount_paid','notes','terms','payment_details','signature_data'];
$merged = [];
foreach ($editable as $k) {
    $merged[$k] = array_key_exists($k, $input) ? $input[$k] : $existing[$k];
}
// A client sending business_id:null/'' must not silently re-home the invoice.
if (empty($merged['business_id'])) $merged['business_id'] = $existing['business_id'];

if (array_key_exists('items', $input)) {
    $rawItems = $input['items'];
    $replaceItems = true;
} else {
    $it = $db->prepare('SELECT * FROM invoice_items WHERE invoice_id = ? ORDER BY sort_order ASC, id ASC');
    $it->execute([$id]);
    $rawItems = $it->fetchAll();
    $replaceItems = false;
}

try {
    [$f, $items] = InvoiceHelper::prepare($db, $userId, $merged, $rawItems, $id);

    $db->beginTransaction();

    $set = implode(', ', array_map(fn($c) => "$c = ?", array_keys($f)));
    $stmt = $db->prepare("UPDATE invoices SET $set, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?");
    $stmt->execute(array_merge(array_values($f), [$id, $userId]));

    if ($replaceItems) {
        $db->prepare('DELETE FROM invoice_items WHERE invoice_id = ?')->execute([$id]);
        InvoiceHelper::insertItems($db, $id, $items);
    }
    $db->commit();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Invoice updated successfully.',
        'data' => [
            'id' => $id,
            'status' => $f['status'],
            'subtotal' => $f['subtotal'],
            'discount_amount' => $f['discount_amount'],
            'tax_amount' => $f['tax_amount'],
            'total' => $f['total'],
            'amount_paid' => $f['amount_paid'],
            'balance_due' => $f['balance_due'],
        ]
    ]);
} catch (ValidationException $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => $e->getMessage()], $e->getCode() ?: 400);
} catch (Exception $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to update invoice: ' . Cors::safeError($e)], 500);
}
