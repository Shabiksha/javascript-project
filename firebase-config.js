// Import Firebase functions
import { initializeApp } from 
"https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";

import { getAuth } from 
"https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";

import { getFirestore } from 
"https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";


// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAHaFz4wxMTUnkI6SSLRFIBjEi4N1mkUDY",
  authDomain: "realtimechatapp-400b9.firebaseapp.com",
  projectId: "realtimechatapp-400b9",
  storageBucket: "realtimechatapp-400b9.firebasestorage.app",
  messagingSenderId: "510305179106",
  appId: "1:510305179106:web:057cb71a5564722eb915bb",
  measurementId: "G-7E2HBQ92NW"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Initialize Authentication
const auth = getAuth(app);


// Initialize Firestore Database
const db = getFirestore(app);


// Export Authentication and Database
export { auth, db };