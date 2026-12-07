<?php
// backend/api/admin/invoices.php
// Admin: list all invoices across all tenants

require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

AdminMiddleware::authenticate();
header('Content-Type: application/json');

$db = Database::getInstance();

$page    = max(1, (int)($_GET['page'] ?? 1));
$perPage = min(100, max(10, (int)($_GET['per_page'] ?? 25)));
$offset  = ($page - 1) * $perPage;
$search  = trim($_GET['search'] ?? '');
$status  = $_GET['status'] ?? '';

$where  = [];
$params = [];

if ($search !== '') {
    $where[]  = "(i.invoice_number LIKE ? OR i.client_name LIKE ? OR b.name LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
}
if ($status) { $where[] = "i.status = ?"; $params[] = $status; }

$whereClause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

$total = $db->prepare("
    SELECT COUNT(*)
    FROM invoices i
    JOIN businesses b ON b.id = i.business_id
    JOIN users u ON u.id = i.user_id
    $whereClause
");
$total->execute($params);
$totalCount = (int)$total->fetchColumn();

$stmt = $db->prepare("
    SELECT i.id, i.invoice_number, i.client_name, i.client_email, i.status,
           i.issue_date, i.due_date, i.total AS total_amount, i.currency_symbol, i.created_at,
           b.id AS business_id, b.name AS business_name,
           u.id AS owner_id, u.name AS owner_name, u.email AS owner_email
    FROM invoices i
    JOIN businesses b ON b.id = i.business_id
    JOIN users u ON u.id = i.user_id
    $whereClause
    ORDER BY i.created_at DESC
    LIMIT $perPage OFFSET $offset
");
$stmt->execute($params);
$invoices = $stmt->fetchAll(PDO::FETCH_ASSOC);

$invoices = array_map(function($inv) {
    $inv['id']           = (int)$inv['id'];
    $inv['business_id']  = (int)$inv['business_id'];
    $inv['owner_id']     = (int)$inv['owner_id'];
    $inv['total_amount'] = (float)$inv['total_amount'];
    return $inv;
}, $invoices);

echo json_encode([
    'success'     => true,
    'invoices'    => $invoices,
    'total'       => $totalCount,
    'page'        => $page,
    'per_page'    => $perPage,
    'total_pages' => ceil($totalCount / $perPage),
]);
