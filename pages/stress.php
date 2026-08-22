<?php
$page_title = "Stress & Anxiety Relief - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-heart"></i> Stress & Anxiety Relief</h1>
        <p>Mindfulness exercises, breathing guides, and emergency support</p>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin: 2rem 0;">
        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-spa"></i> Mindfulness & Calm</h3>
            <p style="margin-top: 1rem; color: #4a5568;">Take a moment to ground yourself. Choose from our guided tools below:</p>

            <div style="display: flex; flex-direction: column; gap: 1rem; margin-top: 1.5rem;">
                <button onclick="startBreathingExercise()" class="btn">
                    <i class="fas fa-wind"></i> Guided Breathing Exercise
                </button>
                <button onclick="showGrounding()" class="btn btn-secondary">
                    <i class="fas fa-shoe-prints"></i> 5-4-3-2-1 Grounding Technique
                </button>
                <button onclick="showAffirmations()" class="btn btn-secondary">
                    <i class="fas fa-smile"></i> Daily Positive Affirmation
                </button>
                <button onclick="playCalming()" class="btn btn-secondary">
                    <i class="fas fa-music"></i> Calming Audio Tones
                </button>
            </div>
        </div>

        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem; text-align: center;">
            <h3><i class="fas fa-ambulance" style="color: #e53e3e;"></i> Emergency Crisis Support</h3>
            <p style="margin: 1rem 0; color: #4a5568;">If you or someone you know is experiencing acute distress, access immediate support tools.</p>
            
            <a href="emergency.php" class="btn" style="background: #e53e3e; display: inline-block; text-decoration: none; padding: 1rem 2rem; font-size: 1.1rem; width: 100%;">
                <i class="fas fa-exclamation-triangle"></i> Open Emergency SOS Hub
            </a>
        </div>
    </div>
</main>

<script src="../assets/js/emergency.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
