<?php
$page_title = "Dashboard - Pure Path";
include 'includes/header.php';
include 'connect.php';

// Check if user is logged in
if (!isset($_SESSION['email'])) {
    header('Location: login.php');
    exit();
}

$email = $_SESSION['email'];
$query = mysqli_query($conn, "SELECT * FROM users WHERE email='$email'");
$user = mysqli_fetch_array($query);
?>

<main class="container">
    <section class="hero">
        <h1>Welcome back, <?php echo $user['firstName']; ?>!</h1>
        <p>Track your wellness journey and achieve your health goals</p>
    </section>

    <section class="services-grid">
        <div class="service-card">
            <i class="fas fa-robot fa-3x" style="color: #667eea; margin-bottom: 1rem;"></i>
            <h3>AI Health Assistant</h3>
            <p>Get personalized health advice and answers to your wellness questions</p>
            <a href="pages/ai-assistant.php" class="btn">Try Now</a>
        </div>

        <div class="service-card">
            <i class="fas fa-calendar-alt fa-3x" style="color: #48bb78; margin-bottom: 1rem;"></i>
            <h3>Daily Routine</h3>
            <p>Build and track your daily wellness routine with smart reminders</p>
            <a href="pages/routine.php" class="btn">Manage Routine</a>
        </div>

        <div class="service-card">
            <i class="fas fa-bed fa-3x" style="color: #9f7aea; margin-bottom: 1rem;"></i>
            <h3>Sleep Tracker</h3>
            <p>Monitor your sleep patterns and improve your rest quality</p>
            <a href="pages/sleep.php" class="btn">Track Sleep</a>
        </div>

        <div class="service-card">
            <i class="fas fa-utensils fa-3x" style="color: #ed8936; margin-bottom: 1rem;"></i>
            <h3>Meal Planner</h3>
            <p>Create personalized meal plans for optimal nutrition</p>
            <a href="pages/meal.php" class="btn">Plan Meals</a>
        </div>

        <div class="service-card">
            <i class="fas fa-heart fa-3x" style="color: #e53e3e; margin-bottom: 1rem;"></i>
            <h3>Stress Relief</h3>
            <p>Access mindfulness exercises and stress management tools</p>
            <a href="pages/stress.php" class="btn">Relax Now</a>
        </div>

        <div class="service-card">
            <i class="fas fa-tint fa-3x" style="color: #3182ce; margin-bottom: 1rem;"></i>
            <h3>Water Tracker</h3>
            <p>Stay hydrated with our smart water intake monitoring</p>
            <a href="pages/water.php" class="btn">Track Water</a>
        </div>
    </section>

    <section style="background: rgba(255,255,255,0.9); border-radius: 15px; padding: 2rem; margin: 2rem 0;">
        <h2 style="text-align: center; color: #4a5568; margin-bottom: 2rem;">Quick Stats</h2>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
            <div style="text-align: center; padding: 1rem;">
                <i class="fas fa-fire fa-2x" style="color: #ed8936;"></i>
                <h3>Today's Goals</h3>
                <p>3 of 5 completed</p>
            </div>
            <div style="text-align: center; padding: 1rem;">
                <i class="fas fa-trophy fa-2x" style="color: #d69e2e;"></i>
                <h3>Streak</h3>
                <p>7 days strong!</p>
            </div>
            <div style="text-align: center; padding: 1rem;">
                <i class="fas fa-chart-line fa-2x" style="color: #48bb78;"></i>
                <h3>Progress</h3>
                <p>85% this week</p>
            </div>
        </div>
    </section>
</main>

<?php include 'includes/footer.php'; ?>