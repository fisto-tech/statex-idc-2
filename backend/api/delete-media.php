<?php
/**
 * Delete Media API
 * Permanently removes a media record and its physical file on disk
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();
validateCsrfToken();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$mediaId = isset($input['media_id']) ? (int)$input['media_id'] : (int)($_POST['media_id'] ?? 0);
$productId = isset($input['product_id']) ? (int)$input['product_id'] : (int)($_POST['product_id'] ?? 0);
$mediaType = trim($input['media_type'] ?? $_POST['media_type'] ?? '');

try {
    $pdo = getDB();

    if ($mediaId > 0) {
        $stmt = $pdo->prepare("SELECT id, product_id, media_type, file_path, file_name FROM product_media WHERE id = ? AND media_type = 'video' LIMIT 1");
        $stmt->execute([$mediaId]);
    } elseif ($productId > 0 && $mediaType === 'video') {
        $stmt = $pdo->prepare("SELECT id, product_id, media_type, file_path, file_name FROM product_media WHERE product_id = ? AND media_type = 'video' LIMIT 1");
        $stmt->execute([$productId]);
    } else {
        jsonResponse(['success' => false, 'message' => 'Valid video media ID or product ID is required.'], 400);
    }

    $media = $stmt->fetch();
    if (!$media) {
        jsonResponse(['success' => false, 'message' => 'Media record not found.'], 404);
    }

    // Safely delete from Cloudinary or local disk
    $cloudPublicId = extractCloudinaryPublicId($media['file_path']);
    if ($cloudPublicId !== null && isCloudinaryConfigured()) {
        deleteVideoFromCloudinary($cloudPublicId);
    } else {
        safeDeleteFile($media['file_path']);
    }

    // Delete record from database
    $stmtDel = $pdo->prepare("DELETE FROM product_media WHERE id = ?");
    $stmtDel->execute([$media['id']]);

    jsonResponse([
        'success' => true,
        'message' => ucfirst($media['media_type']) . ' removed successfully.',
        'product_id' => $media['product_id'],
        'media_type' => $media['media_type']
    ]);

} catch (PDOException $e) {
    error_log('Delete media error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to delete media.'], 500);
}

