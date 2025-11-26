/**
 * Data Science Department Resource Hub
 * Authentication JavaScript - Login and Registration
 */

function handleRegister() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('regName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value;
        const confirmPassword = document.getElementById('regConfirmPassword').value;
        const role = document.getElementById('regRole').value;
        
        if (!name || !email || !username || !password || !role) {
            showToast('Please fill in all fields', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        
        if (registerUser(name, email, username, password, role)) {
            showToast('Registration successful! Redirecting to login...', 'success');
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        } else {
            showToast('Email or username already exists', 'error');
        }
    });
}

function handleLogin() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const emailOrUsername = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;
        const rememberMe = document.getElementById('rememberMe')?.checked || false;
        
        if (!emailOrUsername || !password) {
            showToast('Please enter email/username and password', 'error');
            return;
        }
        
        if (loginUser(emailOrUsername, password, rememberMe)) {
            showToast('Login successful! Redirecting...', 'success');
            setTimeout(() => {
                const redirect = new URLSearchParams(window.location.search).get('redirect');
                window.location.href = redirect || 'index.html';
            }, 1000);
        } else {
            showToast('Invalid email/username or password', 'error');
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;
    
    if (path.includes('register.html')) {
        handleRegister();
    } else if (path.includes('login.html')) {
        handleLogin();
    }
    
    if (path.includes('login.html') || path.includes('register.html')) {
        const user = getCurrentUser();
        if (user) {
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        }
    }
});

