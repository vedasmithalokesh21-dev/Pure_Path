<?php
$page_title = "Meal Planner - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-utensils"></i> Healthy Meal Planner & Calorie Tracker</h1>
        <p>Log food intake and explore nutritious recipes</p>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin: 2rem 0;">
        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-plus"></i> Log Today's Food</h3>
            <div style="margin-top: 1rem;">
                <div class="form-group">
                    <label for="foodItem">Food Item</label>
                    <input type="text" id="foodItem" placeholder="e.g. Grilled Chicken Salad" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="calories">Calories (kcal)</label>
                    <input type="number" id="calories" placeholder="e.g. 450" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <button onclick="logFood()" class="btn" style="width: 100%; margin-top: 1rem;">
                    <i class="fas fa-plus"></i> Add to Meal Log
                </button>
            </div>

            <div style="margin-top: 2rem;">
                <h4>Daily Calorie Progress</h4>
                <p><span id="totalCalories">0</span> / 2000 kcal</p>
                <div class="progress-container" style="margin-top: 0.5rem;">
                    <div class="progress-bar" id="calorieProgress" style="width: 0%; background: #ed8936;"></div>
                </div>
            </div>
        </div>

        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-clipboard-list"></i> Today's Food Log</h3>
            <div id="logDisplay" style="margin-top: 1rem;">
                <!-- Food log dynamically loaded -->
            </div>
        </div>
    </div>

    <section style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem; margin: 2rem 0;">
        <h3><i class="fas fa-book-open"></i> Healthy Recommended Recipes</h3>
        <div id="recipeGrid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-top: 1.5rem;">
            <!-- Recipes dynamically loaded -->
        </div>
    </section>
</main>

<script src="../assets/js/meal.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
