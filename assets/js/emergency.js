let emergencyContacts = JSON.parse(localStorage.getItem('emergencyContacts')) || [];

document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const name = document.getElementById('contactName').value.trim();
    const phone = document.getElementById('contactPhone').value.trim();
    const relation = document.getElementById('contactRelation').value;
    
    if (!name || !phone) {
        showNotification('Please fill in all fields', 'error');
        return;
    }
    
    const contact = { name, phone, relation, id: Date.now() };
    emergencyContacts.push(contact);
    localStorage.setItem('emergencyContacts', JSON.stringify(emergencyContacts));
    
    this.reset();
    displayContacts();
    showNotification(`${name} added as emergency contact`, 'success');
});

function displayContacts() {
    const display = document.getElementById('contactsDisplay');
    
    if (emergencyContacts.length === 0) {
        display.innerHTML = '<p style="color: #718096; font-style: italic;">No emergency contacts added yet</p>';
        return;
    }
    
    display.innerHTML = emergencyContacts.map(contact => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; margin: 0.5rem 0; background: rgba(72, 187, 120, 0.1); border-radius: 8px;">
            <div>
                <strong>${contact.name}</strong><br>
                <span style="color: #718096;">${contact.phone} (${contact.relation})</span>
            </div>
            <button onclick="removeContact(${contact.id})" style="background: #e53e3e; color: white; border: none; padding: 0.25rem 0.5rem; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function removeContact(id) {
    emergencyContacts = emergencyContacts.filter(contact => contact.id !== id);
    localStorage.setItem('emergencyContacts', JSON.stringify(emergencyContacts));
    displayContacts();
    showNotification('Contact removed', 'success');
}

function triggerEmergency() {
    if (confirm('Are you sure you want to trigger an emergency alert? This will notify your emergency contacts.')) {
        // Show emergency modal
        document.getElementById('emergencyModal').style.display = 'flex';
        
        // Simulate notifying contacts
        if (emergencyContacts.length > 0) {
            emergencyContacts.forEach(contact => {
                console.log(`Notifying ${contact.name} at ${contact.phone}`);
            });
            showNotification(`Emergency alert sent to ${emergencyContacts.length} contacts`, 'success');
        } else {
            showNotification('No emergency contacts configured. Please add contacts first.', 'error');
        }
        
        // Log emergency event
        const emergencyLog = JSON.parse(localStorage.getItem('emergencyLog')) || [];
        emergencyLog.push({
            timestamp: new Date().toISOString(),
            contactsNotified: emergencyContacts.length
        });
        localStorage.setItem('emergencyLog', JSON.stringify(emergencyLog));
    }
}

function closeEmergencyModal() {
    document.getElementById('emergencyModal').style.display = 'none';
}

function callHotline(number) {
    if (confirm(`Call ${number}? This will open your phone app.`)) {
        window.location.href = `tel:${number}`;
    }
}

function textCrisis() {
    if (confirm('Open messaging app to text crisis line?')) {
        window.location.href = 'sms:741741?body=HOME';
    }
}

function startBreathingExercise() {
    showNotification('Starting 5-minute breathing exercise...', 'success');
    
    let count = 0;
    const totalCycles = 10;
    
    const breathingInterval = setInterval(() => {
        if (count < totalCycles) {
            count++;
            showNotification(`Breathing cycle ${count}/${totalCycles} - Inhale for 4, hold for 4, exhale for 4`, 'success');
        } else {
            clearInterval(breathingInterval);
            showNotification('Breathing exercise complete. You should feel calmer now.', 'success');
        }
    }, 12000); // 12 seconds per cycle
}

function playCalming() {
    showNotification('Playing calming sounds... (In a real app, this would play audio)', 'success');
    
    // Simulate calming sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
    
    oscillator.start();
    
    setTimeout(() => {
        oscillator.stop();
        audioContext.close();
    }, 5000);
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
            showNotification(`Grounding Step ${currentStep + 1}: ${steps[currentStep]}`, 'success');
            currentStep++;
            setTimeout(showNextStep, 10000);
        } else {
            showNotification('Grounding exercise complete. You should feel more present now.', 'success');
        }
    };
    
    showNextStep();
}

function showAffirmations() {
    const affirmations = [
        "This feeling will pass",
        "I am safe right now",
        "I have survived difficult times before",
        "I am stronger than I think",
        "Help is available when I need it",
        "I deserve care and support"
    ];
    
    const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    showNotification(`Affirmation: ${randomAffirmation}`, 'success');
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    displayContacts();
    
    // Check if this is an emergency situation (could be triggered from other pages)
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('emergency') === 'true') {
        triggerEmergency();
    }
});