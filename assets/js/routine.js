let customRoutine = [];
let notificationsEnabled = localStorage.getItem('notificationsEnabled') === 'true';
let reminderTimerInterval = null;

document.addEventListener('DOMContentLoaded', function() {
    fetchRoutine();
    updateNotificationSettings();
    bindNotificationControls();
    
    if (reminderTimerInterval) clearInterval(reminderTimerInterval);
    reminderTimerInterval = setInterval(checkAndTriggerReminders, 30000);
});

async function fetchRoutine() {
    try {
        const res = await fetch('/api/routine');
        const data = await res.json();
        if (data.success) {
            customRoutine = data.tasks || [];
            loadCustomRoutine();
            checkAndTriggerReminders();
        }
    } catch (err) {
        console.warn('Backend connection error for routine:', err);
    }
}

function bindNotificationControls() {
    const chk = document.getElementById('enableNotifications');
    const intervalElem = document.getElementById('reminderInterval');
    
    if (chk) {
        chk.addEventListener('change', async function() {
            notificationsEnabled = this.checked;
            localStorage.setItem('notificationsEnabled', notificationsEnabled);
            
            if (notificationsEnabled && 'Notification' in window) {
                if (Notification.permission === 'default') {
                    await Notification.requestPermission();
                }
            }
            updatePermissionWarning();
            checkAndTriggerReminders();
        });
    }
    
    if (intervalElem) {
        intervalElem.addEventListener('change', function() {
            localStorage.setItem('reminderInterval', this.value);
            checkAndTriggerReminders();
        });
    }
}

function updateNotificationSettings() {
    const chk = document.getElementById('enableNotifications');
    const intervalElem = document.getElementById('reminderInterval');
    
    if (chk) chk.checked = notificationsEnabled;
    const savedInterval = localStorage.getItem('reminderInterval');
    if (intervalElem && savedInterval) {
        intervalElem.value = savedInterval;
    }
    updatePermissionWarning();
}

function updatePermissionWarning() {
    const warningElem = document.getElementById('notification-perm-warning');
    if (!warningElem) return;
    
    if (notificationsEnabled && 'Notification' in window && Notification.permission === 'denied') {
        warningElem.style.display = 'block';
    } else {
        warningElem.style.display = 'none';
    }
}

function checkAndTriggerReminders() {
    if (!notificationsEnabled) return;
    
    const warningElem = document.getElementById('notification-perm-warning');
    if ('Notification' in window && Notification.permission === 'denied') {
        if (warningElem) warningElem.style.display = 'block';
        return;
    } else if (warningElem) {
        warningElem.style.display = 'none';
    }
    
    const now = new Date();
    const intervalElem = document.getElementById('reminderInterval');
    const reminderMinutes = intervalElem ? parseInt(intervalElem.value, 10) : 10;
    
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    customRoutine.forEach(activity => {
        if (!activity || !activity.time || !activity.time.includes(':')) return;
        
        const [hrs, mins] = activity.time.split(':').map(Number);
        if (isNaN(hrs) || isNaN(mins)) return;
        
        const activityDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hrs, mins, 0, 0);
        const reminderDate = new Date(activityDate.getTime() - (reminderMinutes * 60 * 1000));
        
        const timeDiffMs = now.getTime() - reminderDate.getTime();
        // Trigger if current time is at/past reminderDate, within a 2-minute window
        const isTimeMatch = timeDiffMs >= 0 && timeDiffMs < (2 * 60 * 1000);
        
        if (isTimeMatch) {
            const storageKey = `purepath_reminder_${todayStr}_${activity.id || activity.time}_${reminderMinutes}`;
            if (!localStorage.getItem(storageKey)) {
                localStorage.setItem(storageKey, 'triggered');
                triggerBrowserNotification(
                    "Pure Path Reminder",
                    `${activity.task} starts in ${reminderMinutes} minutes.`
                );
            }
        }
    });
}

function testNotificationAlert() {
    const intervalElem = document.getElementById('reminderInterval');
    const reminderMinutes = intervalElem ? parseInt(intervalElem.value, 10) : 10;
    triggerBrowserNotification(
        "Pure Path Reminder",
        `Sample Routine Task starts in ${reminderMinutes} minutes.`
    );
}

function triggerBrowserNotification(title, body, icon = '../logo.jpeg') {
    // 1. Show In-App Visual Toast Notification
    if (typeof window.showNotification === 'function') {
        window.showNotification(`🔔 ${title}: ${body}`, 'info');
    }
    
    // 2. Show Native OS Browser Desktop Notification
    if ('Notification' in window) {
        if (Notification.permission === 'granted' && notificationsEnabled) {
            try {
                const notif = new Notification(title, {
                    body: body,
                    icon: icon,
                    requireInteraction: true
                });
                notif.onclick = function() { window.focus(); };
            } catch (e) {
                console.warn('Native Browser Notification failed:', e);
            }
        } else if (Notification.permission === 'default' && notificationsEnabled) {
            Notification.requestPermission().then(perm => {
                if (perm === 'granted') {
                    new Notification(title, { body: body, icon: icon });
                }
            });
        }
    }
}

async function acceptRoutine() {
    try {
        const res = await fetch('/api/routine', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'acceptDefault' })
        });
        const data = await res.json();
        if (data.success) {
            fetchRoutine();
            if (typeof triggerBrowserNotification === 'function') triggerBrowserNotification("Routine Accepted", "Default routine loaded!");
        }
    } catch (e) {
        console.error('Accept routine error:', e);
    }
}

async function resetRoutine() {
    if (confirm('Are you sure you want to clear your routine?')) {
        try {
            const res = await fetch('/api/routine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'reset' })
            });
            const data = await res.json();
            if (data.success) {
                fetchRoutine();
                if (typeof triggerBrowserNotification === 'function') triggerBrowserNotification("Routine Cleared", "Your routine has been reset.");
            }
        } catch (e) {
            console.error('Reset routine error:', e);
        }
    }
}

const form = document.getElementById('custom-routine-form');
const timeInputElem = document.getElementById('time');
const timePreviewElem = document.getElementById('time-display-preview');

if (timeInputElem) {
    timeInputElem.addEventListener('input', function() {
        let val = this.value;
        if (val && val.includes('--')) {
            val = val.replace(/--/g, '').trim();
            this.value = val;
        }
        if (val && val.includes(':')) {
            if (timePreviewElem) {
                timePreviewElem.textContent = `Selected: ${formatTime(val)}`;
                timePreviewElem.style.display = 'block';
            }
        } else if (timePreviewElem) {
            timePreviewElem.style.display = 'none';
        }
    });
}

if (form) {
    form.addEventListener('submit', async function(event) {
        event.preventDefault();
        
        const timeInput = document.getElementById('time');
        const taskInput = document.getElementById('task');
        
        let time = timeInput ? timeInput.value : '';
        const task = taskInput ? taskInput.value.trim() : '';

        if (time) {
            time = time.replace(/--/g, '').trim();
            if (time.includes(' ')) {
                time = time.split(' ')[0];
            }
        }
        
        if (!time || !task) return;
        
        try {
            const res = await fetch('/api/routine', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'add', time, task })
            });
            const data = await res.json();
            if (data.success) {
                if (timeInput) timeInput.value = '';
                if (taskInput) taskInput.value = '';
                if (timePreviewElem) timePreviewElem.style.display = 'none';
                fetchRoutine();
                if (typeof triggerBrowserNotification === 'function') triggerBrowserNotification("Activity Added", `${task} scheduled`);
            }
        } catch (e) {
            console.error('Add routine item error:', e);
        }
    });
}

function loadCustomRoutine() {
    const container = document.getElementById('custom-routine-list');
    if (!container) return;
    
    if (customRoutine.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; color: #718096; font-style: italic; margin-top: 2rem;">
                No activities added yet. Create your personalized routine!
            </p>
        `;
        return;
    }
    
    container.innerHTML = customRoutine.map((item) => `
        <div class="custom-routine-item" style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem; margin: 0.5rem 0; background: rgba(102, 126, 234, 0.05); border-radius: 8px;">
            <input type="checkbox" ${item.completed ? 'checked' : ''} onchange="toggleTask(${item.id}, this.checked)" style="transform: scale(1.3); margin-right: 0.75rem; cursor: pointer;">
            <span class="time" style="font-weight: bold; color: #667eea;">${formatTime(item.time)}</span>
            <span class="task" style="flex: 1; margin: 0 1rem; ${item.completed ? 'text-decoration: line-through; opacity: 0.6;' : ''}">${escapeHtml(item.task)}</span>
            <button class="delete-btn" onclick="removeActivity(${item.id})" style="background: #e53e3e; color: white; border: none; padding: 0.35rem 0.65rem; border-radius: 4px; cursor: pointer;">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

async function toggleTask(id, completed) {
    try {
        await fetch('/api/routine/toggle', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, completed })
        });
        fetchRoutine();
    } catch (err) {
        console.error('Toggle task error:', err);
    }
}

async function removeActivity(id) {
    try {
        const res = await fetch('/api/routine', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        const data = await res.json();
        if (data.success) {
            fetchRoutine();
            if (typeof triggerBrowserNotification === 'function') triggerBrowserNotification("Activity Removed", "Task deleted");
        }
    } catch (e) {
        console.error('Remove activity error:', e);
    }
}

function formatTime(time24) {
    if (!time24 || !time24.includes(':')) return time24;
    const [hours, minutes] = time24.split(':');
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
}