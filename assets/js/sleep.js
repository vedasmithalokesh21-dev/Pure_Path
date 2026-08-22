let sleepData = [];
let currentAudio = null;
let breathingActive = false;

function updateQuality(value) {
    const valElem = document.getElementById('qualityValue');
    if (valElem) valElem.textContent = value;
}

async function fetchSleepLogs() {
    try {
        const res = await fetch('/api/sleep');
        const data = await res.json();
        if (data.success) {
            sleepData = data.sleepLogs || [];
            updateSleepStats();
        }
    } catch (e) {
        console.warn('API error fetching sleep logs:', e);
    }
}

async function logSleep() {
    const bedtime = document.getElementById('bedtime').value;
    const waketime = document.getElementById('waketime').value;
    const quality = document.getElementById('quality').value;
    
    if (!bedtime || !waketime) {
        if (typeof showNotification === 'function') showNotification('Please select bedtime and wake time', 'error');
        return;
    }
    
    const todayStr = new Date().toISOString().split('T')[0];
    const bedtimeFull = `${todayStr}T${bedtime}:00`;
    const waketimeFull = `${todayStr}T${waketime}:00`;
    
    try {
        const res = await fetch('/api/sleep', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                bedtime: bedtimeFull,
                wakeTime: waketimeFull,
                qualityScore: parseInt(quality),
                notes: 'Logged via sleep monitor'
            })
        });
        const data = await res.json();
        if (data.success) {
            fetchSleepLogs();
            if (typeof showNotification === 'function') showNotification(`Sleep logged: Quality ${quality}/10`, 'success');
        } else {
            if (typeof showNotification === 'function') showNotification(data.error || 'Failed to log sleep', 'error');
        }
    } catch (err) {
        console.error('Error logging sleep:', err);
    }
}

function updateSleepStats() {
    const avgElem = document.getElementById('avgSleep');
    if (!avgElem) return;

    if (sleepData.length === 0) {
        avgElem.textContent = 'No sleep records logged yet.';
        return;
    }

    const latest = sleepData[0];
    const hrs = Math.floor(latest.duration_minutes / 60);
    const mins = latest.duration_minutes % 60;
    avgElem.textContent = `Latest: ${hrs}h ${mins}m (Quality: ${latest.quality_score}/10)`;
}

const SOUND_LABELS = {
    rain: 'Gentle Rain',
    ocean: 'Ocean Waves',
    forest: 'Night Forest',
    fireplace: 'Cozy Fireplace',
    white: 'White Noise',
    wind: 'Mountain Wind',
    thunder: 'Rolling Thunder'
};

let currentAudioEngine = null;
let currentActiveType = null;
let currentVolume = 0.7;

function playSound(type) {
    if (!SOUND_LABELS[type]) return;

    // 1. Stop existing audio instance first to prevent overlapping audio
    stopSound(false);

    const volumeElem = document.getElementById('soundVolume');
    if (volumeElem) currentVolume = parseFloat(volumeElem.value);

    const statusElem = document.getElementById('audioStatusText');
    if (statusElem) {
        statusElem.textContent = `Playing ${SOUND_LABELS[type]} 🔊`;
        statusElem.style.color = 'var(--primary)';
        statusElem.style.display = 'block';
    }

    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const masterGain = ctx.createGain();
        masterGain.gain.value = currentVolume;
        masterGain.connect(ctx.destination);

        let nodes = [];

        if (type === 'rain') {
            // Gentle Rain: Pink noise + highpass filter
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let b0=0, b1=0, b2=0, b3=0, b4=0, b5=0, b6=0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                b3 = 0.86650 * b3 + white * 0.3104856;
                b4 = 0.55000 * b4 + white * 0.5329522;
                b5 = -0.7616 * b5 - white * 0.0168980;
                let pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
                b6 = white * 0.115926;
                data[i] = pink * 0.11;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'highpass';
            filter.frequency.value = 700;

            noiseSrc.connect(filter);
            filter.connect(masterGain);
            noiseSrc.start(0);
            nodes.push(noiseSrc);

        } else if (type === 'ocean') {
            // Ocean Waves: Lowpass brown noise + 0.1Hz tide swell LFO
            const bufferSize = ctx.sampleRate * 4;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                last = (last + (0.02 * white)) / 1.02;
                data[i] = last * 1.5;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.1;
            const lfoGain = ctx.createGain();
            lfoGain.gain.value = 0.25;

            const swellGain = ctx.createGain();
            swellGain.gain.value = 0.3;

            lfo.connect(lfoGain);
            lfoGain.connect(swellGain.gain);

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 400;

            noiseSrc.connect(filter);
            filter.connect(swellGain);
            swellGain.connect(masterGain);

            noiseSrc.start(0);
            lfo.start(0);
            nodes.push(noiseSrc, lfo);

        } else if (type === 'forest') {
            // Night Forest: Soft breeze + periodic bird chirps
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                last = 0.94 * last + 0.06 * white;
                data[i] = last * 0.5;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 1400;
            filter.Q.value = 1.0;

            noiseSrc.connect(filter);
            filter.connect(masterGain);
            noiseSrc.start(0);
            nodes.push(noiseSrc);

            const birdInterval = setInterval(() => {
                if (!currentAudioEngine || currentActiveType !== 'forest') {
                    clearInterval(birdInterval);
                    return;
                }
                try {
                    const birdOsc = ctx.createOscillator();
                    const birdGain = ctx.createGain();
                    const now = ctx.currentTime;
                    
                    birdOsc.type = 'sine';
                    birdOsc.frequency.setValueAtTime(2600, now);
                    birdOsc.frequency.exponentialRampToValueAtTime(3400, now + 0.15);
                    
                    birdGain.gain.setValueAtTime(0.0, now);
                    birdGain.gain.linearRampToValueAtTime(0.12, now + 0.05);
                    birdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                    
                    birdOsc.connect(birdGain);
                    birdGain.connect(masterGain);
                    birdOsc.start(now);
                    birdOsc.stop(now + 0.2);
                } catch (e) {}
            }, 3500);

        } else if (type === 'fireplace') {
            // Cozy Fireplace: Low brown noise + crackle pop bursts
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                last = (last + (0.015 * white)) / 1.015;
                let pop = 0;
                if (Math.random() < 0.004) {
                    pop = (Math.random() * 2 - 1) * 0.8;
                }
                data[i] = last * 0.4 + pop * 0.3;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 600;

            noiseSrc.connect(filter);
            filter.connect(masterGain);
            noiseSrc.start(0);
            nodes.push(noiseSrc);

        } else if (type === 'white') {
            // White Noise: Flat-spectrum uniform white noise
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.12;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            noiseSrc.connect(masterGain);
            noiseSrc.start(0);
            nodes.push(noiseSrc);

        } else if (type === 'wind') {
            // Mountain Wind: Bandpass noise + 0.12Hz gust sweep LFO
            const bufferSize = ctx.sampleRate * 2;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.3;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = 450;
            filter.Q.value = 3.5;

            const lfo = ctx.createOscillator();
            lfo.frequency.value = 0.12;
            const lfoGain = ctx.createGain();
            lfoGain.gain.value = 180;

            lfo.connect(lfoGain);
            lfoGain.connect(filter.frequency);

            noiseSrc.connect(filter);
            filter.connect(masterGain);

            noiseSrc.start(0);
            lfo.start(0);
            nodes.push(noiseSrc, lfo);

        } else if (type === 'thunder') {
            // Rolling Thunder: Sub-bass rumble + booming thunder strikes
            const bufferSize = ctx.sampleRate * 3;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            let last = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                last = (last + (0.01 * white)) / 1.01;
                data[i] = last * 0.5;
            }
            const noiseSrc = ctx.createBufferSource();
            noiseSrc.buffer = buffer;
            noiseSrc.loop = true;

            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 120;

            noiseSrc.connect(filter);
            filter.connect(masterGain);
            noiseSrc.start(0);
            nodes.push(noiseSrc);

            const thunderInterval = setInterval(() => {
                if (!currentAudioEngine || currentActiveType !== 'thunder') {
                    clearInterval(thunderInterval);
                    return;
                }
                try {
                    const boomOsc = ctx.createOscillator();
                    const boomGain = ctx.createGain();
                    const now = ctx.currentTime;

                    boomOsc.type = 'sine';
                    boomOsc.frequency.setValueAtTime(80, now);
                    boomOsc.frequency.exponentialRampToValueAtTime(35, now + 1.2);

                    boomGain.gain.setValueAtTime(0.0, now);
                    boomGain.gain.linearRampToValueAtTime(0.4, now + 0.1);
                    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 2.5);

                    boomOsc.connect(boomGain);
                    boomGain.connect(masterGain);
                    boomOsc.start(now);
                    boomOsc.stop(now + 2.6);
                } catch (e) {}
            }, 6000);
        }

        currentAudioEngine = { ctx, masterGain, nodes };
        currentActiveType = type;
        highlightActiveButton(type);

        if (typeof showNotification === 'function') {
            showNotification(`Playing ${SOUND_LABELS[type]}`, 'success');
        }
    } catch (err) {
        console.error('Web Audio API playback error:', err);
        if (statusElem) {
            statusElem.textContent = `Error playing ${SOUND_LABELS[type]}`;
            statusElem.style.color = 'var(--danger)';
        }
    }
}

function setAudioVolume(val) {
    currentVolume = parseFloat(val);
    if (currentAudioEngine && currentAudioEngine.masterGain) {
        currentAudioEngine.masterGain.gain.value = currentVolume;
    }
}

function stopSound(showNotify = true) {
    if (currentAudioEngine) {
        try {
            if (currentAudioEngine.nodes) {
                currentAudioEngine.nodes.forEach(node => {
                    try { node.stop(); } catch(e) {}
                });
            }
            if (currentAudioEngine.ctx) {
                currentAudioEngine.ctx.close();
            }
        } catch (e) {}
        currentAudioEngine = null;
    }

    currentActiveType = null;
    clearButtonHighlights();

    const statusElem = document.getElementById('audioStatusText');
    if (statusElem) {
        statusElem.style.display = 'none';
        statusElem.textContent = '';
    }

    if (showNotify && typeof showNotification === 'function') {
        showNotification('Audio stopped', 'info');
    }
}

function highlightActiveButton(activeType) {
    clearButtonHighlights();
    const btn = document.getElementById(`sound-btn-${activeType}`);
    if (btn) {
        btn.style.border = '2px solid var(--primary)';
        btn.style.background = 'var(--primary-light)';
        btn.style.fontWeight = '700';
    }
}

function clearButtonHighlights() {
    Object.keys(SOUND_LABELS).forEach(type => {
        const btn = document.getElementById(`sound-btn-${type}`);
        if (btn) {
            btn.style.border = '';
            btn.style.background = '';
            btn.style.fontWeight = '';
        }
    });
}

function startBreathing() {
    if (breathingActive) return;
    breathingActive = true;
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    
    let phase = 0;
    let count = 0;
    
    const breathingCycle = () => {
        if (!breathingActive) return;
        switch(phase) {
            case 0:
                if (text) text.textContent = `Inhale... ${4 - count}`;
                if (circle) circle.style.transform = `scale(${1 + count * 0.2})`;
                count++;
                if (count > 4) { phase = 1; count = 0; }
                break;
            case 1:
                if (text) text.textContent = `Hold... ${7 - count}`;
                count++;
                if (count > 7) { phase = 2; count = 0; }
                break;
            case 2:
                if (text) text.textContent = `Exhale... ${8 - count}`;
                if (circle) circle.style.transform = `scale(${1.8 - count * 0.1})`;
                count++;
                if (count > 8) { phase = 0; count = 0; }
                break;
        }
        setTimeout(breathingCycle, 1000);
    };
    
    if (circle) {
        circle.textContent = 'Stop';
        circle.onclick = stopBreathing;
    }
    breathingCycle();
}

function stopBreathing() {
    breathingActive = false;
    const circle = document.getElementById('breathingCircle');
    const text = document.getElementById('breathingText');
    if (circle) {
        circle.textContent = 'Start';
        circle.style.transform = 'scale(1)';
        circle.onclick = startBreathing;
    }
    if (text) text.textContent = 'Click to begin 4-7-8 breathing';
}

document.addEventListener('DOMContentLoaded', function() {
    fetchSleepLogs();
});