document.addEventListener('DOMContentLoaded', function() {
    loadDashboardStats();
});

async function loadDashboardStats() {
    try {
        const res = await fetch('/api/dashboard/stats');
        const data = await res.json();
        
        if (!data.success) {
            window.location.href = 'login.html';
            return;
        }

        const user = data.user;
        const stats = data.stats;

        // Welcome Header
        const welcomeElem = document.getElementById('welcomeUser');
        if (welcomeElem) {
            welcomeElem.textContent = `Welcome back, ${user.firstName}!`;
        }

        // 1. Water Stat Card
        const waterVal = document.getElementById('dashWaterVal');
        const waterProg = document.getElementById('dashWaterProg');
        if (waterVal) waterVal.textContent = `${stats.water.amount_ml} / ${stats.water.goal_ml} ml`;
        if (waterProg) {
            const pct = Math.min(100, Math.round((stats.water.amount_ml / stats.water.goal_ml) * 100));
            waterProg.style.width = `${pct}%`;
        }

        // 2. Sleep Stat Card
        const sleepVal = document.getElementById('dashSleepVal');
        if (sleepVal) {
            if (stats.latestSleep) {
                const hrs = Math.floor(stats.latestSleep.duration_minutes / 60);
                const mins = stats.latestSleep.duration_minutes % 60;
                sleepVal.textContent = `${hrs}h ${mins}m (Quality: ${stats.latestSleep.quality_score}/10)`;
            } else {
                sleepVal.textContent = 'No sleep logged yet';
            }
        }

        // 3. Routine Stat Card
        const routineVal = document.getElementById('dashRoutineVal');
        const routineProg = document.getElementById('dashRoutineProg');
        if (routineVal) {
            routineVal.textContent = `${stats.routine.completed} of ${stats.routine.total} completed (${stats.routine.percentage}%)`;
        }
        if (routineProg) {
            routineProg.style.width = `${stats.routine.percentage}%`;
        }

        // 4. Meal Stat Card
        const mealVal = document.getElementById('dashMealVal');
        if (mealVal) {
            mealVal.textContent = `${stats.meals.totalCalories} kcal (${stats.meals.mealCount} meals logged)`;
        }

        // 5. Stress Stat Card
        const stressVal = document.getElementById('dashStressVal');
        if (stressVal) {
            stressVal.textContent = `Level ${stats.stress.stress_level}/10 • ${stats.stress.mood}`;
        }

        // 6. Emergency Contacts
        const emerVal = document.getElementById('dashEmergencyVal');
        if (emerVal) {
            emerVal.textContent = `${stats.emergencyContactsCount} contact(s) configured`;
        }

    } catch (err) {
        console.error('Failed to load dashboard metrics:', err);
    }
}
