document.addEventListener('DOMContentLoaded', function() {
    loadUserProfile();

    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', updateProfileInfo);
    }

    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', updatePassword);
    }
});

async function loadUserProfile() {
    try {
        const res = await fetch('/api/profile');
        const data = await res.json();
        if (data.success && data.profile) {
            const p = data.profile;
            document.getElementById('profFName').value = p.firstName || '';
            document.getElementById('profLName').value = p.lastName || '';
            document.getElementById('profEmail').value = p.email || '';
            document.getElementById('profPhone').value = p.phone || '';
            document.getElementById('profGender').value = p.gender || '';
            document.getElementById('profBio').value = p.bio || '';
            
            if (p.created_at) {
                const date = new Date(p.created_at);
                document.getElementById('accountCreated').textContent = date.toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                });
            }
        }
    } catch (err) {
        console.error('Failed to load profile:', err);
    }
}

async function updateProfileInfo(e) {
    e.preventDefault();
    const firstName = document.getElementById('profFName').value.trim();
    const lastName = document.getElementById('profLName').value.trim();
    const email = document.getElementById('profEmail').value.trim();
    const phone = document.getElementById('profPhone').value.trim();
    const gender = document.getElementById('profGender').value;
    const bio = document.getElementById('profBio').value.trim();

    try {
        const res = await fetch('/api/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, email, phone, gender, bio })
        });
        const data = await res.json();
        if (data.success) {
            showNotification('Profile updated successfully!', 'success');
            loadUserProfile();
        } else {
            showNotification(data.error || 'Failed to update profile', 'error');
        }
    } catch (err) {
        showNotification('Server connection error', 'error');
    }
}

async function updatePassword(e) {
    e.preventDefault();
    const currentPassword = document.getElementById('currPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;

    if (newPassword !== confirmNewPassword) {
        showNotification('New passwords do not match', 'error');
        return;
    }

    try {
        const res = await fetch('/api/profile/password', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword, confirmNewPassword })
        });
        const data = await res.json();
        if (data.success) {
            showNotification('Password updated successfully!', 'success');
            document.getElementById('passwordForm').reset();
        } else {
            showNotification(data.error || 'Failed to update password', 'error');
        }
    } catch (err) {
        showNotification('Server connection error', 'error');
    }
}
