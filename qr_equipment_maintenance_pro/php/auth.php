<?php
session_start();
require_once 'config.php';

$action = $_GET['action'] ?? '';

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = read_json_body();
    $username = trim($body['username'] ?? '');
    $password = $body['password'] ?? '';

    if ($username === '' || $password === '') {
        json_response(['ok' => false, 'error' => 'Vui lòng nhập tài khoản và mật khẩu.'], 400);
    }

    $stmt = $conn->prepare('SELECT id, username, password_hash, full_name, role FROM users WHERE username = ? AND is_active = 1 LIMIT 1');
    $stmt->bind_param('s', $username);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        json_response(['ok' => false, 'error' => 'Sai tài khoản hoặc mật khẩu.'], 401);
    }

    $_SESSION['user'] = [
        'id' => $user['id'],
        'username' => $user['username'],
        'full_name' => $user['full_name'],
        'role' => $user['role']
    ];
    json_response(['ok' => true, 'user' => $_SESSION['user']]);
}

if ($action === 'logout') {
    session_destroy();
    json_response(['ok' => true, 'message' => 'Đã đăng xuất']);
}

if ($action === 'me') {
    json_response(['ok' => true, 'user' => $_SESSION['user'] ?? null]);
}

json_response(['ok' => false, 'error' => 'Hành động không hợp lệ'], 400);
?>
