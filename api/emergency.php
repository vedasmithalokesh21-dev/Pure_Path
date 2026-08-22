<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT id, contact_name AS name, phone_number AS phone, relationship AS relation FROM emergency_contacts WHERE user_id = ? ORDER BY id DESC");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    
    $contacts = [];
    while ($row = $res->fetch_assoc()) {
        $contacts[] = $row;
    }
    
    send_json_response(['success' => true, 'contacts' => $contacts]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    $action = $input['action'] ?? 'add';
    
    if ($action === 'triggerSOS') {
        $count = (int)($input['contactsNotified'] ?? 0);
        $stmtLog = $conn->prepare("INSERT INTO emergency_logs (user_id, contacts_notified) VALUES (?, ?)");
        $stmtLog->bind_param("ii", $userId, $count);
        $stmtLog->execute();
        send_json_response(['success' => true, 'message' => 'Emergency alert logged successfully']);
    } else {
        $name = $input['name'] ?? '';
        $phone = $input['phone'] ?? '';
        $relation = $input['relation'] ?? 'Family';
        
        if (!$name || !$phone) {
            send_json_response(['success' => false, 'error' => 'Contact name and phone are required'], 400);
        }
        
        $stmt = $conn->prepare("INSERT INTO emergency_contacts (user_id, contact_name, phone_number, relationship) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("isss", $userId, $name, $phone, $relation);
        $stmt->execute();
        
        send_json_response([
            'success' => true, 
            'contact' => [
                'id' => $conn->insert_id,
                'name' => $name,
                'phone' => $phone,
                'relation' => $relation
            ]
        ]);
    }
}

if ($method === 'DELETE') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_GET;
    $id = (int)($input['id'] ?? 0);
    
    if ($id > 0) {
        $stmt = $conn->prepare("DELETE FROM emergency_contacts WHERE id = ? AND user_id = ?");
        $stmt->bind_param("ii", $id, $userId);
        $stmt->execute();
        send_json_response(['success' => true]);
    } else {
        send_json_response(['success' => false, 'error' => 'Invalid contact ID'], 400);
    }
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
