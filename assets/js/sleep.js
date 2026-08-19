let sleepData = JSON.parse(localStorage.getItem('sleepData')) || [];
let currentAudio = null;
let breathingActive = false;

function updateQuality(value) {
    document.getElementById('qualityValue').textContent = value;
}

function logSleep() {
    const bedtime = document.getElementById('bedtime').value;
    const waketime = document.getElementById('waketime').value;
    const quality = document.getElementById('quality').value;
    
    const sleepDuration = calculateSleepDuration(bedtime, waketime);
    
    const sleepEntry = {
        date: new Date().toDateString(),
        bedtime,
        waketime,
        duration: sleepDuration,
        quality: parseInt(quality)
    };
    
    sleepData.push(sleepEntry);
    localStorage.setItem('sleepData', JSON.stringify(sleepData));
    
    updateSleepStats();
    showNotification(`Sleep logged: ${sleepDuration} hours, Quality: ${quality}/10`, 'success');
}

function calculateSleepDuration(bedtime, waketime) {
    const bed = new Date(`2000-01-01 ${bedtime}`);
    let wake = new Date(`2000-01-01 ${waketime}`);
    
    if (wake <= bed) {
        wake.setDate(wake.getDate() + 1);
    }
    
    const diff = wake - bed;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${hours}h ${minutes}m`;
}

function updateSleepStats() {
    if (sleepData.length === 0) return;
    
    const totalMinutes = sleepData.reduce((sum, entry) => {
        const [hours, mins] = entry.duration.split('h ');
        return sum + (parseInt(hours) * 60) + parseInt(mins.replace('m', ''));
    }, 0);
    
    const avgMinutes = totalMinutes / sleepData.length;
    const avgHours = Math.floor(avgMinutes / 60);
    const avgMins = Math.floor(avgMinutes % 60);
    
    document.getElementById('avgSleep').textContent = `${avgHours}h ${avgMins}m`;
}

function playSound(type) {
    stopSound();
    
    // Create audio context for sound generation
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    
    switch(type) {
        case 'rain':
            currentAudio = createRainSound(audioContext);
            break;
        case 'ocean':
            currentAudio = createOceanSound(audioContext);
            break;
        case 'forest':
            currentAudio = createForestSound(audioContext);
            break;
        case 'white':
            currentAudio = createWhiteNoise(audioContext);
            break;
    }
    
    showNotification(`Playing ${type} sounds for relaxation`, 'success');
}

function createWhiteNoise(audioContext) {
    const bufferSize = 2 * audioContext.sampleRate;
    const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }
    
    const whiteNoise = audioContext.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;
    
    const gainNode = audioContext.createGain();
    gainNode.gain.value = 0.1;
    
    whiteNoise.connect(gainNode);
    gainNode.connect(audioContext.destination);
    whiteNoise.start(0);
    
    return { source: whiteNoise, context: audioContext };
}

function createRainSound(audioContext) {
    return createWhiteNoise(audioContext); // Simplified
}

function createOceanSound(audioContext) {
    return createWhiteNoise(audioContext); // Simplified
}

function createForestSound(audioContext) {
    return createWhiteNoise(audioContext); // Simplified
}

function stopSound() {
    if (currentAudio) {
        currentAudio.source.stop();
        currentAudio.context.close();
        currentAudio = null;
        showNotification('Sound stopped', 'success');
    }
}

function startBreathing() {
    if (breathingActive) return;
    
    breathingActive = true;
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    
    let phase = 0; // 0: inhale, 1: hold, 2: exhale
    let count = 0;
    
    const breathingCycle = () => {
        if (!breathingActive) return;
        
        switch(phase) {
            case 0: // Inhale (4 seconds)
                text.textContent = `Inhale... ${4 - count}`;
                circle.style.transform = `scale(${1 + count * 0.2})`;
                count++;
                if (count > 4) { phase = 1; count = 0; }
                break;
            case 1: // Hold (7 seconds)
                text.textContent = `Hold... ${7 - count}`;
                count++;
                if (count > 7) { phase = 2; count = 0; }
                break;
            case 2: // Exhale (8 seconds)
                text.textContent = `Exhale... ${8 - count}`;
                circle.style.transform = `scale(${1.8 - count * 0.1})`;
                count++;
                if (count > 8) { phase = 0; count = 0; }
                break;
        }
        
        setTimeout(breathingCycle, 1000);
    };
    
    circle.textContent = 'Stop';
    circle.onclick = stopBreathing;
    breathingCycle();
}

function stopBreathing() {
    breathingActive = false;
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    
    circle.textContent = 'Start';
    circle.style.transform = 'scale(1)';
    circle.onclick = startBreathing;
    text.textContent = 'Click to begin 4-7-8 breathing';
}

document.addEventListener('DOMContentLoaded', function() {
    updateSleepStats();
});