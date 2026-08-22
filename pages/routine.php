<?php
$page_title = "Daily Routine - Pure Path";
include '../includes/header.php';

if (!isset($_SESSION['email'])) {
    header('Location: ../login.php');
    exit();
}
?>

<main class="container">
    <section class="hero">
        <h1><i class="fas fa-calendar-alt"></i> Daily Routine Tracker</h1>
        <p>Build and customize your personal wellness schedule</p>
    </section>

    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin: 2rem 0;">
        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-plus-circle"></i> Add Activity</h3>
            <form id="custom-routine-form" style="margin-top: 1rem;">
                <div class="form-group">
                    <label for="time">Time</label>
                    <input type="time" id="time" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <div class="form-group" style="margin-top: 1rem;">
                    <label for="task">Activity Description</label>
                    <input type="text" id="task" placeholder="e.g. Morning Walk, Drink Water, Meditation" required style="width: 100%; padding: 0.75rem; border: 1px solid #cbd5e0; border-radius: 8px;">
                </div>
                <button type="submit" class="btn" style="width: 100%; margin-top: 1rem;">
                    <i class="fas fa-plus"></i> Add Activity
                </button>
            </form>

            <div style="margin-top: 2rem; padding-top: 1rem; border-top: 1px solid #e2e8f0;">
                <button onclick="acceptRoutine()" class="btn btn-secondary" style="width: 100%; margin-bottom: 0.5rem;">
                    <i class="fas fa-magic"></i> Load Default Schedule
                </button>
                <button onclick="resetRoutine()" class="btn" style="background: #e53e3e; width: 100%;">
                    <i class="fas fa-trash-alt"></i> Clear Routine
                </button>
            </div>
        </div>

        <div style="background: rgba(255,255,255,0.95); border-radius: 15px; padding: 2rem;">
            <h3><i class="fas fa-list-check"></i> Your Daily Schedule</h3>
            <div id="custom-routine-list" style="margin-top: 1rem;">
                <!-- Dynamically loaded -->
            </div>
        </div>
    </div>
</main>

<script src="../assets/js/routine.js"></script>
<script src="../assets/js/main.js"></script>
<?php include '../includes/footer.php'; ?>
