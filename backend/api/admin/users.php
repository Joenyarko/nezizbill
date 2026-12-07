<?php
// backend/api/admin/users.php
// Admin: list all users with their business/invoice counts

require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

$admin = AdminMiddleware::authenticate();
header('Content-Type: application/json');

$db = Database::getInstance();

$page     = max(1, (int)($_GET['page'] ?? 1));
$perPage  = min(50, max(10, (int)($_GET['per_page'] ?? 20)));
$offset   = ($page - 1) * $perPage;
$search   = trim($_GET['search'] ?? '');
$status   = $_GET['status'] ?? '';

$where    = [];
$params   = [];

if ($search !== '') {
    $where[]  = "(u.name LIKE ? OR u.email LIKE ?)";
    $params[] = "%$search%";
    $params[] = "%$search%";
}
if ($status === 'active') { $where[] = '(u.is_active = 1 OR u.is_active IS NULL)'; }
if ($status === 'suspended') { $where[] = 'u.is_active = 0'; }
if ($status === 'admin') { $where[] = 'u.is_admin = 1'; }

$whereClause = $where ? ('WHERE ' . implode(' AND ', $where)) : '';

$total = $db->prepare("SELECT COUNT(*) FROM users u $whereClause");
$total->execute($params);
$totalCount = (int)$total->fetchColumn();

// Correlated subqueries (NOT two LEFT JOINs: joining businesses x invoices multiplies SUM() results)
$stmt = $db->prepare("
    SELECT u.id, u.name, u.email, u.is_admin, u.is_active, u.last_login_at, u.created_at,
           (SELECT COUNT(*) FROM businesses b WHERE b.user_id = u.id) AS business_count,
           (SELECT COUNT(*) FROM invoices i WHERE i.user_id = u.id) AS invoice_count,
           (SELECT COALESCE(SUM(i.total), 0) FROM invoices i WHERE i.user_id = u.id AND i.status = 'paid') AS total_billed
    FROM users u
    $whereClause
    ORDER BY u.created_at DESC, u.id DESC
    LIMIT $perPage OFFSET $offset
");
$stmt->execute($params);
$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

// Cast types
$users = array_map(function($u) {
    $u['id']           = (int)$u['id'];
    $u['is_admin']     = (bool)$u['is_admin'];
    $u['is_active']    = ($u['is_active'] === null) ? true : (bool)$u['is_active'];
    $u['business_count'] = (int)$u['business_count'];
    $u['invoice_count']  = (int)$u['invoice_count'];
    $u['total_billed']   = (float)$u['total_billed'];
    return $u;
}, $users);

echo json_encode([
    'success'     => true,
    'users'       => $users,
    'total'       => $totalCount,
    'page'        => $page,
    'per_page'    => $perPage,
    'total_pages' => ceil($totalCount / $perPage),
]);
