let stressData = JSON.parse(localStorage.getItem('stressData')) || [];
let currentExercise = null;

function updateStressLevel(value) {
    document.getElementById('stressValue').textContent = value;
}

function logStress() {
    const level = document.getElementById('stressLevel').value;
    const entry = {
        level: parseInt(level),
        date: new Date().toISOString(),
        timestamp: Date.now()
    };
    
    stressData.push(entry);
    localStorage.setItem('stressData', JSON.stringify(stressData));
    
    updateStressStats();
    showNotification(`Stress level ${level}/10 logged`, 'success');
    
    if (level >= 7) {
        showNotification('High stress detected. Try a breathing exercise!', 'error');
    }
}

function updateStressStats() {
    const weekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
    const weekData = stressData.filter(entry => entry.timestamp > weekAgo);
    
    if (weekData.length > 0) {
        const avg = weekData.reduce((sum, entry) => sum + entry.level, 0) / weekData.length;
        document.getElementById('avgStress').textContent = avg.toFixed(1);
    }
    
    document.getElementById('stressCount').textContent = stressData.length;
}

function startBoxBreathing() {
    stopCurrentExercise();
    const area = document.getElementById('exerciseArea');
    
    area.innerHTML = `
        <div style="text-align: center;">
            <h3>Box Breathing</h3>
            <div id="breathingBox" style="width: 100px; height: 100px; border: 3px solid #667eea; margin: 1rem auto; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #667eea;">
                Ready
            </div>
            <p id="boxInstruction">Inhale for 4, Hold for 4, Exhale for 4, Hold for 4</p>
            <button onclick="stopCurrentExercise()" class="btn" style="background: #e53e3e;">Stop</button>
        </div>
    `;
    
    let phase = 0;
    let count = 4;
    const phases = ['Inhale', 'Hold', 'Exhale', 'Hold'];
    const colors = ['#48bb78', '#ed8936', '#e53e3e', '#667eea'];
    
    currentExercise = setInterval(() => {
        const box = document.getElementById('breathingBox');
        const instruction = document.getElementById('boxInstruction');
        
        if (count > 0) {
            box.textContent = count;
            box.style.borderColor = colors[phase];
            instruction.textContent = `${phases[phase]} - ${count}`;
            count--;
        } else {
            phase = (phase + 1) % 4;
            count = 4;
        }
    }, 1000);
}

function start478Breathing() {
    stopCurrentExercise();
    const area = document.getElementById('exerciseArea');
    
    area.innerHTML = `
        <div style="text-align: center;">
            <h3>4-7-8 Breathing</h3>
            <div id="breathingCircle" style="width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(45deg, #48bb78, #667eea); margin: 1rem auto; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; transition: transform 0.5s;">
                Ready
            </div>
            <p id="instruction478">Inhale 4, Hold 7, Exhale 8</p>
            <button onclick="stopCurrentExercise()" class="btn" style="background: #e53e3e;">Stop</button>
        </div>
    `;
    
    let phase = 0;
    let count = 0;
    const phases = [
        { name: 'Inhale', duration: 4, scale: 1.3 },
        { name: 'Hold', duration: 7, scale: 1.3 },
        { name: 'Exhale', duration: 8, scale: 1 }
    ];
    
    currentExercise = setInterval(() => {
        const circle = document.getElementById('breathingCircle');
        const instruction = document.getElementById('instruction478');
        
        if (count < phases[phase].duration) {
            count++;
            circle.textContent = count;
            circle.style.transform = `scale(${phases[phase].scale})`;
            instruction.textContent = `${phases[phase].name} - ${count}`;
        } else {
            phase = (phase + 1) % 3;
            count = 0;
        }
    }, 1000);
}

function startMeditation(minutes) {
    stopCurrentExercise();
    const area = document.getElementById('exerciseArea');
    
    let timeLeft = minutes * 60;
    
    area.innerHTML = `
        <div style="text-align: center;">
            <h3>${minutes} Minute Meditation</h3>
            <div style="font-size: 2rem; color: #9f7aea; margin: 1rem 0;" id="meditationTimer">
                ${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}
            </div>
            <p>Close your eyes and focus on your breath</p>
            <button onclick="stopCurrentExercise()" class="btn" style="background: #e53e3e;">Stop</button>
        </div>
    `;
    
    currentExercise = setInterval(() => {
        timeLeft--;
        const timer = document.getElementById('meditationTimer');
        if (timer) {
            timer.textContent = `${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}`;
        }
        
        if (timeLeft <= 0) {
            stopCurrentExercise();
            showNotification('Meditation complete! Well done!', 'success');
        }
    }, 1000);
}

function stopCurrentExercise() {
    if (currentExercise) {
        clearInterval(currentExercise);
        currentExercise = null;
    }
    
    const area = document.getElementById('exerciseArea');
    area.innerHTML = '<p style="color: #718096;">Select an exercise to begin</p>';
}

function startGratitude() {
    const gratitude = prompt('What are you grateful for today?');
    if (gratitude) {
        showNotification('Gratitude noted! Focusing on positives reduces stress.', 'success');
    }
}

function startBodyScan() {
    stopCurrentExercise();
    const area = document.getElementById('exerciseArea');
    
    const bodyParts = ['toes', 'feet', 'legs', 'hips', 'abdomen', 'chest', 'arms', 'shoulders', 'neck', 'head'];
    let currentPart = 0;
    
    area.innerHTML = `
        <div style="text-align: center;">
            <h3>Body Scan Meditation</h3>
            <p>Focus on relaxing your <strong id="currentBodyPart">${bodyParts[0]}</strong></p>
            <p style="font-size: 0.9rem; color: #718096;">Take deep breaths and release tension</p>
            <button onclick="stopCurrentExercise()" class="btn" style="background: #e53e3e;">Stop</button>
        </div>
    `;
    
    currentExercise = setInterval(() => {
        currentPart = (currentPart + 1) % bodyParts.length;
        const element = document.getElementById('currentBodyPart');
        if (element) {
            element.textContent = bodyParts[currentPart];
        }
        
        if (currentPart === 0) {
            showNotification('Body scan complete! You should feel more relaxed.', 'success');
            stopCurrentExercise();
        }
    }, 5000);
}

function startVisualization() {
    const scenarios = [
        'Imagine yourself on a peaceful beach with gentle waves',
        'Picture a serene mountain meadow with wildflowers',
        'Visualize a calm forest with sunlight filtering through trees',
        'Think of a cozy cabin by a crackling fireplace'
    ];
    
    const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
    showNotification(scenario, 'success');
}

function startAffirmations() {
    const affirmations = [
        'I am capable of handling whatever comes my way',
        'I choose peace and calm in this moment',
        'I am strong, resilient, and brave',
        'This feeling is temporary and will pass',
        'I deserve happiness and peace'
    ];
    
    const affirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    showNotification(`Affirmation: ${affirmation}`, 'success');
}

document.addEventListener('DOMContentLoaded', function() {
    updateStressStats();
});