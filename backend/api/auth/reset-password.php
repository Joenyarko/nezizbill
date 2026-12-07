<?php
// backend/api/auth/reset-password.php
// Completes a password reset using a single-use token from forgot-password.php.

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/RateLimiter.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input    = Cors::getJsonInput();
$token    = trim((string)($input['token'] ?? ''));
$password = (string)($input['password'] ?? '');

if (!preg_match('/^[a-f0-9]{64}$/i', $token)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Invalid or expired reset link.'], 400);
}
if (strlen($password) < 6) {
    Cors::jsonResponse(['success' => false, 'message' => 'Password must be at least 6 characters.'], 400);
}
if (strlen($password) > 72) {
    Cors::jsonResponse(['success' => false, 'message' => 'Password must be 72 characters or fewer.'], 400);
}

$db = Database::getInstance();

$ipBucket = 'reset_ip:' . RateLimiter::clientIp();
if (RateLimiter::isLimited($db, $ipBucket, 10, 900)) {
    header('Retry-After: 900');
    Cors::jsonResponse(['success' => false, 'message' => 'Too many attempts. Please try again later.'], 429);
}
RateLimiter::hit($db, $ipBucket);

$tokenHash = hash('sha256', $token);
$stmt = $db->prepare("SELECT id, user_id, expires_at, used_at FROM password_resets WHERE token_hash = ? LIMIT 1");
$stmt->execute([$tokenHash]);
$reset = $stmt->fetch();

if (!$reset || $reset['used_at'] !== null || (int)$reset['expires_at'] < time()) {
    Cors::jsonResponse(['success' => false, 'message' => 'This reset link is invalid or has expired. Please request a new one.'], 400);
}

$hash = password_hash($password, PASSWORD_BCRYPT);

try {
    $db->beginTransaction();
    $db->prepare("UPDATE users SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
       ->execute([$hash, (int)$reset['user_id']]);
    $db->prepare("UPDATE password_resets SET used_at = CURRENT_TIMESTAMP WHERE id = ?")
       ->execute([(int)$reset['id']]);
    $db->commit();

    Cors::jsonResponse([
        'success' => true,
        'message' => 'Your password has been updated. You can now sign in.'
    ]);
} catch (Throwable $e) {
    if ($db->inTransaction()) $db->rollBack();
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to reset password. ' . Cors::safeError($e)], 500);
}
