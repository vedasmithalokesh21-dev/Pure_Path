// Request permission for notifications
if ('Notification' in window && Notification.permission !== "granted") {
    Notification.requestPermission();
}

function showNotification(title, body) {
    if ('Notification' in window && Notification.permission === "granted") {
        new Notification(title, {
            body: body,
            icon: "logo.jpeg"
        });
    }
}

async function fetchRoutine() {
    try {
        const res = await fetch('api/routine.php');
        const data = await res.json();
        if (data.success) {
            const customRoutineList = document.getElementById('custom-routine-list');
            if (customRoutineList) {
                customRoutineList.innerHTML = '';
                data.tasks.forEach(task => {
                    const listItem = document.createElement('li');
                    listItem.textContent = `${task.time} - ${task.task}`;
                    customRoutineList.appendChild(listItem);
                });
            }
        }
    } catch (e) {
        console.warn('API error:', e);
    }
}

async function acceptRoutine() {
    try {
        const res = await fetch('api/routine.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'acceptDefault' })
        });
        const data = await res.json();
        if (data.success) {
            showNotification("Routine Accepted", "You have accepted the default daily routine.");
            fetchRoutine();
        }
    } catch (e) {
        console.error(e);
    }
}

async function resetRoutine() {
    try {
        const res = await fetch('api/routine.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reset' })
        });
        const data = await res.json();
        if (data.success) {
            showNotification("Routine Reset", "Your routine has been reset to default.");
            fetchRoutine();
        }
    } catch (e) {
        console.error(e);
    }
}

const formElem = document.getElementById('custom-routine-form');
if (formElem) {
    formElem.addEventListener('submit', async function(event) {
        event.preventDefault();
        const taskTime = document.getElementById('time').value;
        const taskDescription = document.getElementById('task').value;

        try {
            const res = await fetch('api/routine.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'add', time: taskTime, task: taskDescription })
            });
            const data = await res.json();
            if (data.success) {
                showNotification("New Task Added", `${taskDescription} at ${taskTime}`);
                fetchRoutine();
            }
        } catch (e) {
            console.error(e);
        }
    });
}

document.addEventListener('DOMContentLoaded', fetchRoutine);
