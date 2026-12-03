<?php
/**
 * Get Media for a single Product API
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();

$productId = isset($_GET['product_id']) ? (int)$_GET['product_id'] : 0;

if ($productId <= 0) {
    jsonResponse(['success' => false, 'message' => 'Invalid product ID.'], 400);
}

try {
    $pdo = getDB();

    // Fetch product info
    $stmt = $pdo->prepare("
        SELECT p.id, p.product_name, p.description, p.category_id, c.category_name 
        FROM products p 
        INNER JOIN categories c ON p.category_id = c.id 
        WHERE p.id = ? LIMIT 1
    ");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();

    if (!$product) {
        jsonResponse(['success' => false, 'message' => 'Product not found.'], 404);
    }

    // Fetch video media record
    $stmt = $pdo->prepare("
        SELECT id, product_id, media_type, file_name, original_name, file_path, file_size, title, description, uploaded_at, updated_at
        FROM product_media
        WHERE product_id = ? AND media_type = 'video'
        LIMIT 1
    ");
    $stmt->execute([$productId]);
    $video = $stmt->fetch() ?: null;

    if ($video) {
        $video['file_size_formatted'] = formatBytes($video['file_size']);
    }

    jsonResponse([
        'success' => true,
        'product' => $product,
        'video' => $video
    ]);

} catch (PDOException $e) {
    error_log('Get media error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to retrieve media.'], 500);
}

