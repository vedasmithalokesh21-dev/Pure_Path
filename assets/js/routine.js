// Routine management functionality
let customRoutine = JSON.parse(localStorage.getItem('customRoutine')) || [];
let notificationsEnabled = localStorage.getItem('notificationsEnabled') === 'true';

// Request notification permission on load
document.addEventListener('DOMContentLoaded', function() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    loadCustomRoutine();
    updateNotificationSettings();
    setupRoutineReminders();
});

function showNotification(title, body, icon = '../logo.jpeg') {
    if ('Notification' in window && Notification.permission === 'granted' && notificationsEnabled) {
        new Notification(title, {
            body: body,
            icon: icon,
            badge: icon
        });
    }
}

function acceptRoutine() {
    const defaultTasks = [
        { time: "07:00", task: "Wake up and freshen up" },
        { time: "07:30", task: "Healthy breakfast" },
        { time: "08:00", task: "Morning exercise or walk" },
        { time: "12:00", task: "Nutritious lunch" },
        { time: "13:00", task: "Quiet time or reading" },
        { time: "14:00", task: "Productive activities" },
        { time: "17:30", task: "Dinner preparation" },
        { time: "18:30", task: "Family time or relaxation" },
        { time: "20:00", task: "Wind down activities" },
        { time: "21:30", task: "Prepare for sleep" }
    ];
    
    customRoutine = [...defaultTasks];
    saveCustomRoutine();
    loadCustomRoutine();
    showNotification("Routine Accepted", "Default routine has been added to your custom schedule!");
}

function resetRoutine() {
    if (confirm('Are you sure you want to clear your entire routine?')) {
        customRoutine = [];
        saveCustomRoutine();
        loadCustomRoutine();
        showNotification("Routine Reset", "Your custom routine has been cleared.");
    }
}

function saveRoutine() {
    if (customRoutine.length === 0) {
        alert('Please add some activities to your routine first!');
        return;
    }
    
    saveCustomRoutine();
    showNotification("Routine Saved", `Your routine with ${customRoutine.length} activities has been saved!`);
}

document.getElementById('custom-routine-form').addEventListener('submit', function(event) {
    event.preventDefault();
    
    const timeInput = document.getElementById('time');
    const taskInput = document.getElementById('task');
    
    const newActivity = {
        time: timeInput.value,
        task: taskInput.value.trim()
    };
    
    // Check for duplicate times
    const existingTime = customRoutine.find(item => item.time === newActivity.time);
    if (existingTime) {
        if (confirm(`You already have an activity at ${newActivity.time}. Replace it?`)) {
            const index = customRoutine.findIndex(item => item.time === newActivity.time);
            customRoutine[index] = newActivity;
        } else {
            return;
        }
    } else {
        customRoutine.push(newActivity);
    }
    
    // Sort by time
    customRoutine.sort((a, b) => a.time.localeCompare(b.time));
    
    saveCustomRoutine();
    loadCustomRoutine();
    
    // Clear form
    timeInput.value = '';
    taskInput.value = '';
    
    showNotification("Activity Added", `${newActivity.task} scheduled for ${formatTime(newActivity.time)}`);
});

function loadCustomRoutine() {
    const container = document.getElementById('custom-routine-list');
    
    if (customRoutine.length === 0) {
        container.innerHTML = `
            <p style="text-align: center; color: #718096; font-style: italic; margin-top: 2rem;">
                No activities added yet. Create your personalized routine!
            </p>
        `;
        return;
    }
    
    container.innerHTML = customRoutine.map((item, index) => `
        <div class="custom-routine-item">
            <span class="time">${formatTime(item.time)}</span>
            <span class="task">${item.task}</span>
            <button class="delete-btn" onclick="removeActivity(${index})">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
}

function removeActivity(index) {
    const activity = customRoutine[index];
    customRoutine.splice(index, 1);
    saveCustomRoutine();
    loadCustomRoutine();
    showNotification("Activity Removed", `${activity.task} has been removed from your routine`);
}

function saveCustomRoutine() {
    localStorage.setItem('customRoutine', JSON.stringify(customRoutine));
}

function formatTime(time24) {
    const [hours, minutes] = time24.split(':');
    const hour12 = hours % 12 || 12;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    return `${hour12}:${minutes} ${ampm}`;
}

function toggleNotifications() {
    notificationsEnabled = document.getElementById('enableNotifications').checked;
    localStorage.setItem('notificationsEnabled', notificationsEnabled);
    
    if (notificationsEnabled && 'Notification' in window && Notification.permission !== 'granted') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                showNotification("Notifications Enabled", "You'll receive reminders for your routine activities!");
            }
        });
    }
}

function updateNotificationSettings() {
    document.getElementById('enableNotifications').checked = notificationsEnabled;
}

function setupRoutineReminders() {
    if (!notificationsEnabled) return;
    
    const now = new Date();
    const reminderMinutes = parseInt(document.getElementById('reminderInterval').value);
    
    customRoutine.forEach(activity => {
        const [hours, minutes] = activity.time.split(':');
        const activityTime = new Date();
        activityTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        
        // Set reminder time
        const reminderTime = new Date(activityTime.getTime() - (reminderMinutes * 60 * 1000));
        
        if (reminderTime > now) {
            const timeUntilReminder = reminderTime.getTime() - now.getTime();
            setTimeout(() => {
                showNotification(
                    "Routine Reminder",
                    `${activity.task} is coming up in ${reminderMinutes} minutes!`
                );
            }, timeUntilReminder);
        }
    });
}