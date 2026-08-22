let totalWater = 0;
let goal = 2000;
const glassVolume = 250;

async function fetchWaterData() {
    try {
        const res = await fetch('/api/water');
        const data = await res.json();
        if (data.success) {
            totalWater = data.totalWater || 0;
            goal = data.goal || 2000;
            updateUI();
        }
    } catch (err) {
        console.warn('Water API fetch warning:', err);
    }
}

async function sendWaterAction(action, amount = 250) {
    try {
        const res = await fetch('/api/water', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, amount, goal })
        });
        const data = await res.json();
        if (data.success) {
            totalWater = data.totalWater || 0;
            goal = data.goal || 2000;
            updateUI();
        }
    } catch (err) {
        console.error('Failed to sync water action:', err);
    }
}

function updateUI() {
    const statusDiv = document.getElementById('status');
    const progressBar = document.getElementById('progress-bar');
    const glassContainer = document.getElementById('glassContainer');
    const percentageDiv = document.getElementById('percentage');
    const glassCountDiv = document.getElementById('glassCount');
    
    if (statusDiv) statusDiv.textContent = `You've had ${totalWater}ml of water today`;
    
    const percentage = Math.min((totalWater / goal) * 100, 100);
    if (progressBar) {
        progressBar.style.width = percentage + '%';
        progressBar.textContent = `${Math.round(percentage)}%`;
    }
    
    if (percentageDiv) percentageDiv.textContent = `${Math.round(percentage)}%`;
    if (glassCountDiv) glassCountDiv.textContent = Math.floor(totalWater / glassVolume);
    
    // Update glass icons
    if (glassContainer) {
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
    }
}

function addGlass() {
    sendWaterAction('add', glassVolume);
    if (typeof showNotification === 'function') {
        showNotification(`Added ${glassVolume}ml! Keep it up! 💧`, 'success');
    }
}

function addCustom() {
    const amount = prompt('Enter water amount in ml:', '500');
    if (amount && !isNaN(amount) && amount > 0) {
        sendWaterAction('add', parseInt(amount));
        if (typeof showNotification === 'function') {
            showNotification(`Added ${amount}ml of water! 💧`, 'success');
        }
    }
}

function removeGlass() {
    sendWaterAction('remove', glassVolume);
    if (typeof showNotification === 'function') {
        showNotification(`Removed ${glassVolume}ml`, 'success');
    }
}

function resetTracker() {
    if (confirm('Are you sure you want to reset your water intake for today?')) {
        sendWaterAction('reset');
        if (typeof showNotification === 'function') {
            showNotification('Water tracker reset for today 🔄', 'success');
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    fetchWaterData();
});