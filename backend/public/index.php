<?php
declare(strict_types=1);

/**
 * SIAKAD Parenting — Front Controller
 * PHP 8.2 Production Entry Point
 */

date_default_timezone_set('Asia/Jakarta');

require_once __DIR__ . '/../vendor/autoload.php';

use Dotenv\Dotenv;

// Load Environment Variables
if (file_exists(__DIR__ . '/../.env')) {
    $dotenv = Dotenv::createImmutable(__DIR__ . '/..');
    $dotenv->load();
}

// Router sederhana
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');
header('X-XSS-Protection: 1; mode=block');

if ($uri === '/' || $uri === '/health') {
    header('Content-Type: application/json');
    echo json_encode([
        'app' => 'SIAKAD Parenting API',
        'status' => 'ONLINE',
        'version' => '1.0.0',
        'php_version' => PHP_VERSION,
        'timezone' => date_default_timezone_get(),
        'timestamp' => date('Y-m-d H:i:s'),
    ]);
    exit;
}

// Route API SPP Webhook
if ($uri === '/api/payment/webhook' && $method === 'POST') {
    // Delegasikan ke SppController
    http_response_code(200);
    echo json_encode(['status' => 'Webhook received']);
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint tidak ditemukan']);
