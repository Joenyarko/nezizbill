<?php
if (php_sapi_name() !== 'cli') {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode(['success' => false, 'message' => 'Not found']);
    exit;
}

require_once __DIR__ . '/config/Database.php';

$db = Database::getInstance();
$tables = $db->query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")->fetchAll(PDO::FETCH_COLUMN);
echo "Database initialized successfully!\nTables created:\n" . implode("\n - ", $tables) . "\n";

