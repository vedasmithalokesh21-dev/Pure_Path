let totalWater = 0;
const glassVolume = 250; // ml per glass
const goal = 2000; // daily goal in ml
const statusDiv = document.getElementById('status');
const progressBar = document.getElementById('progress-bar');
const glassContainer = document.getElementById('glassContainer');

function updateUI() {
  statusDiv.textContent = `You've had ${totalWater}ml of water today. Goal: ${goal}ml`;
  
  const percentage = Math.min((totalWater / goal) * 100, 100);
  progressBar.style.width = percentage + '%';

  // Update glass icons
  glassContainer.innerHTML = '';
  const numGlasses = totalWater / glassVolume;
  for (let i = 0; i < numGlasses; i++) {
    const glass = document.createElement('div');
    glass.className = 'glass';
    glass.textContent = '🥛';
    glassContainer.appendChild(glass);
  }
}

function addGlass() {
  totalWater += glassVolume;
  updateUI();
}

function removeGlass() {
  if (totalWater >= glassVolume) {
    totalWater -= glassVolume;
    updateUI();
  }
}

function resetTracker() {
  totalWater = 0;
  updateUI();
}

// Initialize UI on page load
updateUI();
