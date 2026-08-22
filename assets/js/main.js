// Main JavaScript Functionality & Auth Navigation Handler
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication and update navigation
    checkGlobalAuth();
    
    // Initialize mobile hamburger toggle if exists or inject
    setupMobileNav();
});

async function checkGlobalAuth() {
    const isProtectedPage = isPageProtected();
    try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        
        if (data.success && data.user) {
            currentUser = data.user;
            renderNav(true);
            const path = window.location.pathname.toLowerCase();
            if (path.includes('login.html') || path.endsWith('/login')) {
                window.location.replace(getDashboardUrl());
            }
        } else {
            currentUser = null;
            renderNav(false);
            if (isProtectedPage) {
                window.location.href = getLoginUrl();
            }
        }
    } catch (err) {
        currentUser = null;
        renderNav(false);
        if (isProtectedPage) {
            window.location.href = getLoginUrl();
        }
    }
}

function isPageProtected() {
    const path = window.location.pathname.toLowerCase();
    const protectedRoutes = [
        '/dashboard',
        '/dashboard.html',
        '/pages/ai-assistant.html',
        '/pages/emergency.html',
        '/pages/meal.html',
        '/pages/routine.html',
        '/pages/sleep.html',
        '/pages/stress.html',
        '/pages/water.html',
        '/pages/profile.html',
        '/profile.html'
    ];
    return protectedRoutes.some(route => path.includes(route));
}

function getLoginUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../login.html' : 'login.html';
}

function getHomeUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../index.html' : 'index.html';
}

function getServicesUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../services.html' : 'services.html';
}

function getContactUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../contact.html' : 'contact.html';
}

function getDashboardUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? '../dashboard.html' : 'dashboard.html';
}

function getProfileUrl() {
    const path = window.location.pathname.toLowerCase();
    return path.includes('/pages/') ? 'profile.html' : 'pages/profile.html';
}

function renderNav(isAuth) {
    const navContainer = document.querySelector('.nav-container');
    const navMenu = document.querySelector('.nav-menu');
    if (!navMenu) return;

    const currentPath = window.location.pathname.toLowerCase();

    if (isAuth) {
        navMenu.innerHTML = `
            <li><a href="${getHomeUrl()}" class="${currentPath.endsWith('index.html') || currentPath === '/' ? 'active' : ''}"><i class="fas fa-home"></i> Home</a></li>
            <li><a href="${getDashboardUrl()}" class="${currentPath.includes('dashboard') ? 'active' : ''}"><i class="fas fa-chart-line"></i> Dashboard</a></li>
            <li><a href="${getServicesUrl()}" class="${currentPath.includes('services') ? 'active' : ''}"><i class="fas fa-th-large"></i> Modules</a></li>
            <li><a href="${getProfileUrl()}" class="${currentPath.includes('profile') ? 'active' : ''}"><i class="fas fa-user-circle"></i> Profile</a></li>
            <li><a href="#" onclick="logoutUser(event)" style="color: var(--danger);"><i class="fas fa-sign-out-alt"></i> Logout (${escapeHtml(currentUser.firstName)})</a></li>
        `;
    } else {
        const loginUrl = getLoginUrl();
        navMenu.innerHTML = `
            <li><a href="${getHomeUrl()}" class="${currentPath.endsWith('index.html') || currentPath === '/' ? 'active' : ''}"><i class="fas fa-home"></i> Home</a></li>
            <li><a href="${getServicesUrl()}" class="${currentPath.includes('services') ? 'active' : ''}"><i class="fas fa-heart"></i> Services</a></li>
            <li><a href="${getContactUrl()}" class="${currentPath.includes('contact') ? 'active' : ''}"><i class="fas fa-envelope"></i> Contact</a></li>
            <li><a href="${loginUrl}"><i class="fas fa-sign-in-alt"></i> Login</a></li>
            <li><a href="${loginUrl}" class="btn btn-sm" style="margin-left: 0.25rem;"><i class="fas fa-user-plus"></i> Sign Up Free</a></li>
        `;
    }

    // Ensure mobile toggle is present
    if (navContainer && !navContainer.querySelector('.mobile-toggle')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.className = 'mobile-toggle';
        toggleBtn.setAttribute('aria-label', 'Toggle Navigation Menu');
        toggleBtn.innerHTML = '<i class="fas fa-bars"></i>';
        toggleBtn.onclick = function() {
            navMenu.classList.toggle('open');
            const isOpen = navMenu.classList.contains('open');
            toggleBtn.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        };
        navContainer.appendChild(toggleBtn);
    }
}

function setupMobileNav() {
    // Close nav on click outside
    document.addEventListener('click', function(e) {
        const navMenu = document.querySelector('.nav-menu');
        const toggle = document.querySelector('.mobile-toggle');
        if (navMenu && navMenu.classList.contains('open') && !navMenu.contains(e.target) && !toggle.contains(e.target)) {
            navMenu.classList.remove('open');
            if (toggle) toggle.innerHTML = '<i class="fas fa-bars"></i>';
        }
    });
}

async function logoutUser(e) {
    if (e) e.preventDefault();
    try {
        await fetch('/api/auth/logout', { method: 'POST' });
        showNotification('Logged out successfully', 'success');
        setTimeout(() => {
            window.location.href = getLoginUrl();
        }, 500);
    } catch (err) {
        window.location.href = getLoginUrl();
    }
}

function showNotification(message, type = 'success') {
    const existing = document.querySelectorAll('.global-notification');
    existing.forEach(el => el.remove());

    const notification = document.createElement('div');
    notification.className = `global-notification ${type}`;
    
    let icon = '<i class="fas fa-check-circle"></i>';
    if (type === 'error') icon = '<i class="fas fa-exclamation-circle"></i>';
    if (type === 'info') icon = '<i class="fas fa-info-circle"></i>';
    
    notification.innerHTML = `${icon} <span>${escapeHtml(message)}</span>`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        notification.style.opacity = '0';
        notification.style.transform = 'translateY(-20px) scale(0.95)';
        setTimeout(() => notification.remove(), 300);
    }, 3500);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}