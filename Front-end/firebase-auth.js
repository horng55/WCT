// Firebase Authentication Module
class FirebaseAuth {
    constructor() {
        this.currentUser = null;
        this.setupAuthListener();
    }

    setupAuthListener() {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                this.currentUser = user;
                this.loadUserProfile(user.uid);
            } else {
                this.currentUser = null;
            }
        });
    }

    // Register new user
    async register(email, password, userData) {
        try {
            const result = await firebase.auth().createUserWithEmailAndPassword(email, password);
            const uid = result.user.uid;

            // Save user profile to Firestore
            await firebase.firestore().collection('users').doc(uid).set({
                uid: uid,
                name: userData.name,
                email: email,
                studentId: userData.studentId,
                role: userData.role, // 'student' or 'admin'
                createdAt: new Date(),
                phoneNumber: userData.phoneNumber || '',
                department: userData.department || ''
            });

            return { success: true, uid: uid };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Login user
    async login(email, password) {
        try {
            const result = await firebase.auth().signInWithEmailAndPassword(email, password);
            return { success: true, uid: result.user.uid };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Logout user
    async logout() {
        try {
            await firebase.auth().signOut();
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Load user profile
    async loadUserProfile(uid) {
        try {
            const doc = await firebase.firestore().collection('users').doc(uid).get();
            if (doc.exists) {
                return doc.data();
            }
            return null;
        } catch (error) {
            console.error('Error loading user profile:', error);
            return null;
        }
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Get user role
    async getUserRole(uid) {
        try {
            const doc = await firebase.firestore().collection('users').doc(uid).get();
            return doc.exists ? doc.data().role : null;
        } catch (error) {
            console.error('Error getting user role:', error);
            return null;
        }
    }
}

// Initialize auth
const fbAuth = new FirebaseAuth();
