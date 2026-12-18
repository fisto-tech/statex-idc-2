<?php
/**
 * Upload Media API
 * Handles Video uploads strictly enforcing:
 * - Exactly ONE video per product
 * - Replace support: deletes old physical file and updates record
 */
require_once __DIR__ . '/../config/database.php';
requireAuth();
validateCsrfToken();
@set_time_limit(0);

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);
}

// Detect when PHP discarded $_POST/$_FILES because the request exceeded post_max_size
if (empty($_POST) && empty($_FILES) && isset($_SERVER['CONTENT_LENGTH']) && (int)$_SERVER['CONTENT_LENGTH'] > 0) {
    $maxPost = ini_get('post_max_size');
    jsonResponse(['success' => false, 'message' => "Uploaded file exceeds server post_max_size limit ({$maxPost})."], 413);
}

$productId = isset($_POST['product_id']) ? (int)$_POST['product_id'] : 0;
$mediaType = trim($_POST['media_type'] ?? 'video');
$isReplace = isset($_POST['replace']) && ($_POST['replace'] === '1' || $_POST['replace'] === 'true');
$title = trim($_POST['title'] ?? '');
$description = trim($_POST['description'] ?? '');

// Validation of product & media type
if ($productId <= 0) {
    jsonResponse(['success' => false, 'message' => 'Valid product ID is required.'], 400);
}
if ($mediaType !== 'video') {
    jsonResponse(['success' => false, 'message' => "Invalid media type. Only 'video' uploads are allowed."], 400);
}

// Check file upload error
if (!isset($_FILES['media_file']) || $_FILES['media_file']['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE => 'File exceeds upload_max_filesize in php.ini.',
        UPLOAD_ERR_FORM_SIZE => 'File exceeds MAX_FILE_SIZE specified in form.',
        UPLOAD_ERR_PARTIAL => 'File was only partially uploaded.',
        UPLOAD_ERR_NO_FILE => 'No file was uploaded.',
        UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder.',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk.',
        UPLOAD_ERR_EXTENSION => 'A PHP extension stopped the file upload.'
    ];
    $code = $_FILES['media_file']['error'] ?? UPLOAD_ERR_NO_FILE;
    $msg = $errorMessages[$code] ?? 'File upload failed with error code: ' . $code;
    jsonResponse(['success' => false, 'message' => $msg], 400);
}

$file = $_FILES['media_file'];
$tmpPath = $file['tmp_name'];
$originalName = basename($file['name']);
$fileSize = (int)$file['size'];

// Extract extension
$rawExt = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));

// Type-specific restrictions (video only)
$allowedVideoExts = ['mp4', 'webm', 'mov'];

$finfo = finfo_open(FILEINFO_MIME_TYPE);
$mimeType = finfo_file($finfo, $tmpPath);
finfo_close($finfo);

if (!in_array($rawExt, $allowedVideoExts, true)) {
    jsonResponse(['success' => false, 'message' => 'Invalid video format. Allowed: MP4, WebM, MOV.'], 400);
}
$validVideoMimes = [
    'video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska',
    'application/octet-stream', 'video/ogg', 'video/x-msvideo'
];
$clientMime = strtolower($file['type'] ?? '');
$isMimeValid = in_array($mimeType, $validVideoMimes, true) || 
               strpos($mimeType, 'video/') === 0 || 
               in_array($clientMime, $validVideoMimes, true) || 
               strpos($clientMime, 'video/') === 0;

if (!$isMimeValid) {
    jsonResponse(['success' => false, 'message' => 'Invalid video MIME type (' . $mimeType . ').'], 400);
}
$targetDir = VIDEOS_PATH;
$relativeDir = 'uploads/videos/';

try {
    $pdo = getDB();

    // Verify product exists
    $stmt = $pdo->prepare("SELECT id, product_name FROM products WHERE id = ? LIMIT 1");
    $stmt->execute([$productId]);
    $product = $stmt->fetch();
    if (!$product) {
        jsonResponse(['success' => false, 'message' => 'Product does not exist.'], 404);
    }

    // Check existing media for this slot
    $stmt = $pdo->prepare("SELECT id, file_path, file_name FROM product_media WHERE product_id = ? AND media_type = ? LIMIT 1");
    $stmt->execute([$productId, $mediaType]);
    $existingMedia = $stmt->fetch();

    if ($existingMedia && !$isReplace) {
        // Enforce exactly 1 media per slot unless explicitly replacing
        jsonResponse([
            'success' => false,
            'message' => ucfirst($mediaType) . " already exists for this product. Only ONE {$mediaType} is allowed. Please use the Replace option to change it."
        ], 409);
    }

    // Save file using sanitized product name to prevent duplicate/unidentified files
    $normalizedName = str_replace(["\xE2\x80\x93", "\xE2\x80\x94", '/', '\\'], ['-', '-', '_', '_'], $product['product_name']);
    $safeBase = preg_replace('/[^A-Za-z0-9\-_(). ]+/', '', $normalizedName);
    $safeBase = preg_replace('/\s+/', '_', trim($safeBase));
    $safeBase = preg_replace('/_+/', '_', $safeBase);
    $safeBase = trim($safeBase, '._-');
    if ($safeBase === '') {
        $safeBase = 'product_' . $productId;
    }

    $newFileName = $safeBase . '.' . $rawExt;
    $destinationPath = $targetDir . DIRECTORY_SEPARATOR . $newFileName;
    $relativeFilePath = 'https://statexengg.com/DigitalCatalogue/backend/' . $relativeDir . $newFileName;
    $storedOriginalName = $newFileName;
    $uploadedToLocal = false;

    if (false && isCloudinaryConfigured()) {
        // Upload to Cloudinary (overwrite=true + invalidate=true handles in-place replacement)
        $cloudResult = uploadVideoToCloudinary($tmpPath, $safeBase, $mimeType ?: 'video/mp4');
        $relativeFilePath = $cloudResult['secure_url'];
        $fileSize = isset($cloudResult['bytes']) ? (int)$cloudResult['bytes'] : $fileSize;

        // If replacing an older media item with a different public_id or local path, clean it up
        if ($existingMedia && $isReplace) {
            $oldPublicId = extractCloudinaryPublicId($existingMedia['file_path']);
            $newPublicId = $cloudResult['public_id'] ?? '';
            if ($oldPublicId !== null && $oldPublicId !== $newPublicId) {
                deleteVideoFromCloudinary($oldPublicId);
            } elseif ($oldPublicId === null) {
                safeDeleteFile($existingMedia['file_path']);
            }
        }
    } else {
        // Fallback: local disk storage
        if ($existingMedia && $isReplace && $existingMedia['file_path'] !== $relativeFilePath) {
            safeDeleteFile($existingMedia['file_path']);
        }

        if (!move_uploaded_file($tmpPath, $destinationPath)) {
            jsonResponse(['success' => false, 'message' => 'Failed to save uploaded file on server.'], 500);
        }
        $uploadedToLocal = true;
    }

    // Always store the product name as the video title in the database
    $title = $product['product_name'];

    // Database transaction
    $pdo->beginTransaction();

    if ($existingMedia && $isReplace) {
        // Update existing record
        $stmtUpdate = $pdo->prepare("
            UPDATE product_media 
            SET file_name = ?, original_name = ?, file_path = ?, file_size = ?, title = ?, description = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmtUpdate->execute([
            $newFileName,
            $storedOriginalName,
            $relativeFilePath,
            $fileSize,
            $title,
            $description,
            $existingMedia['id']
        ]);
        $mediaId = $existingMedia['id'];
    } else {
        // Insert new record
        $stmtInsert = $pdo->prepare("
            INSERT INTO product_media 
                (product_id, media_type, file_name, original_name, file_path, file_size, title, description)
            VALUES 
                (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmtInsert->execute([
            $productId,
            $mediaType,
            $newFileName,
            $storedOriginalName,
            $relativeFilePath,
            $fileSize,
            $title,
            $description
        ]);
        $mediaId = $pdo->lastInsertId();
    }

    $pdo->commit();

    jsonResponse([
        'success' => true,
        'message' => ucfirst($mediaType) . ($isReplace ? ' replaced' : ' uploaded') . ' successfully.',
        'media' => [
            'id' => $mediaId,
            'product_id' => $productId,
            'media_type' => $mediaType,
            'file_name' => $newFileName,
            'original_name' => $originalName,
            'file_path' => $relativeFilePath,
            'file_size' => $fileSize,
            'file_size_formatted' => formatBytes($fileSize),
            'title' => $title,
            'description' => $description
        ]
    ]);

} catch (Exception $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    // Clean up newly uploaded local file on DB failure
    if (!empty($uploadedToLocal) && file_exists($destinationPath)) {
        @unlink($destinationPath);
    }
    error_log('Upload media error: ' . $e->getMessage());
    jsonResponse(['success' => false, 'message' => 'Database error while saving media: ' . $e->getMessage()], 500);
}
