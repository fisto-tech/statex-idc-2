<?php
/**
 * Redirects /digitalcatalog/media/<slug> to the corresponding Vercel PDF.
 */
$slug = preg_replace('/[^a-zA-Z0-9_-]/', '', $_GET['slug'] ?? '');
$vercelBase = rtrim(getenv('FRONTEND_URL') ?: 'https://statex-idc-2.vercel.app', '/');

if ($slug === '') {
    header('Location: ' . $vercelBase, true, 302);
    exit;
}

$categories = ['automation', 'cotton', 'yarn', 'bio-tech'];
$matchedCategory = null;

// Check if local public/pdfs exists, otherwise fallback to known category mapping
foreach ($categories as $cat) {
    $localPdf = __DIR__ . '/../public/pdfs/' . $cat . '/' . $slug . '.pdf';
    if (file_exists($localPdf)) {
        $matchedCategory = $cat;
        break;
    }
}

if (!$matchedCategory) {
    if (str_contains($slug, 'unipack')) {
        $matchedCategory = 'automation';
    } elseif (str_contains($slug, 'dna-rna') || str_contains($slug, 'tissuelyser') || str_contains($slug, 'pipetting')) {
        $matchedCategory = 'bio-tech';
    } elseif (
        str_contains($slug, 'yarn') || str_contains($slug, 'csp') || str_contains($slug, 'tensostate') ||
        str_contains($slug, 'twist') || str_contains($slug, 'wrap') || str_contains($slug, 'hank') ||
        str_contains($slug, 'evenness') || str_contains($slug, 'lea') || str_contains($slug, 'fabric') ||
        str_contains($slug, 'splice') || str_contains($slug, 'lab-data')
    ) {
        $matchedCategory = 'yarn';
    } else {
        $matchedCategory = 'cotton';
    }
}

header('Location: ' . $vercelBase . '/pdfs/' . $matchedCategory . '/' . $slug . '.pdf', true, 302);
exit;
