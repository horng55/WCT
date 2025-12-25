# Quick Start Guide - Firebase Implementation

## 🚀 30-Minute Setup

### Step 1: Get Firebase Credentials (5 minutes)
1. Go to https://console.firebase.google.com
2. Create new project (name it "RUPP-Payment")
3. Click your project
4. Go to Settings (gear icon) → Project Settings
5. Copy the config object under "firebaseConfig"

### Step 2: Update Configuration (2 minutes)
Edit `firebase-config.js` and replace:
```javascript
const firebaseConfig = {
  apiKey: "paste_your_api_key",
  authDomain: "paste_your_auth_domain",
  projectId: "paste_your_project_id",
  storageBucket: "paste_your_storage_bucket",
  messagingSenderId: "paste_your_messaging_id",
  appId: "paste_your_app_id"
};
```

### Step 3: Enable Services (3 minutes)
In Firebase Console:
1. **Authentication**: Click "Get Started" → Enable "Email/Password"
2. **Firestore**: Click "Create Database" → Choose "US" region
3. **Storage**: Click "Get Started" → Create bucket

### Step 4: Set Security Rules (10 minutes)
Copy these rules:

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth.uid == uid;
    }
    
    match /submissions/{submissionId} {
      allow read: if resource.data.studentId == request.auth.uid || 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      allow create: if request.auth.uid != null;
      allow update, delete: if get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /submissions/{uid}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
  }
}
```

### Step 5: Create Test Users (5 minutes)
In Firebase Console → Authentication → Users:

**Create Student Account:**
- Email: `student@rupp.edu`
- Password: `password123`

**Create Admin Account:**
- Email: `admin@rupp.edu`
- Password: `password123`

Then in Firestore, create `users` collection and add:

**Student Document:**
```json
{
  "name": "Student User",
  "email": "student@rupp.edu",
  "studentId": "12345678",
  "role": "student",
  "createdAt": "2025-12-25T00:00:00Z",
  "phoneNumber": "",
  "department": ""
}
```

**Admin Document:**
```json
{
  "name": "Admin User",
  "email": "admin@rupp.edu",
  "studentId": "ADM001",
  "role": "admin",
  "createdAt": "2025-12-25T00:00:00Z",
  "phoneNumber": "",
  "department": "Administration"
}
```

### Step 6: Test the System (5 minutes)
1. Open `login-firebase.html`
2. Login as student@rupp.edu
3. Upload a test screenshot
4. Logout and login as admin@rupp.edu
5. Approve the submission
6. Login as student again and see the update

## 📁 File Locations

```
c:\Users\namk\Desktop\WCT-Final\WCT\Front-end\
├── firebase-config.js              ← Update with your credentials
├── firebase-auth.js                ← Auth module (don't change)
├── firebase-submissions.js          ← Submissions module (don't change)
├── login-firebase.html              ← Login page
├── student-dashboard-firebase.html  ← Student interface
└── admin-firebase.html              ← Admin interface
```

## 🔗 URLs to Access

Once hosted:
- **Login**: `/login-firebase.html`
- **Student**: `/student-dashboard-firebase.html` (auto-redirect)
- **Admin**: `/admin-firebase.html` (auto-redirect)

## ✅ Checklist

- [ ] Created Firebase project
- [ ] Copied Firebase config to firebase-config.js
- [ ] Enabled Authentication
- [ ] Created Firestore database
- [ ] Created Storage bucket
- [ ] Added Firestore rules
- [ ] Added Storage rules
- [ ] Created test accounts (student & admin)
- [ ] Added user documents to Firestore
- [ ] Tested login page
- [ ] Tested student submission
- [ ] Tested admin approval
- [ ] Verified real-time update

## 🐛 Common Issues & Fixes

### "Firebase not defined"
- Ensure all scripts load in order: config → auth → submissions
- Check browser console (F12) for errors

### "Permission denied" on login
- Verify user exists in Firebase Authentication
- Check Firestore has user document in `users` collection
- Confirm user document has correct `role` field

### Images not uploading
- File must be < 5MB
- Check Storage rules allow uploads
- Verify Storage bucket is created

### Real-time not updating
- Check browser console for listener errors
- Verify Firestore read/write rules
- Clear browser cache and reload

### Can't see submissions in admin
- Verify admin user has `role: "admin"` in Firestore
- Check Firestore rules allow admin to read all submissions
- Ensure student submissions have correct `studentId`

## 📚 Learn More

- Firebase Console: https://console.firebase.google.com
- Firebase Docs: https://firebase.google.com/docs
- Firestore Guide: https://firebase.google.com/docs/firestore
- Storage Guide: https://firebase.google.com/docs/storage

## 🆘 Need Help?

1. Check FIREBASE_SETUP_GUIDE.md for detailed instructions
2. Check FIREBASE_IMPLEMENTATION_SUMMARY.md for architecture
3. Read comments in firebase-auth.js and firebase-submissions.js
4. Check browser console (F12) for error messages
5. Check Firebase Console for logs and errors

---
**You're all set!** 🎉 Proceed with confidence.
