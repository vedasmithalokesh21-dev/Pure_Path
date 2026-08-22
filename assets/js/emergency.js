let emergencyContacts = [];

async function fetchContacts() {
    try {
        const res = await fetch('/api/emergency');
        const data = await res.json();
        if (data.success) {
            emergencyContacts = data.contacts || [];
            displayContacts();
        }
    } catch (err) {
        console.warn('Backend connection error, falling back to local memory:', err);
    }
}

const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('contactName').value.trim();
        const phone = document.getElementById('contactPhone').value.trim();
        const relation = document.getElementById('contactRelation').value;
        
        if (!name || !phone) {
            if (typeof showNotification === 'function') showNotification('Please fill in all fields', 'error');
            return;
        }
        
        try {
            const res = await fetch('/api/emergency', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, phone, relation, action: 'add' })
            });
            const data = await res.json();
            if (data.success) {
                this.reset();
                fetchContacts();
                if (typeof showNotification === 'function') showNotification(`${name} added as emergency contact`, 'success');
            } else {
                if (typeof showNotification === 'function') showNotification(data.error || 'Failed to add contact', 'error');
            }
        } catch (err) {
            console.error('Add contact error:', err);
        }
    });
}

function displayContacts() {
    const display = document.getElementById('contactsDisplay');
    if (!display) return;
    
    if (emergencyContacts.length === 0) {
        display.innerHTML = '<p style="color: #718096; font-style: italic;">No emergency contacts added yet</p>';
        return;
    }
    
    display.innerHTML = emergencyContacts.map(contact => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; margin: 0.5rem 0; background: rgba(72, 187, 120, 0.1); border-radius: 8px;">
            <div>
                <strong>${escapeHtml(contact.name)}</strong><br>
                <span style="color: #718096;">${escapeHtml(contact.phone)} (${escapeHtml(contact.relation)})</span>
            </div>
            <button onclick="removeContact(${contact.id})" style="background: #e53e3e; color: white; border: none; padding: 0.35rem 0.65rem; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

async function removeContact(id) {
    try {
        const res = await fetch('/api/emergency', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) {
            fetchContacts();
            if (typeof showNotification === 'function') showNotification('Contact removed', 'success');
        }
    } catch (err) {
        console.error('Delete contact error:', err);
    }
}

async function triggerEmergency() {
    if (confirm('Are you sure you want to trigger an emergency alert? This will log an SOS event.')) {
        const modal = document.getElementById('emergencyModal');
        if (modal) modal.style.display = 'flex';
        
        try {
            await fetch('/api/emergency', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'triggerSOS', contactsNotified: emergencyContacts.length })
            });
        } catch (e) {
            console.warn('SOS log error:', e);
        }
        
        if (emergencyContacts.length > 0) {
            if (typeof showNotification === 'function') showNotification(`Emergency alert logged for ${emergencyContacts.length} contacts`, 'success');
        } else {
            if (typeof showNotification === 'function') showNotification('No emergency contacts configured. Please add contacts first.', 'error');
        }
    }
}

function closeEmergencyModal() {
    const modal = document.getElementById('emergencyModal');
    if (modal) modal.style.display = 'none';
}

function callHotline(number) {
    if (confirm(`Call ${number}? This will open your phone dialer.`)) {
        window.location.href = `tel:${number}`;
    }
}

function startBreathingExercise() {
    if (typeof showNotification === 'function') showNotification('Starting 5-minute breathing exercise...', 'success');
    let count = 0;
    const totalCycles = 10;
    
    const breathingInterval = setInterval(() => {
        if (count < totalCycles) {
            count++;
            if (typeof showNotification === 'function') showNotification(`Breathing cycle ${count}/${totalCycles} - Inhale for 4, hold for 4, exhale for 4`, 'success');
        } else {
            clearInterval(breathingInterval);
            if (typeof showNotification === 'function') showNotification('Breathing exercise complete. You should feel calmer now.', 'success');
        }
    }, 12000);
}

function playCalming() {
    if (typeof showNotification === 'function') showNotification('Playing calming sounds...', 'success');
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.setValueAtTime(220, audioContext.currentTime);
    gainNode.gain.setValueAtTime(0.08, audioContext.currentTime);
    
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
            if (typeof showNotification === 'function') showNotification(`Grounding Step ${currentStep + 1}: ${steps[currentStep]}`, 'success');
            currentStep++;
            setTimeout(showNextStep, 10000);
        } else {
            if (typeof showNotification === 'function') showNotification('Grounding exercise complete. You should feel more present now.', 'success');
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
    if (typeof showNotification === 'function') showNotification(`Affirmation: ${randomAffirmation}`, 'success');
}

function updateDeviceUI() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
                     (window.matchMedia && window.matchMedia('(max-width: 768px)').matches && window.matchMedia('(pointer: coarse)').matches);
    
    const noticeIcon = document.getElementById('deviceIcon');
    const noticeTitle = document.getElementById('deviceTitle');
    const noticeText = document.getElementById('deviceText');
    
    if (isMobile) {
        if (noticeIcon) noticeIcon.className = 'fas fa-mobile-alt';
        if (noticeTitle) noticeTitle.textContent = 'Mobile Device Detected';
        if (noticeText) noticeText.innerHTML = 'You can tap <strong>Call 112</strong> or any helpline button to dial directly from this phone.';
    } else {
        if (noticeIcon) noticeIcon.className = 'fas fa-laptop';
        if (noticeTitle) noticeTitle.textContent = 'Desktop / Laptop Detected';
        if (noticeText) noticeText.innerHTML = 'A computer cannot place cellular phone calls directly. Use the official <strong>Web Emergency Request</strong> options below, or dial <strong>112</strong> from any mobile/landline phone.';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    updateDeviceUI();
    fetchContacts();
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('emergency') === 'true') {
        triggerEmergency();
    }
});