<?php
// backend/api/admin/stats.php
// Platform-wide statistics. Uses only portable SQL (works on SQLite AND MySQL).

require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

AdminMiddleware::authenticate();

$db = Database::getInstance();

$scalar = function (string $sql, array $params = []) use ($db) {
    $s = $db->prepare($sql);
    $s->execute($params);
    return $s->fetchColumn();
};

$monthStart  = date('Y-m-01 00:00:00');
$sixMonthsAgo = date('Y-m-01 00:00:00', strtotime('-5 months'));
$sevenDaysAgo = date('Y-m-d 00:00:00', strtotime('-6 days'));

$totalUsers  = $scalar('SELECT COUNT(*) FROM users');
$activeUsers = $scalar('SELECT COUNT(*) FROM users WHERE is_active = 1 OR is_active IS NULL');
$adminUsers  = $scalar('SELECT COUNT(*) FROM users WHERE is_admin = 1');
$newUsersMonth = $scalar('SELECT COUNT(*) FROM users WHERE created_at >= ?', [$monthStart]);

$totalBusinesses = $scalar('SELECT COUNT(*) FROM businesses');

$totalInvoices = $scalar('SELECT COUNT(*) FROM invoices');
$paidInvoices  = $scalar("SELECT COUNT(*) FROM invoices WHERE status = 'paid'");
$draftInvoices = $scalar("SELECT COUNT(*) FROM invoices WHERE status = 'draft'");

$totalRevenue   = $scalar("SELECT COALESCE(SUM(total), 0) FROM invoices WHERE status = 'paid'");
$monthlyRevenue = $scalar("SELECT COALESCE(SUM(total), 0) FROM invoices WHERE status = 'paid' AND created_at >= ?", [$monthStart]);

$chart = $db->prepare("
    SELECT SUBSTR(created_at, 1, 7) AS month,
           COALESCE(SUM(total), 0) AS revenue,
           COUNT(*) AS count
    FROM invoices
    WHERE status = 'paid' AND created_at >= ?
    GROUP BY SUBSTR(created_at, 1, 7)
    ORDER BY month ASC
");
$chart->execute([$sixMonthsAgo]);
$revenueChart = $chart->fetchAll(PDO::FETCH_ASSOC);

$sign = $db->prepare("
    SELECT SUBSTR(created_at, 1, 10) AS day, COUNT(*) AS signups
    FROM users
    WHERE created_at >= ?
    GROUP BY SUBSTR(created_at, 1, 10)
    ORDER BY day ASC
");
$sign->execute([$sevenDaysAgo]);
$signupChart = $sign->fetchAll(PDO::FETCH_ASSOC);

$topBusinesses = $db->query("
    SELECT b.id, b.name, b.email, u.email AS owner_email,
           COUNT(i.id) AS invoice_count,
           COALESCE(SUM(CASE WHEN i.status = 'paid' THEN i.total ELSE 0 END), 0) AS total_revenue
    FROM businesses b
    JOIN users u ON u.id = b.user_id
    LEFT JOIN invoices i ON i.business_id = b.id
    GROUP BY b.id, b.name, b.email, u.email
    ORDER BY invoice_count DESC
    LIMIT 5
")->fetchAll(PDO::FETCH_ASSOC);

echo json_encode([
    'success' => true,
    'stats' => [
        'users'           => ['total' => (int)$totalUsers, 'active' => (int)$activeUsers, 'admin' => (int)$adminUsers, 'new_month' => (int)$newUsersMonth],
        'businesses'      => ['total' => (int)$totalBusinesses],
        'invoices'        => ['total' => (int)$totalInvoices, 'paid' => (int)$paidInvoices, 'draft' => (int)$draftInvoices],
        'revenue'         => ['total' => (float)$totalRevenue, 'monthly' => (float)$monthlyRevenue],
        'revenue_chart'   => $revenueChart,
        'signup_chart'    => $signupChart,
        'top_businesses'  => $topBusinesses,
    ]
]);
