<?php
/**
 * Get Products API
 * Returns list of products with their category and media status
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();

$categoryId = isset($_GET['category_id']) && is_numeric($_GET['category_id']) ? (int)$_GET['category_id'] : null;
$search = trim($_GET['search'] ?? '');
$sort = trim($_GET['sort'] ?? 'catalog');

try {
    $pdo = getDB();

    $sql = "
        SELECT 
            p.id,
            p.product_name,
            p.description,
            p.category_id,
            c.category_name,
            p.created_at,
            -- Video media slot info
            vm.id AS video_id,
            vm.file_name AS video_file_name,
            vm.original_name AS video_original_name,
            vm.file_path AS video_file_path,
            vm.file_size AS video_file_size,
            vm.title AS video_title,
            vm.description AS video_description,
            vm.uploaded_at AS video_uploaded_at,
            vm.updated_at AS video_updated_at,
            CASE WHEN vm.id IS NOT NULL THEN 1 ELSE 0 END AS has_video
        FROM products p
        INNER JOIN categories c ON p.category_id = c.id
        LEFT JOIN product_media vm ON p.id = vm.product_id AND vm.media_type = 'video'
        WHERE 1=1
    ";

    $params = [];

    if ($categoryId !== null && $categoryId > 0) {
        $sql .= " AND p.category_id = ?";
        $params[] = $categoryId;
    }

    if (!empty($search)) {
        $sql .= " AND (p.product_name LIKE ? OR c.category_name LIKE ? OR p.description LIKE ?)";
        $wildcard = "%" . $search . "%";
        $params[] = $wildcard;
        $params[] = $wildcard;
        $params[] = $wildcard;
    }

    // Sorting (grouped by category order)
    switch ($sort) {
        case 'name_asc':
            $sql .= " ORDER BY c.id ASC, p.product_name ASC";
            break;
        case 'name_desc':
            $sql .= " ORDER BY c.id ASC, p.product_name DESC";
            break;
        case 'has_video':
            $sql .= " ORDER BY c.id ASC, has_video DESC, p.id ASC";
            break;
        case 'catalog':
        default:
            $sql .= " ORDER BY c.id ASC, p.id ASC";
            break;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $products = $stmt->fetchAll();

    // Format file sizes for presentation
    foreach ($products as &$item) {
        $item['video_file_size_formatted'] = $item['video_file_size'] ? formatBytes($item['video_file_size']) : null;
        $item['media_count'] = $item['has_video'] ? 1 : 0;
    }
    unset($item);

    jsonResponse([
        'success' => true,
        'total' => count($products),
        'products' => $products
    ]);

} catch (PDOException $e) {
    error_log('Get products error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Failed to retrieve products.'], 500);
}

