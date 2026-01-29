// ===========================
// MAIN APP INITIALIZATION
// ===========================

class MediCareApp {
    constructor() {
        this.currentScreen = null;
        this.currentUser = null;
        this.init();
    }

    init() {
        // Initialize the app
        this.showSplashScreen();
        
        // Check for saved session
        setTimeout(() => {
            this.checkSession();
        }, 2000);
    }

    showSplashScreen() {
        this.showScreen('splash-screen');
    }

    checkSession() {
        const savedUser = localStorage.getItem('currentUser');
        
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            
            if (this.currentUser.role === 'caregiver') {
                this.showScreen('caregiver-screen');
                caregiverManager.loadDashboard();
            } else {
                this.showScreen('home-screen');
                this.loadHomeDashboard();
            }
        } else {
            this.showScreen('login-screen');
        }
    }

    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Show target screen
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenId;
        }
    }

    loadHomeDashboard() {
        this.updateWelcomeMessage();
        this.updateCurrentTime();
        medicineManager.loadNextMedicine();
        medicineManager.loadTodaySchedule();
        
        // Update time every minute
        setInterval(() => this.updateCurrentTime(), 60000);
    }

    updateWelcomeMessage() {
        if (this.currentUser) {
            document.getElementById('welcome-text').textContent = 
                `Welcome, ${this.currentUser.name}!`;
        }
    }

    updateCurrentTime() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    logout() {
        if (confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('currentUser');
            this.currentUser = null;
            this.showScreen('login-screen');
            voiceManager.speak('You have been logged out. Goodbye!');
        }
    }
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function getTimeUntil(timeString) {
    const now = new Date();
    const [hours, minutes] = timeString.split(':');
    const targetTime = new Date();
    targetTime.setHours(parseInt(hours), parseInt(minutes), 0);
    
    if (targetTime < now) {
        targetTime.setDate(targetTime.getDate() + 1);
    }
    
    const diff = targetTime - now;
    const hoursUntil = Math.floor(diff / (1000 * 60 * 60));
    const minutesUntil = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hoursUntil > 0) {
        return `in ${hoursUntil}h ${minutesUntil}m`;
    } else {
        return `in ${minutesUntil}m`;
    }
}

function showNotification(title, message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: white;
        padding: 20px;
        border-radius: 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease-out;
    `;
    
    notification.innerHTML = `
        <h4 style="margin: 0 0 8px 0; font-size: 18px;">${title}</h4>
        <p style="margin: 0; color: #666;">${message}</p>
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 5 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

// ===========================
// EVENT LISTENERS
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize app
    window.app = new MediCareApp();
    
    // Logout buttons
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        app.logout();
    });
    
    document.getElementById('caregiver-logout-btn')?.addEventListener('click', () => {
        app.logout();
    });
    
    // View details button
    document.getElementById('view-details-btn')?.addEventListener('click', () => {
        const nextMed = medicineManager.getNextMedicine();
        if (nextMed) {
            medicineManager.showMedicineDetail(nextMed);
        }
    });
    
    // Back from detail button
    document.getElementById('back-from-detail-btn')?.addEventListener('click', () => {
        app.showScreen('home-screen');
    });
    
    // Medicine action buttons
    document.getElementById('medicine-taken-btn')?.addEventListener('click', () => {
        medicineManager.markMedicineTaken();
    });
    
    document.getElementById('medicine-skipped-btn')?.addEventListener('click', () => {
        medicineManager.markMedicineSkipped();
    });
    
    // View medicine detail from reminder
    document.getElementById('view-medicine-detail-btn')?.addEventListener('click', () => {
        const currentReminder = reminderManager.currentReminder;
        if (currentReminder) {
            app.showScreen('medicine-detail-screen');
            medicineManager.showMedicineDetail(currentReminder);
        }
    });
    
    // Add medicine button
    document.getElementById('add-medicine-btn')?.addEventListener('click', () => {
        document.getElementById('add-medicine-modal').classList.add('active');
    });
    
    // Close modal buttons
    document.querySelectorAll('.close-modal, .cancel-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            document.getElementById('add-medicine-modal').classList.remove('active');
        });
    });
    
    // Add medicine form
    document.getElementById('add-medicine-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        medicineManager.addMedicine();
    });
    
    // View history button
    document.getElementById('view-history-btn')?.addEventListener('click', () => {
        showNotification('History', 'Medicine history feature coming soon!', 'info');
    });
});

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
