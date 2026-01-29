# MediCare - User Guide

## Table of Contents
1. [Introduction](#introduction)
2. [Getting Started](#getting-started)
3. [Patient Guide](#patient-guide)
4. [Caregiver Guide](#caregiver-guide)
5. [Troubleshooting](#troubleshooting)

## Introduction

Welcome to MediCare! This application helps elderly individuals remember to take their medications on time with voice guidance and caregiver support.

## Getting Started

### First Time Setup

1. **Open the Application**
   - Open `index.html` in your web browser
   - Wait for the splash screen to finish loading

2. **Create Your Account**
   - Click on the "Register" tab
   - Enter your full name
   - Enter your email or phone number
   - Create a password
   - Select your role:
     - **Patient**: If you're the person taking medicines
     - **Caregiver**: If you're monitoring someone's medication
   - Click "Register"

3. **Login**
   - Enter your email/phone
   - Enter your password
   - Select your role
   - Click "Login"

### Demo Accounts (For Testing)

**Patient Account:**
- Email: `patient@demo.com`
- Password: `demo123`

**Caregiver Account:**
- Email: `caregiver@demo.com`
- Password: `demo123`

## Patient Guide

### Home Screen

When you log in as a patient, you'll see:

1. **Welcome Message**: Shows your name and current date/time
2. **Next Medication Card**: 
   - Shows your upcoming medicine
   - Displays time and countdown
   - Shows dosage and instructions
3. **Today's Schedule**: Lists all medicines for today
4. **Quick Actions**: Buttons to add medicine or view history

### Adding a Medicine

1. Click the **"Add Medicine"** button
2. Fill in the details:
   - **Medicine Name**: e.g., "Aspirin"
   - **Time**: Select when to take it (e.g., 8:00 AM)
   - **Dosage**: e.g., "1 tablet", "5ml"
   - **Instructions**: e.g., "Take after breakfast"
   - **Repeat Days**: Select which days to take this medicine
3. Click **"Add Medicine"**

### When You Get a Reminder

1. **You'll receive multiple alerts:**
   - 🔔 Full-screen visual alert
   - 🔊 Notification sound
   - 🗣️ Voice announcement
   - 📱 Vibration (on mobile)
   - 💬 Browser notification

2. **The reminder shows:**
   - Medicine name in large text
   - Time to take it
   - Dosage amount
   - Special instructions

3. **Click "View Details"** to see full information

### Taking Your Medicine

1. **View Medicine Details**
   - Read the medicine name carefully
   - Check the dosage
   - Read the instructions

2. **After Taking:**
   - Click the green **"Medicine Taken"** button
   - You'll hear a confirmation message
   - The schedule updates automatically

3. **If You Skip:**
   - Click the red **"Skipped / Not Taken"** button
   - Confirm your choice
   - Your caregiver will be notified

### Understanding Your Schedule

**Status Indicators:**
- ⏳ **Pending**: Medicine not yet taken
- ✅ **Taken**: Medicine successfully taken
- ❌ **Missed**: Medicine was skipped

## Caregiver Guide

### Dashboard Overview

When you log in as a caregiver, you'll see:

1. **Statistics Cards**:
   - **Taken Today**: Number of medicines taken
   - **Missed Today**: Number of medicines skipped
   - **Adherence Rate**: Percentage of compliance

2. **Patient List**:
   - Patient information
   - Current status
   - Quick statistics

3. **Recent Alerts**:
   - Missed dose notifications
   - Patient activity updates

### Monitoring Patients

1. **Check Statistics Daily**
   - View adherence percentage
   - Review taken vs. missed count
   - Track patterns over time

2. **Review Alerts**
   - Check for missed doses
   - Note recurring issues
   - Contact patient if needed

3. **Patient Information**
   - View patient name and age
   - Check last active time
   - Monitor overall adherence

### Receiving Notifications

You'll be notified when:
- Patient misses a medication
- Patient skips a dose
- No response within 5 minutes of reminder

**Notification Types:**
- 📱 Browser notifications
- 🔔 Dashboard alerts
- 📋 Alert history

## Features Explained

### Voice Guidance

The app speaks to help elderly users:
- Welcome messages
- Medicine reminders
- Confirmation messages
- Warning announcements

**Voice settings:**
- Slightly slower speed for clarity
- Clear, female voice (when available)
- Simple, direct language

### Reminder System

**How it works:**
1. App checks every minute for due medications
2. At scheduled time, triggers all alerts
3. Waits 5 minutes for user response
4. If no response, marks as missed and notifies caregiver

**Alert Methods:**
- Visual (full-screen modal)
- Audio (notification sound)
- Voice (speech announcement)
- Vibration (mobile devices)
- Browser notification

### Data Storage

All data is saved in your browser:
- Medicines and schedules
- User accounts
- Medication history
- Caregiver alerts

**Important:** 
- Don't clear browser data to keep your information
- Use the same browser for consistency
- Consider bookmarking the app

## Troubleshooting

### Not Receiving Notifications

**Solution:**
1. Check browser notification permissions
2. Ensure notifications are enabled in browser settings
3. Allow notifications when prompted

**Steps for Chrome:**
1. Click lock icon in address bar
2. Go to "Permissions"
3. Set "Notifications" to "Allow"

### Voice Not Working

**Solution:**
1. Check browser volume is not muted
2. Ensure device volume is up
3. Try refreshing the page
4. Check if Web Speech API is supported

**Supported Browsers:**
- Chrome (recommended)
- Firefox
- Safari
- Edge

### Medicine Not Showing in Schedule

**Solution:**
1. Check if correct day is selected
2. Ensure medicine is marked as "active"
3. Verify time format is correct
4. Refresh the page

### Can't Login

**Solution:**
1. Verify email/phone is correct
2. Check password (case-sensitive)
3. Ensure correct role is selected
4. Try clearing browser cache

### Missed Dose Not Alerting Caregiver

**Solution:**
1. Check caregiver notifications are enabled
2. Ensure caregiver is logged in
3. Verify alert system is working
4. Check caregiver's browser permissions

## Tips for Best Experience

### For Patients

1. **Set up all medicines in advance**
   - Add all daily medicines at once
   - Use clear, simple names
   - Include detailed instructions

2. **Keep device nearby**
   - Ensure device is charged
   - Keep volume on
   - Place in accessible location

3. **Respond to reminders promptly**
   - Don't dismiss too quickly
   - Read instructions carefully
   - Mark status accurately

4. **Regular schedule**
   - Take medicines at consistent times
   - Build routine around reminders
   - Inform caregiver of changes

### For Caregivers

1. **Check dashboard daily**
   - Review statistics each morning
   - Monitor adherence trends
   - Address issues promptly

2. **Set up alerts**
   - Enable all notification types
   - Keep browser open when possible
   - Check alert history regularly

3. **Communicate with patient**
   - Discuss missed doses
   - Adjust schedules if needed
   - Provide encouragement

4. **Keep records**
   - Note patterns in adherence
   - Track improvements
   - Share with healthcare providers

## Privacy & Security

### Data Privacy
- All data stored locally in your browser
- No data sent to external servers
- Only you can access your information

### Security Tips
1. Use strong passwords
2. Don't share login credentials
3. Log out when done
4. Use private browsing if shared device

## Contact & Support

If you need help:
1. Check this user guide
2. Review troubleshooting section
3. Check browser console for errors
4. Contact technical support

## Frequently Asked Questions

**Q: Can I use this on multiple devices?**
A: Data is stored per browser. You'll need to set up separately on each device.

**Q: What if I take medicine late?**
A: Mark it as taken whenever you take it. The system records all actions.

**Q: Can I delete a medicine?**
A: Currently, you can add medicines. Deletion feature coming soon.

**Q: How many medicines can I add?**
A: No limit. Add as many as needed.

**Q: Do I need internet?**
A: After initial load, the app works offline.

**Q: Can multiple caregivers monitor one patient?**
A: Currently supports one caregiver. Multi-caregiver support coming soon.

---

**Need More Help?**
Refer to README.md for technical details and setup instructions.

**Version:** 1.0.0  
**Last Updated:** January 2026
