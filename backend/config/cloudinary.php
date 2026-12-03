<?php
/**
 * Cloudinary Video Upload & Delete Helper
 * Uses signed REST API calls via cURL (no Composer dependency required).
 */

function isCloudinaryConfigured(): bool {
    return CLOUDINARY_CLOUD_NAME !== ''
        && CLOUDINARY_API_KEY !== ''
        && CLOUDINARY_API_SECRET !== '';
}

function cloudinarySign(array $params): string {
    ksort($params);
    $parts = [];
    foreach ($params as $key => $value) {
        if ($value !== '' && $value !== null) {
            $parts[] = $key . '=' . $value;
        }
    }
    return sha1(implode('&', $parts) . CLOUDINARY_API_SECRET);
}

function uploadVideoToCloudinary(string $filePath, string $publicId, string $mimeType = 'video/mp4'): array {
    if (!function_exists('curl_init')) {
        throw new RuntimeException('PHP cURL extension is required for Cloudinary uploads.');
    }

    $timestamp = time();
    $folder = trim(CLOUDINARY_FOLDER, '/');

    $signParams = [
        'folder' => $folder,
        'invalidate' => 'true',
        'overwrite' => 'true',
        'public_id' => $publicId,
        'timestamp' => $timestamp,
    ];
    $signature = cloudinarySign($signParams);

    $postFields = array_merge($signParams, [
        'api_key' => CLOUDINARY_API_KEY,
        'signature' => $signature,
        'file' => new CURLFile($filePath, $mimeType, basename($filePath)),
    ]);

    $url = sprintf('https://api.cloudinary.com/v1_1/%s/video/upload', rawurlencode(CLOUDINARY_CLOUD_NAME));
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $postFields,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 300,
    ]);

    $response = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($response === false) {
        throw new RuntimeException('Cloudinary upload failed: ' . $curlErr);
    }

    $data = json_decode($response, true);
    if ($httpCode < 200 || $httpCode >= 300 || empty($data['secure_url'])) {
        $errMsg = $data['error']['message'] ?? ('HTTP ' . $httpCode);
        throw new RuntimeException('Cloudinary upload error: ' . $errMsg);
    }

    return $data;
}

function extractCloudinaryPublicId(string $fileUrl): ?string {
    if (strpos($fileUrl, 'res.cloudinary.com') === false) {
        return null;
    }
    // Match .../video/upload/(v12345/)?<public_id>.<ext>
    if (preg_match('#/video/upload/(?:v\d+/)?(.+?)\.[a-zA-Z0-9]+(?:\?.*)?$#', $fileUrl, $matches)) {
        return $matches[1];
    }
    return null;
}

function deleteVideoFromCloudinary(string $publicId): bool {
    if (!function_exists('curl_init') || $publicId === '') {
        return false;
    }

    $timestamp = time();
    $signParams = [
        'invalidate' => 'true',
        'public_id' => $publicId,
        'timestamp' => $timestamp,
    ];
    $signature = cloudinarySign($signParams);

    $postFields = array_merge($signParams, [
        'api_key' => CLOUDINARY_API_KEY,
        'signature' => $signature,
    ]);

    $url = sprintf('https://api.cloudinary.com/v1_1/%s/video/destroy', rawurlencode(CLOUDINARY_CLOUD_NAME));
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $postFields,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 60,
    ]);

    $response = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    return $response !== false && $httpCode >= 200 && $httpCode < 300;
}
