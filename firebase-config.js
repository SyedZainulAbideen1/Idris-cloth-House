// ===== FIREBASE CONFIGURATION =====
// Replace with your Firebase project credentials
const firebaseConfig = {
  apiKey: "AIzaSyBbYVtZ6fmmUsOIQcrVRb7nx5beN6AzTfA",
  authDomain: "idris-cloth-house.firebaseapp.com",
  projectId: "idris-cloth-house",
  storageBucket: "idris-cloth-house.firebasestorage.app",
  messagingSenderId: "965241949809",
  appId: "1:965241949809:web:1e6866fdb50314285055d0",
  measurementId: "G-664ZDS8RYF"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Make Firebase services available globally
const auth = firebase.auth();
const database = firebase.database();