let chatHistory = [];
let isListening = false;

const healthResponses = {
    water: "For optimal health, aim to drink 8-10 glasses (64-80 oz) of water daily. Increase intake during exercise or hot weather. Signs of proper hydration include pale yellow urine and feeling energetic.",
    
    exercise: "Start with 150 minutes of moderate exercise weekly. Begin with 10-15 minute walks, gradually increasing duration. Include strength training 2x/week. Listen to your body and rest when needed.",
    
    sleep: "Aim for 7-9 hours nightly. Create a bedtime routine: no screens 1 hour before bed, keep room cool (60-67°F), and maintain consistent sleep/wake times. Avoid caffeine 6 hours before bedtime.",
    
    stress: "Try deep breathing exercises, regular physical activity, and mindfulness meditation. Foods like dark chocolate, nuts, and green tea can help reduce stress hormones. Maintain social connections.",
    
    nutrition: "Focus on whole foods: fruits, vegetables, lean proteins, and whole grains. Eat colorful meals for varied nutrients. Limit processed foods, added sugars, and excessive sodium.",
    
    weight: "Healthy weight loss is 1-2 pounds per week through balanced diet and exercise. Create a moderate calorie deficit, stay hydrated, and focus on sustainable lifestyle changes rather than quick fixes."
};

function sendMessage() {
    const input = document.getElementById('userInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    addMessage(message, 'user');
    input.value = '';
    
    // Show typing indicator
    addTypingIndicator();
    
    // Simulate AI response delay
    setTimeout(() => {
        removeTypingIndicator();
        const response = generateResponse(message);
        addMessage(response, 'ai');
    }, 1500);
}

function addMessage(message, sender) {
    const container = document.getElementById('chatContainer');
    const messageDiv = document.createElement('div');
    
    if (sender === 'user') {
        messageDiv.className = 'user-message';
        messageDiv.innerHTML = `<strong>You:</strong> ${message}`;
    } else {
        messageDiv.className = 'ai-message';
        messageDiv.innerHTML = `<strong>AI Assistant:</strong> ${message}`;
    }
    
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
    
    chatHistory.push({ message, sender, timestamp: Date.now() });
}

function addTypingIndicator() {
    const container = document.getElementById('chatContainer');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'ai-message typing';
    typingDiv.id = 'typing-indicator';
    typingDiv.innerHTML = '<strong>AI Assistant:</strong> Thinking...';
    container.appendChild(typingDiv);
    container.scrollTop = container.scrollHeight;
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

function generateResponse(message) {
    const lowerMessage = message.toLowerCase();
    
    // Check for keywords and provide relevant responses
    if (lowerMessage.includes('water') || lowerMessage.includes('hydrat')) {
        return healthResponses.water;
    }
    
    if (lowerMessage.includes('exercise') || lowerMessage.includes('workout') || lowerMessage.includes('fitness')) {
        return healthResponses.exercise;
    }
    
    if (lowerMessage.includes('sleep') || lowerMessage.includes('rest') || lowerMessage.includes('tired')) {
        return healthResponses.sleep;
    }
    
    if (lowerMessage.includes('stress') || lowerMessage.includes('anxiety') || lowerMessage.includes('relax')) {
        return healthResponses.stress;
    }
    
    if (lowerMessage.includes('food') || lowerMessage.includes('eat') || lowerMessage.includes('nutrition') || lowerMessage.includes('diet')) {
        return healthResponses.nutrition;
    }
    
    if (lowerMessage.includes('weight') || lowerMessage.includes('lose') || lowerMessage.includes('fat')) {
        return healthResponses.weight;
    }
    
    // Greeting responses
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
        return "Hello! I'm here to help with your health and wellness questions. You can ask me about nutrition, exercise, sleep, stress management, or any other health-related topics.";
    }
    
    // Thank you responses
    if (lowerMessage.includes('thank') || lowerMessage.includes('thanks')) {
        return "You're welcome! I'm glad I could help. Remember, small consistent changes lead to big health improvements. Is there anything else you'd like to know?";
    }
    
    // Default response with suggestions
    return "I'd be happy to help with that! I can provide guidance on nutrition, exercise, sleep, stress management, and general wellness. Could you be more specific about what aspect of health you're interested in?";
}

function askQuestion(question) {
    document.getElementById('userInput').value = question;
    sendMessage();
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showNotification('Voice recognition not supported in this browser', 'error');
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
    voiceBtn.innerHTML = '<i class="fas fa-stop"></i> Stop';
    voiceBtn.style.background = '#e53e3e';
    
    recognition.onstart = function() {
        showNotification('Listening... Speak your question', 'success');
    };
    
    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript;
        document.getElementById('userInput').value = transcript;
        showNotification('Voice input captured!', 'success');
    };
    
    recognition.onerror = function(event) {
        showNotification('Voice recognition error: ' + event.error, 'error');
    };
    
    recognition.onend = function() {
        isListening = false;
        voiceBtn.innerHTML = '<i class="fas fa-microphone"></i> Voice';
        voiceBtn.style.background = '';
    };
    
    recognition.start();
}

// Initialize chat
document.addEventListener('DOMContentLoaded', function() {
    // Add welcome message if no chat history
    if (chatHistory.length === 0) {
        showNotification('AI Health Assistant ready! Ask me anything about health and wellness.', 'success');
    }
});