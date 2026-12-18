<?php
/**
 * Update Media API
 * Updates title and description for an existing media record
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();
validateCsrfToken();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$mediaId = isset($input['media_id']) ? (int)$input['media_id'] : (int)($_POST['media_id'] ?? 0);
$title = trim($input['title'] ?? $_POST['title'] ?? '');
$description = trim($input['description'] ?? $_POST['description'] ?? '');

if ($mediaId <= 0) {
    jsonResponse(['success' => false, 'message' => 'Valid media ID is required.'], 400);
}

try {
    $pdo = getDB();

    $stmt = $pdo->prepare("SELECT id, product_id, media_type FROM product_media WHERE id = ? LIMIT 1");
    $stmt->execute([$mediaId]);
    $media = $stmt->fetch();

    if (!$media) {
        jsonResponse(['success' => false, 'message' => 'Media record not found.'], 404);
    }

    $stmtUpdate = $pdo->prepare("
        UPDATE product_media 
        SET title = ?, description = ?, updated_at = CURRENT_TIMESTAMP 
        WHERE id = ?
    ");
    $stmtUpdate->execute([$title, $description, $mediaId]);

    jsonResponse([
        'success' => true,
        'message' => ucfirst($media['media_type']) . ' details updated successfully.',
        'media' => [
            'id' => $mediaId,
            'title' => $title,
            'description' => $description
        ]
    ]);

} catch (PDOException $e) {
    error_log('Update media error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Database error while updating media.'], 500);
}

