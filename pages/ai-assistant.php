<?php
$page_title = "AI Health Assistant - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-robot"></i> AI Health Assistant</h1>
        <p>Get personalized health advice and wellness guidance</p>
    </section>

    <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem; margin: 2rem auto; max-width: 800px;">
        <div id="chatContainer" style="height: 400px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 10px; padding: 1rem; margin-bottom: 1rem; background: #f8fbff;">
            <div class="ai-message">
                <strong>AI Assistant:</strong> Hello! I'm your health assistant. I can help you with wellness questions, provide health tips, and guide you through healthy lifestyle choices. What would you like to know?
            </div>
        </div>
        
        <div style="display: flex; gap: 1rem;">
            <input type="text" id="userInput" placeholder="Ask me about health, nutrition, exercise, or wellness..." style="flex: 1; padding: 1rem; border: 2px solid #e2e8f0; border-radius: 8px;" onkeypress="handleKeyPress(event)">
            <button onclick="sendMessage()" class="btn">
                <i class="fas fa-paper-plane"></i> Send
            </button>
            <button onclick="startVoiceInput()" class="btn btn-secondary" id="voiceBtn">
                <i class="fas fa-microphone"></i> Voice
            </button>
        </div>
        
        <div style="margin-top: 1rem;">
            <h4>Quick Questions:</h4>
            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.5rem;">
                <button onclick="askQuestion('How much water should I drink daily?')" class="btn btn-secondary" style="font-size: 0.8rem;">Water intake</button>
                <button onclick="askQuestion('What are good exercises for beginners?')" class="btn btn-secondary" style="font-size: 0.8rem;">Exercise tips</button>
                <button onclick="askQuestion('How can I improve my sleep quality?')" class="btn btn-secondary" style="font-size: 0.8rem;">Sleep better</button>
                <button onclick="askQuestion('What foods reduce stress?')" class="btn btn-secondary" style="font-size: 0.8rem;">Stress foods</button>
            </div>
        </div>
    </div>

    <div style="background: rgba(255,255,255,0.9); border-radius: 15px; padding: 2rem; margin: 2rem 0;">
        <h3><i class="fas fa-info-circle"></i> What I Can Help With</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
            <div>
                <h4><i class="fas fa-utensils" style="color: #ed8936;"></i> Nutrition Advice</h4>
                <p>Meal planning, healthy recipes, dietary guidelines</p>
            </div>
            <div>
                <h4><i class="fas fa-dumbbell" style="color: #48bb78;"></i> Exercise Guidance</h4>
                <p>Workout routines, fitness tips, activity recommendations</p>
            </div>
            <div>
                <h4><i class="fas fa-bed" style="color: #9f7aea;"></i> Sleep Optimization</h4>
                <p>Sleep hygiene, bedtime routines, rest quality improvement</p>
            </div>
            <div>
                <h4><i class="fas fa-heart" style="color: #e53e3e;"></i> Stress Management</h4>
                <p>Relaxation techniques, mindfulness, anxiety relief</p>
            </div>
        </div>
    </div>
</main>

<style>
    .ai-message {
        background: rgba(102, 126, 234, 0.1);
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 1rem;
        border-left: 4px solid #667eea;
    }
    
    .user-message {
        background: rgba(72, 187, 120, 0.1);
        padding: 1rem;
        border-radius: 10px;
        margin-bottom: 1rem;
        border-left: 4px solid #48bb78;
        text-align: right;
    }
    
    .typing {
        opacity: 0.7;
        font-style: italic;
    }
</style>

<script src="../assets/js/ai-assistant.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
