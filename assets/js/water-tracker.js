let totalWater = parseInt(localStorage.getItem('dailyWater')) || 0;
let streak = parseInt(localStorage.getItem('waterStreak')) || 0;
const glassVolume = 250;
const goal = 2000;

function updateUI() {
    const statusDiv = document.getElementById('status');
    const progressBar = document.getElementById('progress-bar');
    const glassContainer = document.getElementById('glassContainer');
    const percentageDiv = document.getElementById('percentage');
    const glassCountDiv = document.getElementById('glassCount');
    const streakDiv = document.getElementById('streak');
    
    statusDiv.textContent = `You've had ${totalWater}ml of water today`;
    
    const percentage = Math.min((totalWater / goal) * 100, 100);
    progressBar.style.width = percentage + '%';
    progressBar.textContent = `${Math.round(percentage)}%`;
    
    if (percentageDiv) percentageDiv.textContent = `${Math.round(percentage)}%`;
    if (glassCountDiv) glassCountDiv.textContent = Math.floor(totalWater / glassVolume);
    if (streakDiv) streakDiv.textContent = `${streak} days`;
    
    // Update glass icons
    glassContainer.innerHTML = '';
    const numGlasses = Math.floor(totalWater / glassVolume);
    
    if (numGlasses === 0) {
        const placeholder = document.createElement('p');
        placeholder.style.cssText = 'color: #718096; font-style: italic; margin: 0;';
        placeholder.textContent = 'Add your first glass to start tracking!';
        glassContainer.appendChild(placeholder);
    } else {
        for (let i = 0; i < numGlasses; i++) {
            const glass = document.createElement('div');
            glass.style.cssText = `
                font-size: 2.5rem;
                color: #3182ce;
                animation: fadeIn 0.3s ease-in;
                cursor: pointer;
                transition: transform 0.2s ease;
            `;
            glass.textContent = '🥛';
            glass.onmouseover = () => glass.style.transform = 'scale(1.1)';
            glass.onmouseout = () => glass.style.transform = 'scale(1)';
            glassContainer.appendChild(glass);
        }
    }
    
    // Save to localStorage
    localStorage.setItem('dailyWater', totalWater);
    localStorage.setItem('waterStreak', streak);
    
    // Check for goal achievement
    if (percentage >= 100 && totalWater >= goal) {
        const goalReached = localStorage.getItem('goalReachedToday');
        if (!goalReached) {
            showNotification('🎉 Amazing! You reached your daily hydration goal!', 'success');
            localStorage.setItem('goalReachedToday', 'true');
            updateStreak();
        }
    }
}

function addGlass() {
    totalWater += glassVolume;
    updateUI();
    showNotification(`Added ${glassVolume}ml! Keep it up! 💧`, 'success');
}

function addCustom() {
    const amount = prompt('Enter water amount in ml:', '500');
    if (amount && !isNaN(amount) && amount > 0) {
        totalWater += parseInt(amount);
        updateUI();
        showNotification(`Added ${amount}ml of water! 💧`, 'success');
    }
}

function removeGlass() {
    if (totalWater >= glassVolume) {
        totalWater -= glassVolume;
        updateUI();
        showNotification(`Removed ${glassVolume}ml`, 'success');
    } else if (totalWater > 0) {
        totalWater = 0;
        updateUI();
        showNotification('Water intake reset to 0ml', 'success');
    }
}

function resetTracker() {
    if (confirm('Are you sure you want to reset your water intake for today?')) {
        totalWater = 0;
        localStorage.removeItem('goalReachedToday');
        updateUI();
        showNotification('Water tracker reset for today 🔄', 'success');
    }
}

function updateStreak() {
    const lastGoalDate = localStorage.getItem('lastGoalDate');
    const today = new Date().toDateString();
    
    if (lastGoalDate !== today) {
        streak += 1;
        localStorage.setItem('lastGoalDate', today);
        localStorage.setItem('waterStreak', streak);
    }
}

function checkNewDay() {
    const lastDate = localStorage.getItem('lastWaterDate');
    const today = new Date().toDateString();
    
    if (lastDate !== today) {
        // New day - reset water count but keep streak if goal was reached yesterday
        const goalReachedYesterday = localStorage.getItem('goalReachedToday');
        if (!goalReachedYesterday && streak > 0) {
            streak = 0; // Break streak if goal wasn't reached
        }
        
        totalWater = 0;
        localStorage.setItem('lastWaterDate', today);
        localStorage.removeItem('goalReachedToday');
        updateUI();
        showNotification('New day started! Stay hydrated! 🌅', 'success');
    }
}

// Initialize UI on page load
document.addEventListener('DOMContentLoaded', function() {
    checkNewDay();
    updateUI();
    
    // Set up daily reset at midnight
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    setTimeout(() => {
        checkNewDay();
        // Set up recurring daily check
        setInterval(checkNewDay, 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
});