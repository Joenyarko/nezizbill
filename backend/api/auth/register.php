<?php
// backend/api/auth/register.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/jwt.php';
require_once __DIR__ . '/../../config/Validate.php';
require_once __DIR__ . '/../../config/RateLimiter.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = Cors::getJsonInput();

$name = Validate::clip($input['name'] ?? '', 150);
$email = strtolower(trim((string)($input['email'] ?? '')));
$password = (string)($input['password'] ?? '');
$businessName = Validate::clip($input['business_name'] ?? '', 191);
$motto = Validate::clip($input['motto'] ?? '', 255);
$primaryColor = Validate::hexColor($input['primary_color'] ?? '', '#2563EB');
$secondaryColor = Validate::hexColor($input['secondary_color'] ?? '', '#1E40AF');

if ($name === '' || $email === '' || $password === '') {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Name, email and password are required.'
    ], 400);
}

if (strlen($email) > 191 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Please provide a valid email address.'
    ], 400);
}

if (strlen($password) < 6) {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Password must be at least 6 characters.'
    ], 400);
}

// bcrypt silently ignores everything after 72 bytes -> reject instead of misleading the user
if (strlen($password) > 72) {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Password must be 72 characters or fewer.'
    ], 400);
}

$db = Database::getInstance();

// Throttle mass account creation: 10 sign-ups / hour / IP
$regBucket = 'register_ip:' . RateLimiter::clientIp();
if (RateLimiter::isLimited($db, $regBucket, 10, 3600)) {
    header('Retry-After: 3600');
    Cors::jsonResponse(['success' => false, 'message' => 'Too many sign-ups from this network. Please try again later.'], 429);
}

// Check if email already registered
$checkStmt = $db->prepare("SELECT id FROM users WHERE email = ?");
$checkStmt->execute([$email]);
if ($checkStmt->fetch()) {
    Cors::jsonResponse([
        'success' => false,
        'message' => 'An account with this email address already exists.'
    ], 409);
}
RateLimiter::hit($db, $regBucket);

// Hash password
$passwordHash = password_hash($password, PASSWORD_BCRYPT);

try {
    $db->beginTransaction();

    $stmt = $db->prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)");
    $stmt->execute([$name, $email, $passwordHash]);
    $userId = $db->lastInsertId();

    // Auto-create default business
    $bName = !empty($businessName) ? $businessName : $name . "'s Business";
    $bMotto = !empty($motto) ? $motto : "Quality Services & Professional Excellence";
    
    $bizStmt = $db->prepare("INSERT INTO businesses (
        user_id, name, motto, description, primary_color, secondary_color, 
        email, currency, currency_symbol, is_default
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'GHS', 'GH₵', 1)");

    $bizStmt->execute([
        $userId,
        $bName,
        $bMotto,
        "Leading provider of innovative solutions for our clients.",
        $primaryColor,
        $secondaryColor,
        $email
    ]);
    $businessId = $db->lastInsertId();

    $db->commit();

    // Generate JWT token
    $token = JWTHandler::generateToken([
        'user_id' => (int)$userId,
        'email' => $email,
        'name' => $name
    ]);

    // Fetch newly created business
    $getBiz = $db->prepare("SELECT * FROM businesses WHERE id = ?");
    $getBiz->execute([$businessId]);
    $business = $getBiz->fetch();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Registration successful.',
        'data' => [
            'token' => $token,
            'user' => [
                'id' => (int)$userId,
                'name' => $name,
                'email' => $email,
                'is_admin' => 0
            ],
            'active_business' => $business
        ]
    ], 201);

} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    Cors::jsonResponse([
        'success' => false,
        'message' => 'Failed to register account. ' . Cors::safeError($e)
    ], 500);
}
