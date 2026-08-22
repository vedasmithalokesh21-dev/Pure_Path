<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$today = date('Y-m-d');
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT amount_ml, goal_ml FROM water_logs WHERE user_id = ? AND log_date = ?");
    $stmt->bind_param("is", $userId, $today);
    $stmt->execute();
    $res = $stmt->get_result();
    
    if ($row = $res->fetch_assoc()) {
        send_json_response(['success' => true, 'totalWater' => (int)$row['amount_ml'], 'goal' => (int)$row['goal_ml']]);
    } else {
        // Create initial row for today
        $stmtInsert = $conn->prepare("INSERT INTO water_logs (user_id, amount_ml, goal_ml, log_date) VALUES (?, 0, 2000, ?)");
        $stmtInsert->bind_param("is", $userId, $today);
        $stmtInsert->execute();
        send_json_response(['success' => true, 'totalWater' => 0, 'goal' => 2000]);
    }
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    
    $action = $input['action'] ?? 'add';
    $amount = isset($input['amount']) ? (int)$input['amount'] : 250;
    
    $stmt = $conn->prepare("SELECT amount_ml, goal_ml FROM water_logs WHERE user_id = ? AND log_date = ?");
    $stmt->bind_param("is", $userId, $today);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res->fetch_assoc();
    
    $currentAmount = $row ? (int)$row['amount_ml'] : 0;
    $currentGoal = $row ? (int)$row['goal_ml'] : 2000;
    
    if ($action === 'add') {
        $newAmount = $currentAmount + $amount;
    } elseif ($action === 'remove') {
        $newAmount = max(0, $currentAmount - $amount);
    } elseif ($action === 'reset') {
        $newAmount = 0;
    } elseif ($action === 'setGoal') {
        $newGoal = isset($input['goal']) ? (int)$input['goal'] : 2000;
        $stmtSet = $conn->prepare("INSERT INTO water_logs (user_id, amount_ml, goal_ml, log_date) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE goal_ml = ?");
        $stmtSet->bind_param("iiisi", $userId, $currentAmount, $newGoal, $today, $newGoal);
        $stmtSet->execute();
        send_json_response(['success' => true, 'totalWater' => $currentAmount, 'goal' => $newGoal]);
    } else {
        $newAmount = $currentAmount;
    }
    
    $stmtSave = $conn->prepare("INSERT INTO water_logs (user_id, amount_ml, goal_ml, log_date) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE amount_ml = ?");
    $stmtSave->bind_param("iiisi", $userId, $newAmount, $currentGoal, $today, $newAmount);
    $stmtSave->execute();
    
    send_json_response(['success' => true, 'totalWater' => $newAmount, 'goal' => $currentGoal]);
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
