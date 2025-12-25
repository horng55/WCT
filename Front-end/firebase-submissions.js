// Firebase Submissions Service
class FirebaseSubmissions {
    constructor() {
        this.db = firebase.firestore();
        this.storage = firebase.storage();
    }

    // Submit screenshot by student
    async submitScreenshot(studentId, studentName, studentEmail, submissionData) {
        try {
            // Upload image to Firebase Storage
            const imageFile = submissionData.imageFile;
            const fileName = `submissions/${studentId}/${Date.now()}_${imageFile.name}`;
            const storageRef = this.storage.ref(fileName);
            
            const uploadTask = await storageRef.put(imageFile);
            const imageUrl = await uploadTask.ref.getDownloadURL();

            // Save submission data to Firestore
            const submission = {
                id: Date.now().toString(),
                studentId: studentId,
                studentName: studentName,
                studentEmail: studentEmail,
                type: submissionData.type,
                course: submissionData.course,
                imageUrl: imageUrl,
                imagePath: fileName,
                notes: submissionData.notes || '',
                status: 'pending', // pending, approved, rejected
                submittedAt: new Date(),
                reviewedAt: null,
                reviewedBy: null,
                reviewNotes: ''
            };

            const docRef = await this.db.collection('submissions').add(submission);
            return { success: true, submissionId: docRef.id, data: submission };
        } catch (error) {
            console.error('Error submitting screenshot:', error);
            return { success: false, error: error.message };
        }
    }

    // Get all submissions (for admin)
    async getAllSubmissions() {
        try {
            const snapshot = await this.db.collection('submissions')
                .orderBy('submittedAt', 'desc')
                .get();
            
            const submissions = [];
            snapshot.forEach(doc => {
                submissions.push({
                    docId: doc.id,
                    ...doc.data()
                });
            });
            return submissions;
        } catch (error) {
            console.error('Error fetching submissions:', error);
            return [];
        }
    }

    // Get submissions by status (for admin)
    async getSubmissionsByStatus(status) {
        try {
            const snapshot = await this.db.collection('submissions')
                .where('status', '==', status)
                .orderBy('submittedAt', 'desc')
                .get();
            
            const submissions = [];
            snapshot.forEach(doc => {
                submissions.push({
                    docId: doc.id,
                    ...doc.data()
                });
            });
            return submissions;
        } catch (error) {
            console.error('Error fetching submissions by status:', error);
            return [];
        }
    }

    // Get student's own submissions
    async getStudentSubmissions(studentId) {
        try {
            const snapshot = await this.db.collection('submissions')
                .where('studentId', '==', studentId)
                .orderBy('submittedAt', 'desc')
                .get();
            
            const submissions = [];
            snapshot.forEach(doc => {
                submissions.push({
                    docId: doc.id,
                    ...doc.data()
                });
            });
            return submissions;
        } catch (error) {
            console.error('Error fetching student submissions:', error);
            return [];
        }
    }

    // Approve submission by admin
    async approveSubmission(docId, adminId, adminName, notes = '') {
        try {
            await this.db.collection('submissions').doc(docId).update({
                status: 'approved',
                reviewedAt: new Date(),
                reviewedBy: adminName,
                reviewNotes: notes
            });

            // Get the submission to trigger real-time update
            const doc = await this.db.collection('submissions').doc(docId).get();
            return { success: true, data: doc.data() };
        } catch (error) {
            console.error('Error approving submission:', error);
            return { success: false, error: error.message };
        }
    }

    // Reject submission by admin
    async rejectSubmission(docId, adminId, adminName, notes = '') {
        try {
            await this.db.collection('submissions').doc(docId).update({
                status: 'rejected',
                reviewedAt: new Date(),
                reviewedBy: adminName,
                reviewNotes: notes
            });

            const doc = await this.db.collection('submissions').doc(docId).get();
            return { success: true, data: doc.data() };
        } catch (error) {
            console.error('Error rejecting submission:', error);
            return { success: false, error: error.message };
        }
    }

    // Delete submission
    async deleteSubmission(docId, imagePath) {
        try {
            // Delete image from storage
            await this.storage.ref(imagePath).delete();
            
            // Delete submission document
            await this.db.collection('submissions').doc(docId).delete();
            return { success: true };
        } catch (error) {
            console.error('Error deleting submission:', error);
            return { success: false, error: error.message };
        }
    }

    // Real-time listener for submissions (for admin dashboard)
    listenToSubmissions(callback) {
        return this.db.collection('submissions')
            .orderBy('submittedAt', 'desc')
            .onSnapshot((snapshot) => {
                const submissions = [];
                snapshot.forEach(doc => {
                    submissions.push({
                        docId: doc.id,
                        ...doc.data()
                    });
                });
                callback(submissions);
            });
    }

    // Real-time listener for pending submissions
    listenToPendingSubmissions(callback) {
        return this.db.collection('submissions')
            .where('status', '==', 'pending')
            .orderBy('submittedAt', 'desc')
            .onSnapshot((snapshot) => {
                const submissions = [];
                snapshot.forEach(doc => {
                    submissions.push({
                        docId: doc.id,
                        ...doc.data()
                    });
                });
                callback(submissions);
            });
    }

    // Real-time listener for student submissions
    listenToStudentSubmissions(studentId, callback) {
        return this.db.collection('submissions')
            .where('studentId', '==', studentId)
            .orderBy('submittedAt', 'desc')
            .onSnapshot((snapshot) => {
                const submissions = [];
                snapshot.forEach(doc => {
                    submissions.push({
                        docId: doc.id,
                        ...doc.data()
                    });
                });
                callback(submissions);
            });
    }

    // Get submission statistics
    async getStatistics() {
        try {
            const snapshot = await this.db.collection('submissions').get();
            
            let total = 0;
            let pending = 0;
            let approved = 0;
            let rejected = 0;

            snapshot.forEach(doc => {
                const data = doc.data();
                total++;
                if (data.status === 'pending') pending++;
                else if (data.status === 'approved') approved++;
                else if (data.status === 'rejected') rejected++;
            });

            return {
                total,
                pending,
                approved,
                rejected
            };
        } catch (error) {
            console.error('Error getting statistics:', error);
            return { total: 0, pending: 0, approved: 0, rejected: 0 };
        }
    }
}

// Initialize submissions service
const fbSubmissions = new FirebaseSubmissions();
