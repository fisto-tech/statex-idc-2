<?php
/**
 * Get Dashboard Statistics API
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();

try {
    $pdo = getDB();

    // Total products
    $stmtProducts = $pdo->query("SELECT COUNT(*) AS total FROM products");
    $totalProducts = (int)$stmtProducts->fetch()['total'];

    // Total videos
    $stmtVideos = $pdo->query("SELECT COUNT(*) AS total FROM product_media WHERE media_type = 'video'");
    $totalVideos = (int)$stmtVideos->fetch()['total'];

    jsonResponse([
        'success' => true,
        'stats' => [
            'total_products' => $totalProducts,
            'total_videos' => $totalVideos,
            'total_media' => $totalVideos
        ]
    ]);

} catch (PDOException $e) {
    error_log('Get stats error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to load statistics.'], 500);
}

