<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $today = date('Y-m-d');
    $stmt = $conn->prepare("SELECT id, meal_type, food_items, calories, log_date FROM meal_plans WHERE user_id = ? AND log_date = ? ORDER BY id ASC");
    $stmt->bind_param("is", $userId, $today);
    $stmt->execute();
    $res = $stmt->get_result();
    
    $meals = [];
    while ($row = $res->fetch_assoc()) {
        $meals[] = $row;
    }
    
    send_json_response(['success' => true, 'meals' => $meals]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    
    $mealType = $input['mealType'] ?? 'Breakfast';
    $foodItems = $input['foodItems'] ?? '';
    $calories = (int)($input['calories'] ?? 0);
    $logDate = $input['date'] ?? date('Y-m-d');
    
    if (!$foodItems) {
        send_json_response(['success' => false, 'error' => 'Food items are required'], 400);
    }
    
    $stmt = $conn->prepare("INSERT INTO meal_plans (user_id, meal_type, food_items, calories, log_date) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("issis", $userId, $mealType, $foodItems, $calories, $logDate);
    $stmt->execute();
    
    send_json_response(['success' => true, 'id' => $conn->insert_id]);
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
