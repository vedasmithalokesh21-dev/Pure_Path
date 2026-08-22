let totalWater = 0;
const glassVolume = 250; // ml per glass
let goal = 2000; // daily goal in ml

async function fetchWaterData() {
  try {
    const res = await fetch('api/water.php');
    const data = await res.json();
    if (data.success) {
      totalWater = data.totalWater;
      goal = data.goal;
      updateUI();
    }
  } catch (e) {
    console.warn('API unavailable:', e);
  }
}

async function sendWaterAction(action, amount = 250) {
  try {
    const res = await fetch('api/water.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, amount })
    });
    const data = await res.json();
    if (data.success) {
      totalWater = data.totalWater;
      goal = data.goal;
      updateUI();
    }
  } catch (e) {
    console.error('Water action failed:', e);
  }
}

function updateUI() {
  const statusDiv = document.getElementById('status');
  const progressBar = document.getElementById('progress-bar');
  const glassContainer = document.getElementById('glassContainer');

  if (statusDiv) statusDiv.textContent = `You've had ${totalWater}ml of water today. Goal: ${goal}ml`;
  
  const percentage = Math.min((totalWater / goal) * 100, 100);
  if (progressBar) progressBar.style.width = percentage + '%';

  if (glassContainer) {
    glassContainer.innerHTML = '';
    const numGlasses = Math.floor(totalWater / glassVolume);
    for (let i = 0; i < numGlasses; i++) {
      const glass = document.createElement('div');
      glass.className = 'glass';
      glass.textContent = '🥛';
      glassContainer.appendChild(glass);
    }
  }
}

function addGlass() {
  sendWaterAction('add', glassVolume);
}

function removeGlass() {
  sendWaterAction('remove', glassVolume);
}

function resetTracker() {
  sendWaterAction('reset');
}

// Initialize UI on page load
document.addEventListener('DOMContentLoaded', fetchWaterData);
