// ===========================
// MEDICINE MANAGER
// ===========================

class MedicineManager {
    constructor() {
        this.medicines = this.loadMedicines();
        this.medicineHistory = this.loadHistory();
        this.currentMedicineId = null;
    }

    loadMedicines() {
        const saved = localStorage.getItem('medicines');
        if (saved) {
            return JSON.parse(saved);
        }

        // Create demo medicines
        const demoMedicines = [
            {
                id: 1,
                name: 'Aspirin',
                time: '08:00',
                dosage: '1 tablet',
                instructions: 'Take after breakfast with water',
                days: [0, 1, 2, 3, 4, 5, 6],
                active: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Vitamin D',
                time: '12:00',
                dosage: '1 capsule',
                instructions: 'Take with lunch',
                days: [0, 1, 2, 3, 4, 5, 6],
                active: true,
                createdAt: new Date().toISOString()
            },
            {
                id: 3,
                name: 'Blood Pressure Medicine',
                time: '20:00',
                dosage: '1 tablet',
                instructions: 'Take after dinner',
                days: [0, 1, 2, 3, 4, 5, 6],
                active: true,
                createdAt: new Date().toISOString()
            }
        ];

        this.saveMedicines(demoMedicines);
        return demoMedicines;
    }

    saveMedicines(medicines = this.medicines) {
        localStorage.setItem('medicines', JSON.stringify(medicines));
    }

    loadHistory() {
        const saved = localStorage.getItem('medicineHistory');
        return saved ? JSON.parse(saved) : [];
    }

    saveHistory() {
        localStorage.setItem('medicineHistory', JSON.stringify(this.medicineHistory));
    }

    addMedicine() {
        const name = document.getElementById('medicine-name').value.trim();
        const time = document.getElementById('medicine-time').value;
        const dosage = document.getElementById('medicine-dosage').value.trim();
        const instructions = document.getElementById('medicine-instructions').value.trim();
        
        // Get selected days
        const dayCheckboxes = document.querySelectorAll('input[name="day"]:checked');
        const days = Array.from(dayCheckboxes).map(cb => parseInt(cb.value));

        if (!name || !time || !dosage) {
            showNotification('Error', 'Please fill in required fields', 'error');
            return;
        }

        if (days.length === 0) {
            showNotification('Error', 'Please select at least one day', 'error');
            return;
        }

        const newMedicine = {
            id: Date.now(),
            name,
            time,
            dosage,
            instructions: instructions || 'No special instructions',
            days,
            active: true,
            createdAt: new Date().toISOString()
        };

        this.medicines.push(newMedicine);
        this.saveMedicines();

        showNotification('Success', `${name} added successfully!`, 'success');
        voiceManager.speak(`${name} has been added to your schedule.`);

        // Close modal and reset form
        document.getElementById('add-medicine-modal').classList.remove('active');
        document.getElementById('add-medicine-form').reset();

        // Reload schedule
        this.loadNextMedicine();
        this.loadTodaySchedule();

        // Setup new reminder
        reminderManager.setupReminders();
    }

    getNextMedicine() {
        const now = new Date();
        const currentDay = now.getDay();
        const currentTime = now.getHours() * 60 + now.getMinutes();

        // Filter active medicines for today
        const todayMedicines = this.medicines.filter(med => 
            med.active && med.days.includes(currentDay)
        );

        // Convert to time in minutes and sort
        const medicinesWithTime = todayMedicines.map(med => {
            const [hours, minutes] = med.time.split(':');
            const timeInMinutes = parseInt(hours) * 60 + parseInt(minutes);
            return { ...med, timeInMinutes };
        });

        // Find next medicine
        const upcoming = medicinesWithTime
            .filter(med => med.timeInMinutes > currentTime)
            .sort((a, b) => a.timeInMinutes - b.timeInMinutes);

        if (upcoming.length > 0) {
            return upcoming[0];
        }

        // If no upcoming today, get first medicine of tomorrow
        const tomorrowDay = (currentDay + 1) % 7;
        const tomorrowMedicines = this.medicines.filter(med => 
            med.active && med.days.includes(tomorrowDay)
        );

        if (tomorrowMedicines.length > 0) {
            const sorted = tomorrowMedicines
                .map(med => {
                    const [hours, minutes] = med.time.split(':');
                    const timeInMinutes = parseInt(hours) * 60 + parseInt(minutes);
                    return { ...med, timeInMinutes };
                })
                .sort((a, b) => a.timeInMinutes - b.timeInMinutes);
            
            return sorted[0];
        }

        return null;
    }

    loadNextMedicine() {
        const nextMed = this.getNextMedicine();
        const card = document.getElementById('next-medicine-card');

        if (nextMed) {
            document.getElementById('next-med-name').textContent = nextMed.name;
            document.getElementById('next-med-time').textContent = 
                `${formatTime(nextMed.time)} • ${getTimeUntil(nextMed.time)}`;
            document.getElementById('next-med-dosage').textContent = nextMed.dosage;
            document.getElementById('next-med-instructions').textContent = nextMed.instructions;
            document.getElementById('view-details-btn').style.display = 'block';
        } else {
            document.getElementById('next-med-name').textContent = 'No upcoming medication';
            document.getElementById('next-med-time').textContent = '';
            document.getElementById('next-med-dosage').textContent = '';
            document.getElementById('next-med-instructions').textContent = 
                'You have no medicines scheduled.';
            document.getElementById('view-details-btn').style.display = 'none';
        }
    }

    loadTodaySchedule() {
        const now = new Date();
        const currentDay = now.getDay();
        const scheduleContainer = document.getElementById('today-schedule');

        // Get today's medicines
        const todayMedicines = this.medicines
            .filter(med => med.active && med.days.includes(currentDay))
            .sort((a, b) => a.time.localeCompare(b.time));

        if (todayMedicines.length === 0) {
            scheduleContainer.innerHTML = `
                <p style="text-align: center; color: #666; padding: 20px;">
                    No medicines scheduled for today
                </p>
            `;
            return;
        }

        scheduleContainer.innerHTML = todayMedicines.map(med => {
            // Check if taken or missed
            const todayDate = now.toISOString().split('T')[0];
            const history = this.medicineHistory.find(h => 
                h.medicineId === med.id && 
                h.date === todayDate &&
                h.time === med.time
            );

            let statusClass = 'status-pending';
            let statusText = 'Pending';
            let itemClass = '';

            if (history) {
                if (history.status === 'taken') {
                    statusClass = 'status-taken';
                    statusText = 'Taken';
                    itemClass = 'taken';
                } else if (history.status === 'skipped') {
                    statusClass = 'status-missed';
                    statusText = 'Missed';
                    itemClass = 'missed';
                }
            }

            return `
                <div class="schedule-item ${itemClass}">
                    <div class="schedule-info">
                        <h4>${med.name}</h4>
                        <p>${formatTime(med.time)} • ${med.dosage}</p>
                    </div>
                    <span class="schedule-status ${statusClass}">${statusText}</span>
                </div>
            `;
        }).join('');
    }

    showMedicineDetail(medicine) {
        this.currentMedicineId = medicine.id;
        
        document.getElementById('detail-med-name').textContent = medicine.name;
        document.getElementById('detail-med-time').textContent = formatTime(medicine.time);
        document.getElementById('detail-med-dosage').textContent = medicine.dosage;
        document.getElementById('detail-med-instructions').textContent = medicine.instructions;

        app.showScreen('medicine-detail-screen');
    }

    markMedicineTaken() {
        if (!this.currentMedicineId) return;

        const medicine = this.medicines.find(m => m.id === this.currentMedicineId);
        if (!medicine) return;

        // Record in history
        const historyEntry = {
            id: Date.now(),
            medicineId: medicine.id,
            medicineName: medicine.name,
            date: new Date().toISOString().split('T')[0],
            time: medicine.time,
            status: 'taken',
            timestamp: new Date().toISOString()
        };

        this.medicineHistory.push(historyEntry);
        this.saveHistory();

        showNotification('Success', `${medicine.name} marked as taken!`, 'success');
        voiceManager.speak(`Good job! ${medicine.name} marked as taken.`);

        // Return to home
        app.showScreen('home-screen');
        this.loadTodaySchedule();
        this.loadNextMedicine();

        // Update caregiver stats
        caregiverManager.updateStats();
    }

    markMedicineSkipped() {
        if (!this.currentMedicineId) return;

        const medicine = this.medicines.find(m => m.id === this.currentMedicineId);
        if (!medicine) return;

        if (confirm(`Are you sure you want to skip ${medicine.name}?`)) {
            // Record in history
            const historyEntry = {
                id: Date.now(),
                medicineId: medicine.id,
                medicineName: medicine.name,
                date: new Date().toISOString().split('T')[0],
                time: medicine.time,
                status: 'skipped',
                timestamp: new Date().toISOString()
            };

            this.medicineHistory.push(historyEntry);
            this.saveHistory();

            showNotification('Warning', `${medicine.name} marked as skipped`, 'warning');
            voiceManager.speak(`${medicine.name} has been skipped. Please consult your doctor if you continue to skip medications.`);

            // Notify caregiver
            caregiverManager.notifyMissedDose(medicine);

            // Return to home
            app.showScreen('home-screen');
            this.loadTodaySchedule();
            this.loadNextMedicine();

            // Update caregiver stats
            caregiverManager.updateStats();
        }
    }

    getTodayStats() {
        const today = new Date().toISOString().split('T')[0];
        const currentDay = new Date().getDay();
        
        // Get today's scheduled medicines
        const scheduled = this.medicines.filter(med => 
            med.active && med.days.includes(currentDay)
        );
        
        // Get today's history
        const todayHistory = this.medicineHistory.filter(h => h.date === today);
        
        const taken = todayHistory.filter(h => h.status === 'taken').length;
        const missed = todayHistory.filter(h => h.status === 'skipped').length;
        const total = scheduled.length;
        const adherence = total > 0 ? Math.round((taken / total) * 100) : 0;
        
        return { taken, missed, total, adherence };
    }
}

// Initialize medicine manager
const medicineManager = new MedicineManager();
