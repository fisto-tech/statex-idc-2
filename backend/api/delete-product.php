<?php
/**
 * Delete Product API
 * Deletes a product along with all its uploaded physical media files and DB records
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();
validateCsrfToken();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$productId = isset($input['id']) ? (int)$input['id'] : (int)($_POST['id'] ?? 0);

if ($productId <= 0) {
    jsonResponse(['success' => false, 'message' => 'Valid product ID is required.'], 400);
}

try {
    $pdo = getDB();

    // Verify product exists
    $stmt = $pdo->prepare("SELECT id, product_name FROM products WHERE id = ? LIMIT 1");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        jsonResponse(['success' => false, 'message' => 'Product not found.'], 404);
    }

    // Fetch all media files for physical deletion
    $stmtMedia = $pdo->prepare("SELECT id, file_path FROM product_media WHERE product_id = ?");
    $stmtMedia->execute([$productId]);
    $mediaFiles = $stmtMedia->fetchAll();

    $pdo->beginTransaction();

    // Delete product (cascades to product_media in database)
    $stmtDel = $pdo->prepare("DELETE FROM products WHERE id = ?");
    $stmtDel->execute([$productId]);

    $pdo->commit();

    // Delete physical files after DB transaction completes
    foreach ($mediaFiles as $m) {
        safeDeleteFile($m['file_path']);
    }

    jsonResponse([
        'success' => true,
        'message' => 'Product "' . $product['product_name'] . '" and all associated media deleted successfully.',
        'product_id' => $productId
    ]);

} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log('Delete product error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to delete product.'], 500);
}

