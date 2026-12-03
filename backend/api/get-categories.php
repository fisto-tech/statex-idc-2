<?php
/**
 * Get Categories API
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();

try {
    $pdo = getDB();
    $sql = "
        SELECT 
            c.id, 
            c.category_name, 
            c.created_at,
            COUNT(p.id) AS product_count
        FROM categories c
        LEFT JOIN products p ON c.id = p.category_id
        GROUP BY c.id, c.category_name, c.created_at
        ORDER BY c.id ASC
    ";
    $stmt = $pdo->query($sql);
    $categories = $stmt->fetchAll();

    jsonResponse([
        'success' => true,
        'categories' => $categories
    ]);
} catch (PDOException $e) {
    error_log('Get categories error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to load categories.'], 500);
}

