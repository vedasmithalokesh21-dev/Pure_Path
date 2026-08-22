<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

$host = "localhost";
$user = "root";
$pass = "";
$db   = "login";

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    if (strpos($_SERVER['REQUEST_URI'] ?? '', '/api/') !== false) {
        header('Content-Type: application/json');
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'Database connection failed: ' . $conn->connect_error]);
        exit();
    } else {
        die("Failed to connect DB: " . $conn->connect_error);
    }
}

/**
 * Helper to get active logged in user ID from database using session email.
 */
function get_current_user_id($conn) {
    if (!isset($_SESSION['email'])) {
        return null;
    }
    $email = $_SESSION['email'];
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    if (!$stmt) return null;
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    if ($row = $result->fetch_assoc()) {
        return (int)$row['id'];
    }
    return null;
}

/**
 * Helper to require authentication for API endpoints.
 */
function require_authenticated_user($conn) {
    $userId = get_current_user_id($conn);
    if (!$userId) {
        header('Content-Type: application/json');
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Unauthorized. Please log in.']);
        exit();
    }
    return $userId;
}

/**
 * Send JSON response and exit
 */
function send_json_response($data, $statusCode = 200) {
    header('Content-Type: application/json');
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}
?>