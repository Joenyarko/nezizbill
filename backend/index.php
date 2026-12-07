<?php
// backend/index.php - API Health & Root Router

require_once __DIR__ . '/middleware/Cors.php';
require_once __DIR__ . '/config/Database.php';

Cors::handle();

// Check database connectivity
$dbHealthy = false;
$errorMsg = null;
try {
    $db = Database::getInstance();
    $dbHealthy = ($db !== null);
} catch (Exception $e) {
    $errorMsg = $e->getMessage();
}

Cors::jsonResponse([
    'app' => 'Neziz Invoice Generator REST API',
    'status' => 'online',
    'version' => '1.0.0',
    'database' => $dbHealthy ? 'connected' : 'error',
    'error' => $errorMsg,
    'endpoints' => [
        'POST /api/auth/register.php' => 'Register account & default business',
        'POST /api/auth/login.php' => 'Login & get JWT token',
        'GET  /api/auth/me.php' => 'Validate token & fetch profile',
        'GET  /api/businesses/index.php' => 'List user businesses',
        'POST /api/businesses/create.php' => 'Create new business',
        'POST /api/businesses/update.php' => 'Update business profile & colors',
        'POST /api/businesses/delete.php' => 'Delete business profile',
        'POST /api/businesses/upload-logo.php' => 'Upload business logo',
        'GET  /api/invoices/index.php' => 'List invoices & metrics',
        'POST /api/invoices/create.php' => 'Create new invoice',
        'GET  /api/invoices/get.php?id={id}' => 'Get single invoice',
        'POST /api/invoices/update.php' => 'Update invoice',
        'POST /api/invoices/delete.php' => 'Delete invoice',
        'POST /api/invoices/duplicate.php' => 'Duplicate invoice',
        'GET  /api/invoices/public.php?uuid={uuid}' => 'Public view invoice by UUID',
        'GET  /api/clients/index.php' => 'List clients',
        'POST /api/clients/create.php' => 'Create client',
        'POST /api/clients/update.php' => 'Update client',
        'POST /api/clients/delete.php' => 'Delete client',
    ],
    'timestamp' => date('c')
]);
