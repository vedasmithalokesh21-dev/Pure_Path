<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT id, time_str, task_description, is_completed FROM routine_tasks WHERE user_id = ? ORDER BY id ASC");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    
    $tasks = [];
    while ($row = $res->fetch_assoc()) {
        $tasks[] = [
            'id' => (int)$row['id'],
            'time' => $row['time_str'],
            'task' => $row['task_description'],
            'completed' => (bool)$row['is_completed']
        ];
    }
    
    send_json_response(['success' => true, 'tasks' => $tasks]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    $action = $input['action'] ?? 'add';
    
    if ($action === 'acceptDefault') {
        // Clear existing and add defaults
        $stmtDel = $conn->prepare("DELETE FROM routine_tasks WHERE user_id = ?");
        $stmtDel->bind_param("i", $userId);
        $stmtDel->execute();
        
        $defaultTasks = [
            ["7:00 AM", "Wake up and freshen up"],
            ["7:30 AM", "Healthy breakfast"],
            ["8:00 AM", "Outdoor play or exercise"],
            ["12:00 PM", "Lunch"],
            ["1:00 PM", "Quiet time or reading"],
            ["2:00 PM", "Creative activities"],
            ["5:30 PM", "Dinner"],
            ["6:30 PM", "Family time or games"],
            ["8:00 PM", "Bedtime story"],
            ["8:30 PM", "Sleep"]
        ];
        
        $stmtIns = $conn->prepare("INSERT INTO routine_tasks (user_id, time_str, task_description) VALUES (?, ?, ?)");
        foreach ($defaultTasks as $task) {
            $stmtIns->bind_param("iss", $userId, $task[0], $task[1]);
            $stmtIns->execute();
        }
        
        send_json_response(['success' => true, 'message' => 'Default routine loaded']);
    } elseif ($action === 'reset') {
        $stmtDel = $conn->prepare("DELETE FROM routine_tasks WHERE user_id = ?");
        $stmtDel->bind_param("i", $userId);
        $stmtDel->execute();
        send_json_response(['success' => true, 'message' => 'Routine reset']);
    } else {
        $timeStr = $input['time'] ?? '';
        $taskDesc = $input['task'] ?? '';
        
        if (!$timeStr || !$taskDesc) {
            send_json_response(['success' => false, 'error' => 'Time and task description are required'], 400);
        }
        
        $stmtIns = $conn->prepare("INSERT INTO routine_tasks (user_id, time_str, task_description) VALUES (?, ?, ?)");
        $stmtIns->bind_param("iss", $userId, $timeStr, $taskDesc);
        $stmtIns->execute();
        
        send_json_response(['success' => true, 'taskId' => $conn->insert_id]);
    }
}

if ($method === 'DELETE') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_GET;
    $taskId = (int)($input['id'] ?? 0);
    
    if ($taskId > 0) {
        $stmtDel = $conn->prepare("DELETE FROM routine_tasks WHERE id = ? AND user_id = ?");
        $stmtDel->bind_param("ii", $taskId, $userId);
        $stmtDel->execute();
        send_json_response(['success' => true]);
    } else {
        send_json_response(['success' => false, 'error' => 'Invalid task ID'], 400);
    }
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
