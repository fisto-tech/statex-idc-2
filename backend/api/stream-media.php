<?php
/**
 * Public Media Stream Proxy
 * Streams video (from Cloudinary or local disk) without exposing the underlying URL.
 * Supports HTTP Range requests for smooth video seeking.
 */
require_once __DIR__ . '/../config/database.php';

$productId = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$mediaType = trim($_GET['type'] ?? 'video');

if ($productId <= 0 || $mediaType !== 'video') {
    http_response_code(400);
    exit('Invalid media request.');
}

try {
    $pdo = getDB();
    $stmt = $pdo->prepare("
        SELECT file_path, file_name
        FROM product_media
        WHERE product_id = ? AND media_type = 'video'
        LIMIT 1
    ");
    $stmt->execute([$productId]);
    $media = $stmt->fetch();

    if (!$media || empty($media['file_path'])) {
        http_response_code(404);
        exit('Media not found.');
    }

    $source = $media['file_path'];

    // If the stored URL points to this backend's own uploads/videos/ folder, serve from local disk
    if (preg_match('#/uploads/videos/(.+)$#i', $source, $m)) {
        $source = 'uploads/videos/' . $m[1];
    }

    // Remote URL (Cloudinary) -> stream via cURL with Range support
    if (preg_match('#^https?://#i', $source)) {
        @set_time_limit(0);
        $ch = curl_init($source);

        $reqHeaders = [];
        if (!empty($_SERVER['HTTP_RANGE'])) {
            $reqHeaders[] = 'Range: ' . $_SERVER['HTTP_RANGE'];
        }

        curl_setopt_array($ch, [
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_RETURNTRANSFER => false,
            CURLOPT_HTTPHEADER => $reqHeaders,
            CURLOPT_HEADERFUNCTION => function ($curl, $headerLine) {
                $len = strlen($headerLine);
                $parts = explode(':', $headerLine, 2);
                if (count($parts) === 2) {
                    $name = strtolower(trim($parts[0]));
                    $value = trim($parts[1]);
                    if (in_array($name, ['content-type', 'content-length', 'content-range', 'accept-ranges'], true)) {
                        header(ucwords($name, '-') . ': ' . $value);
                    }
                } elseif (stripos($headerLine, 'HTTP/') === 0 && preg_match('#\s(\d{3})\s#', $headerLine, $m)) {
                    http_response_code((int)$m[1]);
                }
                return $len;
            },
            CURLOPT_WRITEFUNCTION => function ($curl, $chunk) {
                echo $chunk;
                if (ob_get_level() > 0) {
                    ob_flush();
                }
                flush();
                return strlen($chunk);
            },
        ]);

        curl_exec($ch);
        curl_close($ch);
        exit;
    }

    // Local disk fallback
    $localPath = BASE_PATH . DIRECTORY_SEPARATOR . str_replace(['/', '\\'], DIRECTORY_SEPARATOR, ltrim($source, '/\\'));
    if (!is_file($localPath)) {
        http_response_code(404);
        exit('File not found.');
    }

    $size = filesize($localPath);
    $start = 0;
    $end = $size - 1;

    header('Content-Type: video/mp4');
    header('Accept-Ranges: bytes');

    if (!empty($_SERVER['HTTP_RANGE']) && preg_match('/bytes=(\d*)-(\d*)/i', $_SERVER['HTTP_RANGE'], $m)) {
        $start = $m[1] !== '' ? (int)$m[1] : 0;
        $end = $m[2] !== '' ? (int)$m[2] : $end;
        http_response_code(206);
        header("Content-Range: bytes $start-$end/$size");
    }

    $length = $end - $start + 1;
    header("Content-Length: $length");

    $fp = fopen($localPath, 'rb');
    fseek($fp, $start);
    while (!feof($fp) && $length > 0) {
        $chunk = fread($fp, min(8192, $length));
        echo $chunk;
        flush();
        $length -= strlen($chunk);
    }
    fclose($fp);
    exit;

} catch (Throwable $e) {
    error_log('Stream media error: ' . $e->getMessage());
    http_response_code(500);
    exit('Failed to stream media.');
}
