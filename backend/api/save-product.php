<?php
/**
 * Save Product API (Add / Edit)
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();
validateCsrfToken();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$input = json_decode(file_get_contents('php://input'), true);
$id = isset($input['id']) ? (int)$input['id'] : (int)($_POST['id'] ?? 0);
$categoryId = isset($input['category_id']) ? (int)$input['category_id'] : (int)($_POST['category_id'] ?? 0);
$productName = trim($input['product_name'] ?? $_POST['product_name'] ?? '');
$description = trim($input['description'] ?? $_POST['description'] ?? '');

if ($id <= 0) {
    jsonResponse(['success' => false, 'message' => 'Adding new products is disabled.'], 403);
}
if (empty($productName)) {
    jsonResponse(['success' => false, 'message' => 'Product name is required.'], 400);
}
if ($categoryId <= 0) {
    jsonResponse(['success' => false, 'message' => 'Please select a valid category.'], 400);
}

try {
    $pdo = getDB();

    // Verify category exists
    $stmtCat = $pdo->prepare("SELECT id, category_name FROM categories WHERE id = ? LIMIT 1");
    $stmtCat->execute([$categoryId]);
    $cat = $stmtCat->fetch();
    if (!$cat) {
        jsonResponse(['success' => false, 'message' => 'Selected category does not exist.'], 400);
    }

    if ($id > 0) {
        // Edit existing product
        // Check duplicate name on another product
        $stmtDup = $pdo->prepare("SELECT id FROM products WHERE product_name = ? AND id != ? LIMIT 1");
        $stmtDup->execute([$productName, $id]);
        if ($stmtDup->fetch()) {
            jsonResponse(['success' => false, 'message' => 'Another product with this name already exists.'], 409);
        }

        $stmt = $pdo->prepare("
            UPDATE products 
            SET category_id = ?, product_name = ?, description = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        ");
        $stmt->execute([$categoryId, $productName, $description, $id]);

        jsonResponse([
            'success' => true,
            'message' => 'Product updated successfully.',
            'product' => [
                'id' => $id,
                'category_id' => $categoryId,
                'category_name' => $cat['category_name'],
                'product_name' => $productName,
                'description' => $description
            ]
        ]);
    } else {
        // Create new product
        $stmtDup = $pdo->prepare("SELECT id FROM products WHERE product_name = ? LIMIT 1");
        $stmtDup->execute([$productName]);
        if ($stmtDup->fetch()) {
            jsonResponse(['success' => false, 'message' => 'A product with this name already exists.'], 409);
        }

        $stmt = $pdo->prepare("
            INSERT INTO products (category_id, product_name, description) 
            VALUES (?, ?, ?)
        ");
        $stmt->execute([$categoryId, $productName, $description]);
        $newId = (int)$pdo->lastInsertId();

        jsonResponse([
            'success' => true,
            'message' => 'Product created successfully.',
            'product' => [
                'id' => $newId,
                'category_id' => $categoryId,
                'category_name' => $cat['category_name'],
                'product_name' => $productName,
                'description' => $description
            ]
        ]);
    }

} catch (PDOException $e) {
    error_log('Save product error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Database error: ' . $e->getMessage()], 500);
}

