// ===========================
// AUTHENTICATION MANAGER
// ===========================

class AuthManager {
    constructor() {
        this.users = this.loadUsers();
        this.initEventListeners();
    }

    initEventListeners() {
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        // Login form
        document.getElementById('login-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('register-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });
    }

    switchTab(tab) {
        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

        // Update forms
        document.querySelectorAll('.auth-form').forEach(form => {
            form.classList.remove('active');
        });
        document.getElementById(`${tab}-form`).classList.add('active');
    }

    handleLogin() {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;
        const role = document.querySelector('input[name="login-role"]:checked').value;

        // Validate
        if (!email || !password) {
            showNotification('Error', 'Please fill in all fields', 'error');
            return;
        }

        // Find user
        const user = this.users.find(u => 
            u.email === email && u.password === password && u.role === role
        );

        if (user) {
            // Success
            this.loginUser(user);
        } else {
            showNotification('Error', 'Invalid credentials or role', 'error');
        }
    }

    handleRegister() {
        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const role = document.querySelector('input[name="register-role"]:checked').value;

        // Validate
        if (!name || !email || !password) {
            showNotification('Error', 'Please fill in all fields', 'error');
            return;
        }

        // Check if user exists
        if (this.users.find(u => u.email === email)) {
            showNotification('Error', 'User already exists', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            role,
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveUsers();

        showNotification('Success', 'Registration successful! Please login.', 'success');
        this.switchTab('login');

        // Clear form
        document.getElementById('register-form').reset();
    }

    loginUser(user) {
        // Save current user
        const userSession = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        localStorage.setItem('currentUser', JSON.stringify(userSession));
        app.currentUser = userSession;

        // Navigate based on role
        if (user.role === 'caregiver') {
            app.showScreen('caregiver-screen');
            caregiverManager.loadDashboard();
            voiceManager.speak(`Welcome back, ${user.name}. Caregiver dashboard loaded.`);
        } else {
            app.showScreen('home-screen');
            app.loadHomeDashboard();
            voiceManager.speak(`Welcome back, ${user.name}. Your medicine schedule is ready.`);
        }

        showNotification('Success', `Welcome back, ${user.name}!`, 'success');
    }

    loadUsers() {
        const saved = localStorage.getItem('users');
        if (saved) {
            return JSON.parse(saved);
        }

        // Create demo users
        const demoUsers = [
            {
                id: 1,
                name: 'John Doe',
                email: 'patient@demo.com',
                password: 'demo123',
                role: 'elderly',
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Sarah Smith',
                email: 'caregiver@demo.com',
                password: 'demo123',
                role: 'caregiver',
                createdAt: new Date().toISOString()
            }
        ];

        this.saveUsers(demoUsers);
        return demoUsers;
    }

    saveUsers(users = this.users) {
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Initialize auth manager
const authManager = new AuthManager();
