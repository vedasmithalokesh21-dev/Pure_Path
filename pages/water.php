<?php
$page_title = "Water Tracker - Pure Path";
$additional_js = ['assets/js/water-tracker.js'];
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-tint"></i> Water Tracker</h1>
        <p>Stay hydrated and track your daily water intake</p>
    </section>

    <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem; margin: 2rem auto; max-width: 600px;">
        <div style="text-align: center; margin-bottom: 2rem;">
            <h2 id="status">You've had 0ml of water today. Goal: 2000ml</h2>
            
            <div class="progress-container" style="margin: 2rem 0;">
                <div class="progress-bar" id="progress-bar" style="width: 0%;"></div>
            </div>
            
            <div style="display: flex; justify-content: center; gap: 1rem; margin: 2rem 0;">
                <button onclick="addGlass()" class="btn">
                    <i class="fas fa-plus"></i> Add Glass (250ml)
                </button>
                <button onclick="removeGlass()" class="btn btn-secondary">
                    <i class="fas fa-minus"></i> Remove Glass
                </button>
                <button onclick="resetTracker()" class="btn" style="background: #e53e3e;">
                    <i class="fas fa-redo"></i> Reset
                </button>
            </div>
            
            <div id="glassContainer" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 0.5rem; margin-top: 2rem;">
                <!-- Glasses will be added here dynamically -->
            </div>
        </div>
        
        <div style="background: rgba(102, 126, 234, 0.1); padding: 1.5rem; border-radius: 10px; margin-top: 2rem;">
            <h3><i class="fas fa-lightbulb"></i> Hydration Tips</h3>
            <ul style="margin-top: 1rem; padding-left: 1.5rem;">
                <li>Drink a glass of water when you wake up</li>
                <li>Keep a water bottle with you throughout the day</li>
                <li>Set reminders to drink water regularly</li>
                <li>Eat water-rich foods like fruits and vegetables</li>
                <li>Drink water before, during, and after exercise</li>
            </ul>
        </div>
    </div>
</main>

<?php include '../includes/footer.php'; ?>