<?php
// backend/api/auth/forgot-password.php
// Sends a single-use password reset link valid for 1 hour.
// Always responds with a generic success message to prevent email enumeration.

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../config/Database.php';
require_once __DIR__ . '/../../config/RateLimiter.php';
require_once __DIR__ . '/../../config/Subscription.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$input = Cors::getJsonInput();
$email = strtolower(trim((string)($input['email'] ?? '')));

if ($email === '' || strlen($email) > 191 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    Cors::jsonResponse(['success' => false, 'message' => 'Please enter a valid email address.'], 400);
}

$db = Database::getInstance();

$ipBucket    = 'forgot_ip:' . RateLimiter::clientIp();
$emailBucket = 'forgot_email:' . $email;
if (RateLimiter::isLimited($db, $ipBucket, 10, 3600) || RateLimiter::isLimited($db, $emailBucket, 5, 3600)) {
    header('Retry-After: 3600');
    Cors::jsonResponse(['success' => false, 'message' => 'Too many reset requests. Please try again later.'], 429);
}
RateLimiter::hit($db, $ipBucket);
RateLimiter::hit($db, $emailBucket);

$stmt = $db->prepare("SELECT id, name, email, is_active FROM users WHERE email = ?");
$stmt->execute([$email]);
$user = $stmt->fetch();

if ($user && ($user['is_active'] === null || (int)$user['is_active'] === 1)) {
    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);
    $expiresAt = time() + 3600; // 1 hour

    // Invalidate previous unused tokens for this user
    $db->prepare("DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?")
       ->execute([(int)$user['id'], time()]);

    $db->prepare("INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, ?)")
       ->execute([(int)$user['id'], $tokenHash, $expiresAt]);

    $resetUrl = Subscription::frontendUrl() . '/forgot-password?token=' . $token;
    $from = getenv('MAIL_FROM') ?: 'no-reply@nezizbill.online';
    $subject = 'Reset your Neziz Bill password';
    $body = "Hello {$user['name']},\n\n"
          . "We received a request to reset your Neziz Bill password.\n"
          . "Open the link below within 1 hour to choose a new password:\n\n"
          . "{$resetUrl}\n\n"
          . "If you did not request this, you can safely ignore this email.\n";
    $headers = "From: Neziz Bill <{$from}>\r\nContent-Type: text/plain; charset=UTF-8\r\n";

    $sent = @mail($user['email'], $subject, $body, $headers);
    if (!$sent) {
        error_log("[Neziz API] Password reset mail() failed for user_id={$user['id']}. Check VPS mail/SMTP config.");
    }
}

Cors::jsonResponse([
    'success' => true,
    'message' => 'If an account exists for that email, password reset instructions have been sent.'
]);
