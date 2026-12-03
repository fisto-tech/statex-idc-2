<?php
/**
 * Authentication Endpoint
 * POST: Authenticates admin credentials and initiates session
 * GET: Returns current session authentication status & CSRF token
 */
require_once __DIR__ . '/../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $isLoggedIn = !empty($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
    jsonResponse([
        'success' => true,
        'logged_in' => $isLoggedIn,
        'username' => $isLoggedIn ? ($_SESSION['admin_user'] ?? 'admin') : null,
        'csrf_token' => getCsrfToken()
    ]);
}

if ($method === 'POST') {
    // Read input (support JSON or form POST)
    $input = json_decode(file_get_contents('php://input'), true);
    $username = trim($input['username'] ?? $_POST['username'] ?? '');
    $password = trim($input['password'] ?? $_POST['password'] ?? '');

    if (empty($username) || empty($password)) {
        jsonResponse(['success' => false, 'message' => 'Please provide both username and password.'], 400);
    }

    try {
        $pdo = getDB();
        $stmt = $pdo->prepare("SELECT id, username, password FROM admin_users WHERE username = ? LIMIT 1");
        $stmt->execute([$username]);
        $user = $stmt->fetch();

        if ($user && password_verify($password, $user['password'])) {
            // Regenerate session ID to prevent session fixation
            session_regenerate_id(true);
            $_SESSION['admin_logged_in'] = true;
            $_SESSION['admin_user'] = $user['username'];
            $_SESSION['admin_id'] = $user['id'];

            jsonResponse([
                'success' => true,
                'message' => 'Login successful',
                'redirect' => 'admin.php',
                'csrf_token' => getCsrfToken(),
                'user' => [
                    'id' => $user['id'],
                    'username' => $user['username']
                ]
            ]);
        } else {
            jsonResponse(['success' => false, 'message' => 'Invalid username or password.'], 401);
        }
    } catch (PDOException $e) {
        error_log('Auth error: ' . $e->getMessage());
        jsonResponse(['success' => false, 'message' => 'Database error occurred. Please try again.'], 500);
    }
}

jsonResponse(['success' => false, 'message' => 'Method not allowed.'], 405);

