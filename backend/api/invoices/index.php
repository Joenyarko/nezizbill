<?php
// backend/api/invoices/index.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

Cors::handle();

$currentUser = AuthMiddleware::authenticate();
$db = Database::getInstance();

$businessId = isset($_GET['business_id']) ? (int)$_GET['business_id'] : 0;
$status = isset($_GET['status']) ? trim($_GET['status']) : '';
$search = isset($_GET['search']) ? trim($_GET['search']) : '';

// Pending invoices past their due date become overdue (this status used to be set by hand only).
$db->prepare("UPDATE invoices SET status = 'overdue' WHERE user_id = ? AND status = 'pending' AND balance_due > 0 AND due_date IS NOT NULL AND due_date < ?")
   ->execute([$currentUser['id'], date('Y-m-d')]);

$query = "SELECT i.*, b.name as business_name, b.logo_url as business_logo, b.primary_color,
          (SELECT COUNT(*) FROM invoice_items WHERE invoice_id = i.id) as item_count
          FROM invoices i
          JOIN businesses b ON i.business_id = b.id
          WHERE i.user_id = ?";

$params = [$currentUser['id']];

if ($businessId > 0) {
    $query .= " AND i.business_id = ?";
    $params[] = $businessId;
}

if (!empty($status) && $status !== 'all') {
    $query .= " AND i.status = ?";
    $params[] = $status;
}

if (!empty($search)) {
    $query .= " AND (i.invoice_number LIKE ? OR i.client_name LIKE ? OR i.client_email LIKE ?)";
    $term = '%' . mb_substr($search, 0, 100) . '%';
    $params[] = $term;
    $params[] = $term;
    $params[] = $term;
}

$query .= " ORDER BY i.created_at DESC, i.id DESC";

$stmt = $db->prepare($query);
$stmt->execute($params);
$invoices = $stmt->fetchAll();

// Also calculate statistics for quick stats dashboard
$statsQuery = "SELECT 
    COUNT(*) as total_count,
    SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END) as total_paid,
    SUM(CASE WHEN status = 'pending' THEN balance_due ELSE 0 END) as total_pending,
    SUM(CASE WHEN status = 'overdue' THEN balance_due ELSE 0 END) as total_overdue,
    SUM(CASE WHEN status = 'draft' THEN 1 ELSE 0 END) as total_drafts
    FROM invoices WHERE user_id = ?";
$statsParams = [$currentUser['id']];
if ($businessId > 0) {
    $statsQuery .= " AND business_id = ?";
    $statsParams[] = $businessId;
}
$statStmt = $db->prepare($statsQuery);
$statStmt->execute($statsParams);
$stats = $statStmt->fetch();

// Per-currency totals so multi-currency workspaces never sum different currencies together
$byCurrQuery = "SELECT
    COALESCE(NULLIF(currency, ''), 'GHS') as currency,
    COALESCE(NULLIF(currency_symbol, ''), 'GH₵') as currency_symbol,
    SUM(CASE WHEN status = 'paid' THEN total ELSE 0 END) as total_paid,
    SUM(CASE WHEN status IN ('pending', 'overdue') THEN balance_due ELSE 0 END) as total_pending
    FROM invoices WHERE user_id = ?";
if ($businessId > 0) {
    $byCurrQuery .= " AND business_id = ?";
}
$byCurrQuery .= " GROUP BY currency, currency_symbol ORDER BY currency ASC";
$byCurrStmt = $db->prepare($byCurrQuery);
$byCurrStmt->execute($statsParams);
$byCurrencyRows = $byCurrStmt->fetchAll();

$paidByCurrency = [];
$pendingByCurrency = [];
foreach ($byCurrencyRows as $row) {
    $paid = (float)($row['total_paid'] ?? 0);
    $pend = (float)($row['total_pending'] ?? 0);
    if ($paid > 0) {
        $paidByCurrency[] = [
            'currency' => $row['currency'],
            'currency_symbol' => $row['currency_symbol'],
            'amount' => $paid
        ];
    }
    if ($pend > 0) {
        $pendingByCurrency[] = [
            'currency' => $row['currency'],
            'currency_symbol' => $row['currency_symbol'],
            'amount' => $pend
        ];
    }
}

Cors::jsonResponse([
    'success' => true,
    'data' => [
        'invoices' => $invoices,
        'stats' => [
            'total_count' => (int)($stats['total_count'] ?? 0),
            'total_paid' => (float)($stats['total_paid'] ?? 0),
            'total_pending' => (float)($stats['total_pending'] ?? 0),
            'total_overdue' => (float)($stats['total_overdue'] ?? 0),
            'total_drafts' => (int)($stats['total_drafts'] ?? 0),
            'paid_by_currency' => $paidByCurrency,
            'pending_by_currency' => $pendingByCurrency
        ]
    ]
]);
