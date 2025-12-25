// Firebase Configuration
// Replace these with your Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyAVA2kOlt44A3wDdUYBTPTL5C32KP9ICCo",
  authDomain: "my-wct.firebaseapp.com",
  projectId: "my-wct",
  storageBucket: "my-wct.firebasestorage.app",
  messagingSenderId: "608927856732",
  appId: "1:608927856732:web:b6edbaa22efa7f6c89ce99"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Get references to services
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Enable offline persistence
db.enablePersistence().catch((err) => {
  if (err.code === 'failed-precondition') {
    console.log('Multiple tabs open, persistence can only be enabled in one tab at a time.');
  } else if (err.code === 'unimplemented') {
    console.log('The current browser does not support all of the features required to enable persistence');
  }
});
