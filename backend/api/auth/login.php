<?php
// backend/api/auth/login.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/jwt.php';
require_once __DIR__ . '/../../config/RateLimiter.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = Cors::getJsonInput();
$email = strtolower(trim((string)($input['email'] ?? '')));
$password = (string)($input['password'] ?? '');

if ($email === '' || $password === '') {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Email and password are required.'
    ], 400);
}
if (strlen($email) > 191 || strlen($password) > 1024) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invalid email or password combination.'], 401);
}

$db = Database::getInstance();

// Brute-force protection: 5 failures / 15 min per account, 30 per IP.
$emailBucket = 'login_email:' . $email;
$ipBucket    = 'login_ip:' . RateLimiter::clientIp();
if (RateLimiter::isLimited($db, $emailBucket, 5, 900) || RateLimiter::isLimited($db, $ipBucket, 30, 900)) {
    header('Retry-After: 900');
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Too many failed login attempts. Please wait 15 minutes and try again.'
    ], 429);
}

$stmt = $db->prepare("SELECT id, name, email, password_hash, avatar_url, is_admin, is_active FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    RateLimiter::hit($db, $emailBucket);
    RateLimiter::hit($db, $ipBucket);
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Invalid email or password combination.'
    ], 401);
}

if ($user['is_active'] !== null && (int)$user['is_active'] === 0) {
    Cors::jsonResponse([
        'success' => false,
        'code' => 'account_suspended',
        'message' => 'Your account has been suspended. Please contact support.'
    ], 403);
}

RateLimiter::clear($db, $emailBucket);
$db->prepare("UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?")->execute([$user['id']]);

// Generate JWT token
$token = JWTHandler::generateToken([
    'user_id' => (int)$user['id'],
    'email' => $user['email'],
    'name' => $user['name']
]);

// Fetch user's businesses
$bizStmt = $db->prepare("SELECT * FROM businesses WHERE user_id = ? ORDER BY is_default DESC, id ASC");
$bizStmt->execute([$user['id']]);
$businesses = $bizStmt->fetchAll();

// If user has no business somehow, create a default one
if (empty($businesses)) {
    $ins = $db->prepare("INSERT INTO businesses (user_id, name, motto, primary_color, secondary_color, email, currency, currency_symbol, is_default) 
                         VALUES (?, ?, 'Quality Services', '#2563EB', '#1E40AF', ?, 'GHS', 'GH₵', 1)");
    $ins->execute([$user['id'], $user['name'] . "'s Business", $user['email']]);
    $newId = $db->lastInsertId();
    $getBiz = $db->prepare("SELECT * FROM businesses WHERE id = ?");
    $getBiz->execute([$newId]);
    $businesses = [$getBiz->fetch()];
}

unset($user['password_hash'], $user['is_active']);
$user['is_admin'] = (int)($user['is_admin'] ?? 0);

Cors::jsonResponse([
    'success' => true,
    'message' => 'Login successful.',
    'data' => [
        'token' => $token,
        'user' => $user,
        'businesses' => $businesses,
        'active_business' => $businesses[0] ?? null
    ]
]);
