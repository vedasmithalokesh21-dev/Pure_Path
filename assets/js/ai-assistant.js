let chatHistory = [];
let isListening = false;

async function loadChatHistory() {
    try {
        const res = await fetch('/api/ai');
        const data = await res.json();
        if (data.success && data.history && data.history.length > 0) {
            chatHistory = data.history;
            renderChatHistory();
        } else {
            if (typeof showNotification === 'function') {
                showNotification('AI Health Assistant ready! Ask me anything about health and wellness.', 'success');
            }
        }
    } catch (e) {
        console.warn('Backend connection unavailable for AI chat:', e);
    }
}

function renderChatHistory() {
    const container = document.getElementById('chatContainer');
    if (!container) return;
    container.innerHTML = '';
    
    // Medical Disclaimer Box
    const disclaimer = document.createElement('div');
    disclaimer.style.cssText = 'background: #fff5f5; border-left: 4px solid #e53e3e; color: #9b2c2c; padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1rem; font-size: 0.85rem;';
    disclaimer.innerHTML = '<strong><i class="fas fa-exclamation-triangle"></i> Disclaimer:</strong> This assistant provides general wellness tips and lifestyle advice. It is not a licensed doctor and does not provide medical diagnoses. For emergencies, contact local emergency services immediately.';
    container.appendChild(disclaimer);

    chatHistory.forEach(item => {
        const messageDiv = document.createElement('div');
        if (item.sender === 'user') {
            messageDiv.className = 'user-message';
            messageDiv.innerHTML = `<strong>You:</strong> ${escapeHtml(item.message)}`;
        } else {
            messageDiv.className = 'ai-message';
            messageDiv.innerHTML = `<strong>AI Assistant:</strong> ${escapeHtml(item.message)}`;
        }
        container.appendChild(messageDiv);
    });
    container.scrollTop = container.scrollHeight;
}

async function sendMessage() {
    const input = document.getElementById('userInput');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;
    
    addMessage(message, 'user');
    input.value = '';
    addTypingIndicator();
    
    try {
        const res = await fetch('/api/ai', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        const data = await res.json();
        removeTypingIndicator();
        if (data.success) {
            addMessage(data.aiResponse, 'ai');
        } else {
            addMessage("I'm having trouble connecting to my server right now.", 'ai');
        }
    } catch (err) {
        removeTypingIndicator();
        addMessage("Offline Guidance: Stay hydrated, maintain 7-9 hours of sleep, and eat balanced whole foods!", 'ai');
    }
}

function addMessage(message, sender) {
    const container = document.getElementById('chatContainer');
    if (!container) return;
    const messageDiv = document.createElement('div');
    
    if (sender === 'user') {
        messageDiv.className = 'user-message';
        messageDiv.innerHTML = `<strong>You:</strong> ${escapeHtml(message)}`;
    } else {
        messageDiv.className = 'ai-message';
        messageDiv.innerHTML = `<strong>AI Assistant:</strong> ${escapeHtml(message)}`;
    }
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
    chatHistory.push({ message, sender, timestamp: Date.now() });
}

function addTypingIndicator() {
    const container = document.getElementById('chatContainer');
    if (!container) return;
    const typingDiv = document.createElement('div');
    typingDiv.className = 'ai-message typing';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = '<strong>AI Assistant:</strong> Thinking...';
    container.appendChild(typingDiv);
    container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) indicator.remove();
}

function askQuestion(question) {
    const input = document.getElementById('userInput');
    if (input) {
        input.value = question;
        sendMessage();
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        if (typeof showNotification === 'function') {
            showNotification('Voice recognition not supported in this browser', 'error');
        }
        return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    const voiceBtn = document.getElementById('voiceBtn');
    
    if (isListening) {
        recognition.stop();
        return;
    }
    
    isListening = true;
    if (voiceBtn) {
        voiceBtn.innerHTML = '<i class="fas fa-stop"></i> Stop';
        voiceBtn.style.background = '#e53e3e';
    }
    
    recognition.onstart = function() {
        if (typeof showNotification === 'function') showNotification('Listening... Speak your question', 'success');
    };
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        const input = document.getElementById('userInput');
        if (input) input.value = transcript;
        if (typeof showNotification === 'function') showNotification('Voice input captured!', 'success');
    };
    
    recognition.onerror = function(event) {
        if (typeof showNotification === 'function') showNotification('Voice recognition error: ' + event.error, 'error');
    };
    
    recognition.onend = function() {
        isListening = false;
        if (voiceBtn) {
            voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Voice';
            voiceBtn.style.background = '';
        }
    };
    
    recognition.start();
}

document.addEventListener('DOMContentLoaded', function() {
    loadChatHistory();
});