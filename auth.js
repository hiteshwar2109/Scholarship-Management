// Mock user database (in real app, this will be on backend)
const users = JSON.parse(localStorage.getItem('scholartrack_users')) || [
    {
        id: 1,
        name: 'Admin User',
        email: 'admin@scholartrack.com',
        password: 'admin123',
        role: 'admin',
        phone: '9876543210'
    }
];

// Current user session
let currentUser = JSON.parse(localStorage.getItem('current_user')) || null;

// Debug function to check users
function debugUsers() {
    const users = JSON.parse(localStorage.getItem('scholartrack_users')) || [];
    console.log('All users in system:', users);
    
    const adminUser = users.find(u => u.role === 'admin');
    console.log('Admin user found:', adminUser);
}

// Reset and recreate admin user (add this to auth.js)
function resetAdminUser() {
    const defaultUsers = [
        {
            id: 1,
            name: 'Admin User',
            email: 'admin@scholartrack.com',
            password: 'admin123',
            role: 'admin',
            phone: '9876543210'
        }
    ];
    
    localStorage.setItem('scholartrack_users', JSON.stringify(defaultUsers));
    localStorage.removeItem('current_user');
    console.log('Admin user reset complete');
    alert('Admin user has been reset. Please refresh the page.');
}

// Uncomment the line below if you need to reset the admin user
// resetAdminUser();

// Check if user is already logged in
if (currentUser && window.location.pathname.endsWith('index.html')) {
    window.location.href = 'dashboard.html';
}

// Login Form Handler - FIXED VERSION
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const userType = document.getElementById('user-type').value;
        
        console.log('Login attempt:', { email, password, userType });
        
        const user = users.find(u => u.email === email && u.password === password);
        
        console.log('Found user:', user);
        
        if (user) {
            if (user.role === userType) {
                currentUser = user;
                localStorage.setItem('current_user', JSON.stringify(currentUser));
                console.log('Login successful, redirecting to dashboard...');
                window.location.href = 'dashboard.html';
            } else {
                showMessage('login-message', `This account is registered as ${user.role}, but you selected ${userType}. Please select the correct role.`, 'error');
            }
        } else {
            showMessage('login-message', 'Invalid email or password!', 'error');
        }
    });
}

// Registration Form Handler
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const phone = document.getElementById('reg-phone').value;
        
        // Check if user already exists
        if (users.find(u => u.email === email)) {
            showMessage('register-message', 'User already exists with this email!', 'error');
            return;
        }
        
        // Create new user
        const newUser = {
            id: users.length + 1,
            name,
            email,
            password,
            phone,
            role: 'student'
        };
        
        users.push(newUser);
        localStorage.setItem('scholartrack_users', JSON.stringify(users));
        
        showMessage('register-message', 'Registration successful! Please login.', 'success');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 2000);
    });
}

function showMessage(elementId, message, type) {
    const element = document.getElementById(elementId);
    element.textContent = message;
    element.className = `message ${type}`;
}

// Debug on load
debugUsers();