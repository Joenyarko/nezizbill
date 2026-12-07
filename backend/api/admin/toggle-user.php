<?php
// backend/api/admin/toggle-user.php
// Admin: suspend / activate a user, or toggle admin role

require_once __DIR__ . '/../../middleware/AdminMiddleware.php';
require_once __DIR__ . '/../../config/Database.php';

$admin = AdminMiddleware::authenticate();
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    http_response_code(405); echo json_encode(['error' => 'Method not allowed']); exit;
}

$data   = json_decode(file_get_contents('php://input'), true) ?? [];
$userId = (int)($_GET['id'] ?? $data['user_id'] ?? 0);
$action = $data['action'] ?? ''; // 'suspend', 'activate', 'make_admin', 'remove_admin'

if (!$userId || !in_array($action, ['suspend', 'activate', 'make_admin', 'remove_admin'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request. Provide user_id and action.']);
    exit;
}

// Prevent self-modification
if ($userId === (int)$admin['id']) {
    http_response_code(403);
    echo json_encode(['error' => 'Cannot modify your own account through this endpoint']);
    exit;
}

$db = Database::getInstance();

switch ($action) {
    case 'suspend':
        $db->prepare('UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?')->execute([$userId]);
        break;
    case 'activate':
        $db->prepare('UPDATE users SET is_active = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?')->execute([$userId]);
        break;
    case 'make_admin':
        $db->prepare('UPDATE users SET is_admin = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?')->execute([$userId]);
        break;
    case 'remove_admin':
        $db->prepare('UPDATE users SET is_admin = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?')->execute([$userId]);
        break;
}

$user = $db->prepare('SELECT id, name, email, is_admin, is_active FROM users WHERE id = ?');
$user->execute([$userId]);
$updated = $user->fetch(PDO::FETCH_ASSOC);

echo json_encode(['success' => true, 'user' => $updated, 'action' => $action]);
