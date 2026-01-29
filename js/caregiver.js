// ===========================
// CAREGIVER MANAGER
// ===========================

class CaregiverManager {
    constructor() {
        this.alerts = this.loadAlerts();
    }

    loadAlerts() {
        const saved = localStorage.getItem('caregiverAlerts');
        return saved ? JSON.parse(saved) : [];
    }

    saveAlerts() {
        localStorage.setItem('caregiverAlerts', JSON.stringify(this.alerts));
    }

    loadDashboard() {
        this.updateWelcomeMessage();
        this.updateStats();
        this.loadPatientList();
        this.loadAlerts();
    }

    updateWelcomeMessage() {
        if (app.currentUser) {
            const welcomeElement = document.getElementById('caregiver-welcome');
            if (welcomeElement) {
                welcomeElement.textContent = `Welcome, ${app.currentUser.name}!`;
            }
        }
    }

    updateStats() {
        const stats = medicineManager.getTodayStats();
        
        document.getElementById('stat-taken').textContent = stats.taken;
        document.getElementById('stat-missed').textContent = stats.missed;
        document.getElementById('stat-adherence').textContent = `${stats.adherence}%`;
    }

    loadPatientList() {
        const patientListContainer = document.getElementById('patient-list');
        
        // Demo patient (in real app, would fetch from backend)
        const patient = {
            id: 1,
            name: 'John Doe',
            age: 72,
            lastActive: new Date().toISOString()
        };

        const stats = medicineManager.getTodayStats();

        patientListContainer.innerHTML = `
            <div class="patient-card">
                <div class="patient-info">
                    <h4>${patient.name}</h4>
                    <p>Age: ${patient.age} • Last active: ${this.formatLastActive(patient.lastActive)}</p>
                </div>
                <div class="patient-stats">
                    <span class="badge badge-success">${stats.taken} taken</span>
                    <span class="badge badge-danger">${stats.missed} missed</span>
                    <span class="badge badge-info">${stats.adherence}% adherence</span>
                </div>
            </div>
        `;

        // Add CSS for badges
        this.addBadgeStyles();
    }

    loadAlerts() {
        const alertsContainer = document.getElementById('alerts-list');
        
        // Get recent alerts
        const recentAlerts = this.alerts
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 10);

        if (recentAlerts.length === 0) {
            alertsContainer.innerHTML = `
                <p style="text-align: center; color: #666; padding: 20px;">
                    No recent alerts
                </p>
            `;
            return;
        }

        alertsContainer.innerHTML = recentAlerts.map(alert => `
            <div class="alert-item">
                <h4><i class="fas fa-exclamation-triangle"></i> ${alert.title}</h4>
                <p>${alert.message}</p>
                <p style="font-size: 14px; color: #999; margin-top: 8px;">
                    ${this.formatTimestamp(alert.timestamp)}
                </p>
            </div>
        `).join('');
    }

    notifyMissedDose(medicine) {
        const alert = {
            id: Date.now(),
            title: 'Missed Dose Alert',
            message: `Patient missed ${medicine.name} (${medicine.dosage}) scheduled at ${formatTime(medicine.time)}`,
            medicineId: medicine.id,
            medicineName: medicine.name,
            timestamp: new Date().toISOString(),
            read: false
        };

        this.alerts.push(alert);
        this.saveAlerts();

        // If caregiver is viewing dashboard, update it
        if (app.currentScreen === 'caregiver-screen') {
            this.loadAlerts();
            this.updateStats();
        }

        // Send browser notification to caregiver
        this.sendCaregiverNotification(alert);
    }

    sendCaregiverNotification(alert) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('MediCare - Caregiver Alert', {
                body: alert.message,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: `caregiver-alert-${alert.id}`,
                requireInteraction: true
            });
        }
    }

    formatLastActive(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMinutes = Math.floor((now - date) / (1000 * 60));

        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        
        const diffHours = Math.floor(diffMinutes / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        
        const diffDays = Math.floor(diffHours / 24);
        return `${diffDays}d ago`;
    }

    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    addBadgeStyles() {
        if (!document.getElementById('badge-styles')) {
            const style = document.createElement('style');
            style.id = 'badge-styles';
            style.textContent = `
                .patient-stats {
                    display: flex;
                    gap: 8px;
                    flex-wrap: wrap;
                }
                
                .badge {
                    padding: 4px 12px;
                    border-radius: 12px;
                    font-size: 14px;
                    font-weight: 600;
                    display: inline-block;
                }
                
                .badge-success {
                    background: #d4edda;
                    color: #155724;
                }
                
                .badge-danger {
                    background: #f8d7da;
                    color: #721c24;
                }
                
                .badge-info {
                    background: #d1ecf1;
                    color: #0c5460;
                }
                
                .patient-card {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 16px;
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Generate adherence report
    generateReport() {
        const stats = medicineManager.getTodayStats();
        const history = medicineManager.medicineHistory;
        
        // Get last 7 days
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            last7Days.push(date.toISOString().split('T')[0]);
        }

        const weeklyStats = last7Days.map(date => {
            const dayHistory = history.filter(h => h.date === date);
            const taken = dayHistory.filter(h => h.status === 'taken').length;
            const missed = dayHistory.filter(h => h.status === 'skipped').length;
            return { date, taken, missed };
        });

        return {
            today: stats,
            weekly: weeklyStats
        };
    }
}

// Initialize caregiver manager
const caregiverManager = new CaregiverManager();
