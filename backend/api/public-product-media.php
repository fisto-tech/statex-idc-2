<?php
/**
 * Public Product Media API
 * Publicly accessible endpoint for frontend catalog & brochures (For_Desc)
 * No admin authentication required (Read-Only)
 */
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

require_once __DIR__ . '/../config/database.php';

$productId = isset($_GET['product_id']) ? (int)$_GET['product_id'] : 0;
$productName = trim($_GET['name'] ?? '');

try {
    $pdo = getDB();

    // Case 1: Specific product requested by ID or Name
    if ($productId > 0 || !empty($productName)) {
        if ($productId > 0) {
            $stmt = $pdo->prepare("
                SELECT p.id, p.product_name, p.description, p.category_id, c.category_name 
                FROM products p 
                INNER JOIN categories c ON p.category_id = c.id 
                WHERE p.id = ? LIMIT 1
            ");
            $stmt->execute([$productId]);
        } else {
            // Match exact, flexible, or punctuation-normalized name
            $normalizedInput = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $productName));
            $stmt = $pdo->prepare("
                SELECT p.id, p.product_name, p.description, p.category_id, c.category_name 
                FROM products p 
                INNER JOIN categories c ON p.category_id = c.id 
                WHERE p.product_name = ?
                   OR p.product_name LIKE ?
                   OR LOWER(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(p.product_name, ' ', ''), '-', ''), ',', ''), '/', ''), '(', ''), ')', '')) = ?
                ORDER BY (p.product_name = ?) DESC, p.id ASC
                LIMIT 1
            ");
            $stmt->execute([$productName, '%' . $productName . '%', $normalizedInput, $productName]);
        }

        $product = $stmt->fetch();
        if (!$product) {
            jsonResponse(['success' => false, 'product' => null, 'message' => 'Product not found.'], 200);
        }

        // Fetch video media
        $stmtMedia = $pdo->prepare("
            SELECT id, media_type, file_name, original_name, file_path, file_size, title, description, uploaded_at, updated_at 
            FROM product_media 
            WHERE product_id = ? AND media_type = 'video'
            LIMIT 1
        ");
        $stmtMedia->execute([$product['id']]);
        $video = $stmtMedia->fetch() ?: null;

        if ($video) {
            $video['file_size_formatted'] = formatBytes($video['file_size']);
        }

        jsonResponse([
            'success' => true,
            'product' => [
                'id' => (int)$product['id'],
                'product_name' => $product['product_name'],
                'category_name' => $product['category_name'],
                'description' => $product['description'],
                'video' => $video
            ]
        ]);
    }

    // Case 2: Bulk catalog fetch (all products with their video status)
    $sql = "
        SELECT 
            p.id,
            p.product_name,
            c.category_name,
            vm.file_path AS video_path,
            vm.original_name AS video_name,
            vm.title AS video_title
        FROM products p
        INNER JOIN categories c ON p.category_id = c.id
        LEFT JOIN product_media vm ON p.id = vm.product_id AND vm.media_type = 'video'
        ORDER BY p.id ASC
    ";
    $stmt = $pdo->query($sql);
    $all = $stmt->fetchAll();

    jsonResponse([
        'success' => true,
        'count' => count($all),
        'products' => $all
    ]);

} catch (PDOException $e) {
    error_log('Public media fetch error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to retrieve media.'], 500);
}

