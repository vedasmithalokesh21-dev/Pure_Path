let stressLogs = [];
let currentExercise = null;

async function fetchStressLogs() {
    try {
        const res = await fetch('/api/stress');
        const data = await res.json();
        if (data.success) {
            stressLogs = data.stressLogs || [];
            updateStressStats();
        }
    } catch (err) {
        console.warn('Failed to fetch stress logs:', err);
    }
}

function updateStressLevel(value) {
    const valElem = document.getElementById('stressValue');
    if (valElem) valElem.textContent = value;
}

async function logStress() {
    const level = document.getElementById('stressLevel') ? document.getElementById('stressLevel').value : 5;
    const moodElem = document.getElementById('stressMood');
    const mood = moodElem ? moodElem.value : 'Neutral';
    const notesElem = document.getElementById('stressNotes');
    const notes = notesElem ? notesElem.value.trim() : '';

    try {
        const res = await fetch('/api/stress', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ stressLevel: level, mood, notes })
        });
        const data = await res.json();
        if (data.success) {
            if (typeof showNotification === 'function') showNotification(`Stress level ${level}/10 logged`, 'success');
            fetchStressLogs();
        }
    } catch (err) {
        console.error('Log stress error:', err);
    }
}

function updateStressStats() {
    const avgElem = document.getElementById('avgStress');
    const countElem = document.getElementById('stressCount');
    
    if (countElem) countElem.textContent = stressLogs.length;

    if (stressLogs.length > 0 && avgElem) {
        const sum = stressLogs.reduce((acc, curr) => acc + (curr.stress_level || 5), 0);
        const avg = sum / stressLogs.length;
        avgElem.textContent = avg.toFixed(1);
    }
}

function startBoxBreathing() {
    stopCurrentExercise();
    const area = document.getElementById('exerciseArea');
    if (!area) return;
    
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
            if (box) {
                box.textContent = count;
                box.style.borderColor = colors[phase];
            }
            if (instruction) instruction.textContent = `${phases[phase]} - ${count}`;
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
    if (!area) return;
    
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
            if (circle) {
                circle.textContent = count;
                circle.style.transform = `scale(${phases[phase].scale})`;
            }
            if (instruction) instruction.textContent = `${phases[phase].name} - ${count}`;
        } else {
            phase = (phase + 1) % 3;
            count = 0;
        }
    }, 1000);
}

function stopCurrentExercise() {
    if (currentExercise) {
        clearInterval(currentExercise);
        currentExercise = null;
    }
    const area = document.getElementById('exerciseArea');
    if (area) area.innerHTML = '<p style="color: #718096;">Select an exercise to begin</p>';
}

function showGrounding() {
    const steps = [
        "Name 5 things you can see around you",
        "Name 4 things you can touch",
        "Name 3 things you can hear",
        "Name 2 things you can smell",
        "Name 1 thing you can taste"
    ];
    let currentStep = 0;
    
    const showNextStep = () => {
        if (currentStep < steps.length) {
            if (typeof showNotification === 'function') showNotification(`Grounding Step ${currentStep + 1}: ${steps[currentStep]}`, 'success');
            currentStep++;
            setTimeout(showNextStep, 8000);
        }
    };
    showNextStep();
}

function showAffirmations() {
    const affirmations = [
        'I am capable of handling whatever comes my way',
        'I choose peace and calm in this moment',
        'I am strong, resilient, and brave',
        'This feeling is temporary and will pass',
        'I deserve happiness and peace'
    ];
    const affirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    if (typeof showNotification === 'function') showNotification(`Affirmation: ${affirmation}`, 'success');
}

document.addEventListener('DOMContentLoaded', function() {
    fetchStressLogs();
});