<?php
// backend/api/admin/businesses.php
// Admin: list all businesses across all tenants

require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

AdminMiddleware::authenticate();
header('Content-Type: application/json');

$db = Database::getInstance();

$page    = max(1, (int)($_GET['page'] ?? 1));
$perPage = min(50, max(10, (int)($_GET['per_page'] ?? 20)));
$offset  = ($page - 1) * $perPage;
$search  = trim($_GET['search'] ?? '');

$where  = [];
$params = [];

if ($search !== '') {
    $where[]  = "(b.name LIKE ? OR b.email LIKE ? OR u.name LIKE ? OR u.email LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
    $params[] = "%$search%";
}

$whereClause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

$total = $db->prepare("SELECT COUNT(*) FROM businesses b JOIN users u ON u.id = b.user_id $whereClause");
$total->execute($params);
$totalCount = (int)$total->fetchColumn();

$stmt = $db->prepare("
    SELECT b.id, b.name, b.email, b.phone, b.logo_url, b.primary_color, b.created_at,
           u.id AS owner_id, u.name AS owner_name, u.email AS owner_email,
           (SELECT COUNT(*) FROM invoices i WHERE i.business_id = b.id) AS invoice_count,
           (SELECT COUNT(*) FROM clients c WHERE c.business_id = b.id) AS client_count,
           (SELECT COALESCE(SUM(i.total), 0) FROM invoices i WHERE i.business_id = b.id AND i.status = 'paid') AS total_revenue
    FROM businesses b
    JOIN users u ON u.id = b.user_id
    $whereClause
    ORDER BY b.created_at DESC, b.id DESC
    LIMIT $perPage OFFSET $offset
");
$stmt->execute($params);
$businesses = $stmt->fetchAll(PDO::FETCH_ASSOC);

$businesses = array_map(function($b) {
    $b['id']            = (int)$b['id'];
    $b['owner_id']      = (int)$b['owner_id'];
    $b['invoice_count'] = (int)$b['invoice_count'];
    $b['client_count']  = (int)$b['client_count'];
    $b['total_revenue'] = (float)$b['total_revenue'];
    return $b;
}, $businesses);

echo json_encode([
    'success'     => true,
    'businesses'  => $businesses,
    'total'       => $totalCount,
    'page'        => $page,
    'per_page'    => $perPage,
    'total_pages' => ceil($totalCount / $perPage),
]);
