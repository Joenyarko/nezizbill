<?php
// backend/api/subscription/checkout.php  (auth, POST) - start a Paystack payment for the Pro plan.
// Body: { "interval": "monthly" | "yearly" }  ->  { data: { authorization_url, reference } }
require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';
require_once __DIR__ . '/../../config/Subscription.php';
require_once __DIR__ . '/../../config/RateLimiter.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$user  = AuthMiddleware::authenticate();
$input = Cors::getJsonInput();
$interval = (string)($input['interval'] ?? 'monthly');

if (!isset(Subscription::INTERVALS[$interval])) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invalid billing interval.'], 400);
}
if (!Subscription::paymentsConfigured()) {
    Cors::jsonResponse(['success' => false, 'message' => 'Online payments are not available yet. Please contact support.'], 503);
}

$db = Database::getInstance();
$bucket = 'checkout_user:' . (int)$user['id'];
if (RateLimiter::isLimited($db, $bucket, 10, 3600)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Too many checkout attempts. Please try again later.'], 429);
}
RateLimiter::hit($db, $bucket);

$amountMajor = Subscription::price($interval);
if ($amountMajor <= 0) {
    Cors::jsonResponse(['success' => false, 'message' => 'Pricing is not configured.'], 503);
}
$amountMinor = $amountMajor * 100;               // Paystack uses the subunit (kobo / pesewas / cents)
$currency    = Subscription::currency();
$reference   = 'NZ' . strtoupper(bin2hex(random_bytes(10)));   // server-generated, unguessable

$db->prepare("INSERT INTO payments (user_id, reference, plan, billing_interval, amount, currency, status, provider)
              VALUES (?, ?, 'pro', ?, ?, ?, 'pending', 'paystack')")
   ->execute([(int)$user['id'], $reference, $interval, $amountMinor, $currency]);

try {
    $res = Subscription::paystack('POST', '/transaction/initialize', [
        'email'        => $user['email'],
        'amount'       => $amountMinor,
        'currency'     => $currency,
        'reference'    => $reference,
        'callback_url' => Subscription::frontendUrl() . '/subscription/callback',
        'metadata'     => ['user_id' => (int)$user['id'], 'plan' => 'pro', 'interval' => $interval],
    ]);
} catch (Throwable $e) {
    $db->prepare("UPDATE payments SET status = 'failed' WHERE reference = ?")->execute([$reference]);
    Cors::jsonResponse(['success' => false, 'message' => 'Could not start payment. ' . Cors::safeError($e)], 502);
}

$url = $res['data']['authorization_url'] ?? null;
if (empty($res['status']) || !$url || !preg_match('~^https://~i', $url)) {
    $db->prepare("UPDATE payments SET status = 'failed' WHERE reference = ?")->execute([$reference]);
    error_log('[Neziz API] Paystack initialize failed: ' . json_encode($res));
    Cors::jsonResponse(['success' => false, 'message' => 'The payment provider rejected the request. Please try again.'], 502);
}

Cors::jsonResponse(['success' => true, 'data' => ['authorization_url' => $url, 'reference' => $reference]]);
