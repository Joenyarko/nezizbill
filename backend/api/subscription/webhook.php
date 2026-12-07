<?php
// backend/api/subscription/webhook.php  (public, called by Paystack)
// Configure in the Paystack dashboard:  https://api.yourdomain.com/api/subscription/webhook.php
// Authenticity: every request is signed with HMAC-SHA512(rawBody, PAYSTACK_SECRET_KEY).
// This makes Pro activate even if the customer closes the browser before being redirected back.
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/Subscription.php';

header('Content-Type: application/json');
header('X-Content-Type-Options: nosniff');
ini_set('display_errors', '0');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false]);
    exit;
}

$secret = (string)getenv('PAYSTACK_SECRET_KEY');
$raw    = file_get_contents('php://input');
$sig    = $_SERVER['HTTP_X_PAYSTACK_SIGNATURE'] ?? '';

if (strlen($secret) < 10 || $raw === false || strlen($raw) > 1024 * 1024
    || $sig === '' || !hash_equals(hash_hmac('sha512', $raw, $secret), $sig)) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid signature.']);
    exit;
}

$event = json_decode($raw, true);
if (!is_array($event)) {
    http_response_code(400);
    echo json_encode(['success' => false]);
    exit;
}

if (($event['event'] ?? '') === 'charge.success') {
    $d = $event['data'] ?? [];
    $reference = (string)($d['reference'] ?? '');
    if (preg_match('/^[A-Za-z0-9_-]{6,100}$/', $reference) && ($d['status'] ?? '') === 'success') {
        try {
            Subscription::activatePayment(Database::getInstance(), $reference, (int)($d['amount'] ?? 0), (string)($d['currency'] ?? ''));
        } catch (Throwable $e) {
            error_log('[Neziz API] Webhook activation failed: ' . $e);
            http_response_code(500);          // let Paystack retry
            echo json_encode(['success' => false]);
            exit;
        }
    }
}

http_response_code(200);
echo json_encode(['success' => true]);
