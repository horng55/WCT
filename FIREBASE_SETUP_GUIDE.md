# Firebase Implementation Guide

## Overview
This is a complete Firebase-based screenshot submission and verification system for RUPP Payment Tracking.

## Features
✅ **Student Dashboard** - Students can upload screenshots with metadata
✅ **Admin Dashboard** - Admins review and approve/reject submissions
✅ **Real-time Updates** - Automatic updates when admin takes action
✅ **Firebase Storage** - Secure cloud storage for images
✅ **Firestore Database** - Real-time database for submissions
✅ **Firebase Authentication** - Secure user login/registration

## Files Created

### Core Firebase Files
1. **firebase-config.js** - Firebase configuration (UPDATE WITH YOUR CREDENTIALS)
2. **firebase-auth.js** - Authentication module (login, register, user management)
3. **firebase-submissions.js** - Submissions module (upload, approve, reject, real-time listeners)

### Application Files
1. **login-firebase.html** - Combined login/signup page
2. **student-dashboard-firebase.html** - Student interface
3. **admin-firebase.html** - Admin interface

## Setup Instructions

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com
2. Click "Add project" and follow the setup
3. Enable these services:
   - Authentication (Email/Password)
   - Firestore Database
   - Storage

### Step 2: Get Firebase Credentials
1. In Firebase Console, go to Project Settings
2. Copy your Firebase config object
3. Replace the placeholder values in `firebase-config.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_ID",
  appId: "YOUR_APP_ID"
};
```

### Step 3: Configure Firestore Rules
In Firebase Console > Firestore Database > Rules, set:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    // Submissions collection
    match /submissions/{submissionId} {
      // Students can read their own submissions
      allow read: if resource.data.studentId == request.auth.uid;
      // Admins can read all submissions
      allow read: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      // Students can create submissions
      allow create: if request.auth.uid != null;
      // Admins can update any submission
      allow update: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      // Admins can delete submissions
      allow delete: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### Step 4: Configure Storage Rules
In Firebase Console > Storage > Rules, set:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Only authenticated users can upload
    match /submissions/{uid}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
  }
}
```

### Step 5: Create Demo Users (Optional)
In Firebase Console > Authentication > Users tab:

Create these test accounts:
- **Student**: student@rupp.edu / password123
- **Admin**: admin@rupp.edu / password123

Then in Firestore, add corresponding user documents in the `users` collection:

Student user document:
```json
{
  "uid": "[student_uid]",
  "name": "Student User",
  "email": "student@rupp.edu",
  "studentId": "12345678",
  "role": "student",
  "createdAt": "[timestamp]",
  "phoneNumber": "",
  "department": ""
}
```

Admin user document:
```json
{
  "uid": "[admin_uid]",
  "name": "Admin User",
  "email": "admin@rupp.edu",
  "studentId": "ADM001",
  "role": "admin",
  "createdAt": "[timestamp]",
  "phoneNumber": "",
  "department": "Administration"
}
```

## Usage

### For Students
1. Go to `login-firebase.html`
2. Sign up or login as a student
3. Go to "New Submission" to upload screenshots
4. View submission status in "My Submissions"
5. See admin feedback when submission is reviewed

### For Admins
1. Go to `login-firebase.html`
2. Login as admin
3. View pending submissions in the dashboard
4. Click on any submission to view details
5. Click "Approve" or "Reject" to make a decision
6. All changes update in real-time for students

## Database Structure

### Firestore Collections

#### users
```
users/{uid}
  - name: string
  - email: string
  - studentId: string
  - role: "student" | "admin"
  - createdAt: timestamp
  - phoneNumber: string
  - department: string
```

#### submissions
```
submissions/{docId}
  - id: string
  - studentId: string
  - studentName: string
  - studentEmail: string
  - type: string
  - course: string
  - imageUrl: string (Firebase Storage URL)
  - imagePath: string (Storage path for deletion)
  - notes: string
  - status: "pending" | "approved" | "rejected"
  - submittedAt: timestamp
  - reviewedAt: timestamp (null if pending)
  - reviewedBy: string (admin name)
  - reviewNotes: string
```

## API Reference

### fbAuth (Authentication)
- `fbAuth.register(email, password, userData)` - Register new user
- `fbAuth.login(email, password)` - Login user
- `fbAuth.logout()` - Logout user
- `fbAuth.loadUserProfile(uid)` - Get user profile
- `fbAuth.getCurrentUser()` - Get current user
- `fbAuth.isAuthenticated()` - Check if logged in
- `fbAuth.getUserRole(uid)` - Get user role

### fbSubmissions (Submissions)
- `fbSubmissions.submitScreenshot(studentId, studentName, studentEmail, submissionData)` - Submit new screenshot
- `fbSubmissions.getAllSubmissions()` - Get all submissions
- `fbSubmissions.getSubmissionsByStatus(status)` - Get submissions by status
- `fbSubmissions.getStudentSubmissions(studentId)` - Get student's submissions
- `fbSubmissions.approveSubmission(docId, adminId, adminName, notes)` - Approve submission
- `fbSubmissions.rejectSubmission(docId, adminId, adminName, notes)` - Reject submission
- `fbSubmissions.deleteSubmission(docId, imagePath)` - Delete submission
- `fbSubmissions.listenToSubmissions(callback)` - Real-time all submissions
- `fbSubmissions.listenToPendingSubmissions(callback)` - Real-time pending
- `fbSubmissions.listenToStudentSubmissions(studentId, callback)` - Real-time student submissions
- `fbSubmissions.getStatistics()` - Get submission stats

## Real-time Features
The dashboard uses Firestore listeners for real-time updates:
- When a student submits a screenshot, admin dashboard updates automatically
- When admin approves/rejects, student dashboard updates automatically
- No page refresh needed - changes appear in real-time

## Security Features
- Email/Password authentication
- Role-based access control (student vs admin)
- Firestore security rules to protect data
- Storage rules to prevent unauthorized access
- Students can only see/modify their own submissions
- Admins can review all submissions

## Troubleshooting

### "Firebase not defined"
- Make sure firebase-config.js is loaded before other scripts
- Check that all Firebase SDK scripts are loaded

### "Permission denied" errors
- Check Firestore rules match the configuration above
- Verify user is logged in
- Confirm user role is correct in database

### Images not uploading
- Check file size (max 5MB)
- Verify Storage rules allow uploads
- Check Storage bucket name in config

### Real-time updates not working
- Verify Firestore listeners are set up (should see in console)
- Check browser console for errors
- Ensure user has read permissions

## Deployment
1. Update firebase-config.js with production credentials
2. Update storage and firestore rules for production
3. Host files on a web server or Firebase Hosting
4. Use HTTPS in production

## Support
For issues, check:
- Browser console (F12) for error messages
- Firebase Console Logs
- Firestore Database for document structure
- Storage for uploaded files

---
Created: December 2025
