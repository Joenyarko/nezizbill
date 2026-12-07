<?php
// backend/api/admin/subscriptions.php  (admin)
// GET  -> subscribers (users with a plan history), recent payments and a revenue summary
// POST -> { "user_id": 12, "action": "grant" | "revoke", "days": 30 }  manual grant (e.g. bank-transfer customers)
require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Subscription.php';

$admin = AdminMiddleware::authenticate();
$db = Database::getInstance();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $in = Cors::getJsonInput();
    $uid = (int)($in['user_id'] ?? 0);
    $action = (string)($in['action'] ?? '');
    $days = max(1, min(3650, (int)($in['days'] ?? 30)));
    if (!$uid || !in_array($action, ['grant', 'revoke'], true)) {
        Cors::jsonResponse(['success' => false, 'message' => 'Provide user_id and action (grant|revoke).'], 400);
    }
    $u = $db->prepare('SELECT id, plan, plan_expires_at FROM users WHERE id = ?');
    $u->execute([$uid]);
    $row = $u->fetch();
    if (!$row) Cors::jsonResponse(['success' => false, 'message' => 'User not found.'], 404);

    if ($action === 'grant') {
        $base = time();
        if (($row['plan'] ?? '') === 'pro' && !empty($row['plan_expires_at'])) {
            $cur = strtotime($row['plan_expires_at'] . ' UTC');
            if ($cur !== false && $cur > $base) $base = $cur;
        }
        $db->prepare("UPDATE users SET plan = 'pro', plan_expires_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
           ->execute([gmdate('Y-m-d H:i:s', $base + $days * 86400), $uid]);
    } else {
        $db->prepare("UPDATE users SET plan = 'free', plan_expires_at = NULL, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
           ->execute([$uid]);
    }
    $u->execute([$uid]);
    Cors::jsonResponse(['success' => true, 'data' => $u->fetch()]);
}

$subs = $db->query("SELECT id, name, email, plan, plan_expires_at, created_at FROM users
                    WHERE plan = 'pro' ORDER BY plan_expires_at DESC LIMIT 500")->fetchAll();
$now = time();
foreach ($subs as &$s) {
    $s['active'] = !empty($s['plan_expires_at']) && strtotime($s['plan_expires_at'] . ' UTC') > $now;
}
unset($s);

$payments = $db->query("SELECT p.id, p.reference, p.billing_interval, p.amount, p.currency, p.status, p.created_at, p.paid_at,
                               u.email, u.name
                        FROM payments p JOIN users u ON u.id = p.user_id
                        ORDER BY p.id DESC LIMIT 200")->fetchAll();

$rev = $db->query("SELECT currency, COUNT(*) AS payments, SUM(amount) AS total_minor
                   FROM payments WHERE status = 'success' GROUP BY currency")->fetchAll();

Cors::jsonResponse([
    'success' => true,
    'data' => [
        'subscribers'      => $subs,
        'active_count'     => count(array_filter($subs, fn($s) => $s['active'])),
        'payments'         => $payments,
        'revenue'          => $rev,
        'payments_enabled' => Subscription::paymentsConfigured(),
    ],
]);
