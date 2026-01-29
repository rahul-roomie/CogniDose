// ===========================
// REMINDER MANAGER
// ===========================

class ReminderManager {
    constructor() {
        this.currentReminder = null;
        this.reminderIntervals = [];
        this.setupReminders();
        this.requestNotificationPermission();
    }

    requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    console.log('Notification permission granted');
                }
            });
        }
    }

    setupReminders() {
        // Clear existing intervals
        this.reminderIntervals.forEach(interval => clearInterval(interval));
        this.reminderIntervals = [];

        // Check every minute for medicine reminders
        const checkInterval = setInterval(() => {
            this.checkReminders();
        }, 60000); // Check every minute

        this.reminderIntervals.push(checkInterval);

        // Initial check
        this.checkReminders();
    }

    checkReminders() {
        const now = new Date();
        const currentDay = now.getDay();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        // Get medicines for current time
        const dueMedicines = medicineManager.medicines.filter(med => 
            med.active && 
            med.days.includes(currentDay) &&
            med.time === currentTime
        );

        // Check if already taken/skipped today
        const today = now.toISOString().split('T')[0];
        
        dueMedicines.forEach(medicine => {
            const alreadyRecorded = medicineManager.medicineHistory.find(h =>
                h.medicineId === medicine.id &&
                h.date === today &&
                h.time === medicine.time
            );

            if (!alreadyRecorded) {
                this.triggerReminder(medicine);
            }
        });
    }

    triggerReminder(medicine) {
        this.currentReminder = medicine;

        // Show reminder alert screen
        this.showReminderAlert(medicine);

        // Play notification sound
        this.playNotificationSound();

        // Show browser notification
        this.showBrowserNotification(medicine);

        // Voice prompt
        voiceManager.speak(`It is time to take your medicine. ${medicine.name}, ${medicine.dosage}.`);

        // Vibrate if supported
        if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200]);
        }

        // Set timeout for missed dose (5 minutes)
        setTimeout(() => {
            if (this.currentReminder && this.currentReminder.id === medicine.id) {
                this.handleMissedDose(medicine);
            }
        }, 5 * 60 * 1000); // 5 minutes
    }

    showReminderAlert(medicine) {
        document.getElementById('reminder-med-name').textContent = medicine.name;
        document.getElementById('reminder-med-time').textContent = formatTime(medicine.time);
        document.getElementById('reminder-med-dosage').textContent = medicine.dosage;
        document.getElementById('reminder-med-instructions').textContent = medicine.instructions;

        app.showScreen('reminder-alert-screen');
    }

    playNotificationSound() {
        // Create audio context for notification sound
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);

            oscillator.frequency.value = 800;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    showBrowserNotification(medicine) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification('Medicine Reminder', {
                body: `Time to take ${medicine.name} - ${medicine.dosage}`,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: `medicine-${medicine.id}`,
                requireInteraction: true,
                vibrate: [200, 100, 200]
            });

            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        }
    }

    handleMissedDose(medicine) {
        // Check if user hasn't responded
        const today = new Date().toISOString().split('T')[0];
        const alreadyRecorded = medicineManager.medicineHistory.find(h =>
            h.medicineId === medicine.id &&
            h.date === today &&
            h.time === medicine.time
        );

        if (!alreadyRecorded) {
            // Mark as missed
            const historyEntry = {
                id: Date.now(),
                medicineId: medicine.id,
                medicineName: medicine.name,
                date: today,
                time: medicine.time,
                status: 'skipped',
                timestamp: new Date().toISOString(),
                autoMissed: true
            };

            medicineManager.medicineHistory.push(historyEntry);
            medicineManager.saveHistory();

            // Notify caregiver
            caregiverManager.notifyMissedDose(medicine);

            // Voice reminder
            voiceManager.speak(`You have missed your ${medicine.name}. Please take it as soon as possible.`);

            // Update UI
            medicineManager.loadTodaySchedule();
            caregiverManager.updateStats();

            showNotification(
                'Missed Dose',
                `You missed ${medicine.name}. Your caregiver has been notified.`,
                'warning'
            );
        }

        this.currentReminder = null;
    }

    dismissReminder() {
        this.currentReminder = null;
        app.showScreen('home-screen');
    }
}

// Initialize reminder manager
const reminderManager = new ReminderManager();
