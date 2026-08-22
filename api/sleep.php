<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT id, bedtime, wake_time, quality_score, notes, created_at FROM sleep_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 30");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    
    $logs = [];
    while ($row = $res->fetch_assoc()) {
        $logs[] = $row;
    }
    
    send_json_response(['success' => true, 'sleepLogs' => $logs]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    
    $bedtime = $input['bedtime'] ?? null;
    $wakeTime = $input['wakeTime'] ?? null;
    $qualityScore = isset($input['qualityScore']) ? (int)$input['qualityScore'] : 5;
    $notes = $input['notes'] ?? '';
    
    if (!$bedtime || !$wakeTime) {
        send_json_response(['success' => false, 'error' => 'Bedtime and Wake time are required.'], 400);
    }
    
    $stmt = $conn->prepare("INSERT INTO sleep_logs (user_id, bedtime, wake_time, quality_score, notes) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("issis", $userId, $bedtime, $wakeTime, $qualityScore, $notes);
    
    if ($stmt->execute()) {
        send_json_response(['success' => true, 'message' => 'Sleep log saved successfully', 'id' => $conn->insert_id]);
    } else {
        send_json_response(['success' => false, 'error' => $conn->error], 500);
    }
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
