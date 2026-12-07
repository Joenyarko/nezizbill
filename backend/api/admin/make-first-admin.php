<?php
// backend/api/admin/make-first-admin.php
// ONE-TIME BOOTSTRAP: promote the first admin. Self-disables as soon as any admin exists.
// Requires the ADMIN_SETUP_KEY environment variable (there is NO built-in default key).
// Usage: POST { "email": "you@example.com", "setup_key": "<value of ADMIN_SETUP_KEY>" }
// After use, DELETE this file.

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/RateLimiter.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'POST only'], 405);
}

$setupKey = getenv('ADMIN_SETUP_KEY');
if (!$setupKey || strlen($setupKey) < 16) {
    Cors::jsonResponse(['success' => false, 'message' => 'Admin bootstrap is disabled.'], 403);
}

$db = Database::getInstance();

// Throttle key guessing
$bucket = 'admin_setup_ip:' . RateLimiter::clientIp();
if (RateLimiter::isLimited($db, $bucket, 5, 900)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Too many attempts.'], 429);
}

$data = Cors::getJsonInput();
if (!hash_equals($setupKey, (string)($data['setup_key'] ?? ''))) {
    RateLimiter::hit($db, $bucket);
    Cors::jsonResponse(['success' => false, 'message' => 'Invalid setup key.'], 403);
}

// Bootstrap only: refuse once an admin already exists (use the admin panel after that).
$admins = (int)$db->query('SELECT COUNT(*) FROM users WHERE is_admin = 1')->fetchColumn();
if ($admins > 0) {
    Cors::jsonResponse(['success' => false, 'message' => 'An administrator already exists. Delete this file.'], 403);
}

$email = strtolower(trim((string)($data['email'] ?? '')));
if ($email === '') {
    Cors::jsonResponse(['success' => false, 'message' => 'email is required'], 400);
}

$stmt = $db->prepare('UPDATE users SET is_admin = 1 WHERE email = ?');
$stmt->execute([$email]);
if ($stmt->rowCount() === 0) {
    Cors::jsonResponse(['success' => false, 'message' => 'User not found.'], 404);
}

$user = $db->prepare('SELECT id, name, email, is_admin FROM users WHERE email = ?');
$user->execute([$email]);

Cors::jsonResponse([
    'success' => true,
    'message' => 'User promoted to admin successfully. DELETE this file now.',
    'user'    => $user->fetch()
]);
