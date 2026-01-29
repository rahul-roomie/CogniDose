// ===========================
// VOICE MANAGER
// ===========================

class VoiceManager {
    constructor() {
        this.synthesis = window.speechSynthesis;
        this.voices = [];
        this.enabled = true;
        this.loadVoices();
    }

    loadVoices() {
        // Load available voices
        this.voices = this.synthesis.getVoices();

        // Chrome loads voices asynchronously
        if (this.synthesis.onvoiceschanged !== undefined) {
            this.synthesis.onvoiceschanged = () => {
                this.voices = this.synthesis.getVoices();
            };
        }
    }

    speak(text, options = {}) {
        if (!this.enabled || !text) return;

        // Cancel any ongoing speech
        this.synthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Configure utterance
        utterance.rate = options.rate || 0.9; // Slightly slower for elderly
        utterance.pitch = options.pitch || 1;
        utterance.volume = options.volume || 1;
        utterance.lang = options.lang || 'en-US';

        // Try to use a female voice (usually clearer)
        const preferredVoice = this.voices.find(voice => 
            voice.lang.startsWith('en') && voice.name.includes('Female')
        ) || this.voices.find(voice => voice.lang.startsWith('en'));

        if (preferredVoice) {
            utterance.voice = preferredVoice;
        }

        // Event handlers
        utterance.onstart = () => {
            console.log('Speech started:', text);
        };

        utterance.onend = () => {
            console.log('Speech ended');
        };

        utterance.onerror = (event) => {
            console.error('Speech error:', event);
        };

        // Speak
        this.synthesis.speak(utterance);
    }

    stop() {
        this.synthesis.cancel();
    }

    toggle() {
        this.enabled = !this.enabled;
        return this.enabled;
    }

    // Predefined voice prompts for common scenarios
    welcomeMessage(userName) {
        this.speak(`Welcome back, ${userName}. Your medicine schedule is ready.`);
    }

    medicineReminder(medicineName, dosage) {
        this.speak(`It is time to take your medicine. ${medicineName}, ${dosage}. Please take it now.`);
    }

    confirmationMessage(medicineName) {
        this.speak(`Good job! ${medicineName} has been marked as taken.`);
    }

    missedDoseWarning(medicineName) {
        this.speak(`You have missed your ${medicineName}. Please take it as soon as possible and consult your doctor.`);
    }

    nextMedicineInfo(medicineName, timeUntil) {
        this.speak(`Your next medicine is ${medicineName}, ${timeUntil}.`);
    }

    // Emergency instructions
    emergencyInstructions() {
        this.speak(`In case of emergency, press the emergency button or call your caregiver immediately.`);
    }
}

// Initialize voice manager
const voiceManager = new VoiceManager();

// Add voice control toggle to UI
document.addEventListener('DOMContentLoaded', () => {
    // Create voice toggle button (can be added to settings)
    const createVoiceToggle = () => {
        const toggle = document.createElement('button');
        toggle.className = 'btn btn-icon voice-toggle';
        toggle.innerHTML = '<i class="fas fa-volume-up"></i>';
        toggle.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 60px;
            height: 60px;
            border-radius: 50%;
            background: var(--primary-color);
            color: white;
            box-shadow: 0 4px 12px rgba(0,0,0,0.3);
            z-index: 1000;
        `;

        toggle.addEventListener('click', () => {
            const enabled = voiceManager.toggle();
            toggle.innerHTML = enabled 
                ? '<i class="fas fa-volume-up"></i>'
                : '<i class="fas fa-volume-mute"></i>';
            
            showNotification(
                'Voice Guide',
                enabled ? 'Voice guide enabled' : 'Voice guide disabled',
                'info'
            );
        });

        document.body.appendChild(toggle);
    };

    // Uncomment to add voice toggle button
    // createVoiceToggle();
});
