<?php
require_once __DIR__ . '/../connect.php';

$userId = require_authenticated_user($conn);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $stmt = $conn->prepare("SELECT id, sender, message, created_at FROM ai_chat_history WHERE user_id = ? ORDER BY id ASC LIMIT 50");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    
    $history = [];
    while ($row = $res->fetch_assoc()) {
        $history[] = [
            'id' => (int)$row['id'],
            'sender' => $row['sender'],
            'message' => $row['message'],
            'timestamp' => strtotime($row['created_at']) * 1000
        ];
    }
    
    send_json_response(['success' => true, 'history' => $history]);
}

if ($method === 'POST') {
    $raw = file_get_contents('php://input');
    $input = json_decode($raw, true) ?? $_POST;
    $message = trim($input['message'] ?? '');
    
    if (!$message) {
        send_json_response(['success' => false, 'error' => 'Message is required'], 400);
    }
    
    // Save user message
    $senderUser = 'user';
    $stmtUser = $conn->prepare("INSERT INTO ai_chat_history (user_id, sender, message) VALUES (?, ?, ?)");
    $stmtUser->bind_param("iss", $userId, $senderUser, $message);
    $stmtUser->execute();
    
    // Generate intelligent AI response
    $aiResponseText = generate_health_response($message);
    
    // Save AI response
    $senderAi = 'ai';
    $stmtAi = $conn->prepare("INSERT INTO ai_chat_history (user_id, sender, message) VALUES (?, ?, ?)");
    $stmtAi->bind_param("iss", $userId, $senderAi, $aiResponseText);
    $stmtAi->execute();
    
    send_json_response([
        'success' => true,
        'userMessage' => $message,
        'aiResponse' => $aiResponseText
    ]);
}

function generate_health_response($msg) {
    $lower = strtolower($msg);
    
    if (strpos($lower, 'water') !== false || strpos($lower, 'hydrat') !== false) {
        return "For optimal health, aim to drink 8-10 glasses (64-80 oz / 2000-2500 ml) of water daily. Increase intake during exercise or hot weather.";
    }
    if (strpos($lower, 'exercise') !== false || strpos($lower, 'workout') !== false || strpos($lower, 'fitness') !== false) {
        return "Start with 150 minutes of moderate exercise weekly. Begin with 10-15 minute walks, gradually increasing duration and strength training 2x/week.";
    }
    if (strpos($lower, 'sleep') !== false || strpos($lower, 'rest') !== false || strpos($lower, 'tired') !== false) {
        return "Aim for 7-9 hours of quality sleep nightly. Maintain consistent bedtime routines, avoid screens 1 hour before bed, and keep your room cool.";
    }
    if (strpos($lower, 'stress') !== false || strpos($lower, 'anxiety') !== false || strpos($lower, 'relax') !== false) {
        return "Try 4-7-8 deep breathing exercises, regular physical activity, and mindfulness meditation. Contact our Emergency/Relief tab anytime for instant guided exercises.";
    }
    if (strpos($lower, 'food') !== false || strpos($lower, 'eat') !== false || strpos($lower, 'nutrition') !== false || strpos($lower, 'diet') !== false) {
        return "Focus on whole foods: fresh fruits, vegetables, lean proteins, and fiber-rich grains. Limit processed foods and added sugars.";
    }
    if (strpos($lower, 'hello') !== false || strpos($lower, 'hi') !== false || strpos($lower, 'hey') !== false) {
        return "Hello! I'm your Pure Path AI Health Assistant. How can I help you with your health and wellness goals today?";
    }
    return "Thank you for asking! Maintaining a balanced diet, staying hydrated, getting 7-9 hours of rest, and tracking your daily routine are key steps on your Pure Path journey. Is there a specific area you'd like to focus on?";
}

send_json_response(['success' => false, 'error' => 'Method not allowed'], 405);
?>
