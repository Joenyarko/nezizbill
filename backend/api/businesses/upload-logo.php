<?php
// backend/api/businesses/upload-logo.php

require_once __DIR__ . '/../../middleware/Cors.php';
require_once __DIR__ . '/../../middleware/AuthMiddleware.php';

Cors::handle();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Cors::jsonResponse(['success' => false, 'message' => 'Method not allowed'], 405);
}

$currentUser = AuthMiddleware::authenticate();

// Allowed raster formats, detected from the file CONTENT (never from the client-supplied name/type).
// SVG is intentionally NOT allowed: it can carry <script> and would run on our origin (stored XSS).
$allowed = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

if (isset($_FILES['logo'])) {
    $file = $_FILES['logo'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        $msg = in_array($file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true)
            ? 'File exceeds the maximum upload size.' : 'Upload failed. Please try again.';
        Cors::jsonResponse(['success' => false, 'message' => $msg], 400);
    }
    if ($file['size'] > 5 * 1024 * 1024) { // 5MB limit
        Cors::jsonResponse(['success' => false, 'message' => 'File size exceeds 5MB limit.'], 400);
    }
    if (!is_uploaded_file($file['tmp_name'])) {
        Cors::jsonResponse(['success' => false, 'message' => 'Invalid upload.'], 400);
    }

    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $info = @getimagesize($file['tmp_name']);   // second opinion: must parse as a real image
    if (!isset($allowed[$mime]) || $info === false || $info[2] === 0) {
        Cors::jsonResponse(['success' => false, 'message' => 'Only genuine JPG, PNG, WEBP or GIF images are allowed.'], 400);
    }

    $uploadDir = __DIR__ . '/../../uploads/logos/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0775, true);
    }

    // Extension comes from the detected type, so a ".php" / ".svg" name can never survive.
    $newFileName = 'logo_' . (int)$currentUser['id'] . '_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $allowed[$mime];
    $destPath = $uploadDir . $newFileName;

    if (move_uploaded_file($file['tmp_name'], $destPath)) {
        @chmod($destPath, 0644);
        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') == 443;
        $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
        // Basic Host sanity (prevents header-injected hosts being echoed back)
        if (!preg_match('/^[A-Za-z0-9.\-]+(:\d+)?$/', $host)) $host = 'localhost';
        $logoUrl = ($https ? 'https://' : 'http://') . $host . '/uploads/logos/' . $newFileName;

        Cors::jsonResponse([
            'success' => true,
            'message' => 'Logo uploaded successfully.',
            'data' => [
                'url' => $logoUrl,
                'file_name' => $newFileName
            ]
        ]);
    }
    Cors::jsonResponse(['success' => false, 'message' => 'Failed to save uploaded file.'], 500);
}

// Alternatively, if a base64 payload is provided: accept only small raster data-URLs.
$input = Cors::getJsonInput();
if (!empty($input['base64'])) {
    $b64 = (string)$input['base64'];
    if (strlen($b64) > 2500000 || !preg_match('~^data:image/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$~', $b64)) {
        Cors::jsonResponse(['success' => false, 'message' => 'Only PNG, JPEG, WEBP or GIF images under ~1.8MB are allowed.'], 400);
    }
    Cors::jsonResponse([
        'success' => true,
        'message' => 'Base64 image received.',
        'data' => ['url' => $b64]
    ]);
}

Cors::jsonResponse(['success' => false, 'message' => 'No file or image payload uploaded.'], 400);
