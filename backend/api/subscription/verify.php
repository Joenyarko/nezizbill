<?php
// backend/api/subscription/verify.php  (auth, GET ?reference=...)
// Called by the app when Paystack redirects the customer back. Confirms the payment directly with
// Paystack (never trusts the redirect) and activates Pro. Safe to call repeatedly.
require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();
$user = AuthMiddleware::authenticate();
$db = Database::getInstance();

$reference = trim((string)($_GET['reference'] ?? ''));
if (!preg_match('/^[A-Za-z0-9_-]{6,100}$/', $reference)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invalid payment reference.'], 400);
}

$p = $db->prepare('SELECT * FROM payments WHERE reference = ? AND user_id = ?');
$p->execute([$reference, (int)$user['id']]);
$pay = $p->fetch();
if (!$pay) {
    Cors::jsonResponse(['success' => false, 'message' => 'Payment not found.'], 404);
}

$result = $pay['status'] === 'success' ? 'already' : 'pending';

if ($pay['status'] !== 'success') {
    try {
        $res  = Subscription::paystack('GET', '/transaction/verify/' . rawurlencode($reference));
        $d    = $res['data'] ?? [];
        $paid = !empty($res['status']) && ($d['status'] ?? '') === 'success' && ($d['reference'] ?? '') === $reference;
        if ($paid) {
            $result = Subscription::activatePayment($db, $reference, (int)($d['amount'] ?? 0), (string)($d['currency'] ?? ''));
        } elseif (in_array($d['status'] ?? '', ['failed', 'reversed'], true)) {
            // NB: "abandoned" is NOT final - the customer may still be on the checkout page.
            $db->prepare("UPDATE payments SET status = 'failed' WHERE id = ? AND status = 'pending'")->execute([$pay['id']]);
            $result = 'failed';
        }
    } catch (Throwable $e) {
        Cors::jsonResponse(['success' => false, 'message' => 'Could not confirm payment right now. ' . Cors::safeError($e)], 502);
    }
}

// Reload the user so the response reflects the freshly activated plan
$u = $db->prepare('SELECT id, name, email, is_admin, plan, plan_expires_at FROM users WHERE id = ?');
$u->execute([(int)$user['id']]);
$fresh = $u->fetch();

$ok = in_array($result, ['activated', 'already'], true);
Cors::jsonResponse([
    'success' => $ok,
    'message' => $ok ? 'Payment confirmed. Your Pro plan is active.'
                     : ($result === 'pending' ? 'Payment not completed yet.' : 'Payment could not be verified.'),
    'result'  => $result,
    'data'    => Subscription::status($db, $fresh),
], $ok ? 200 : 402);
