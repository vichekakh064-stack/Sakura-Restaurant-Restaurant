import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC8hmZhRwpM7lSdsGtz6vMgz9gFN_doGyg",
  authDomain: "sakura-smoke-407e0.firebaseapp.com",
  projectId: "sakura-smoke-407e0",
  storageBucket: "sakura-smoke-407e0.firebasestorage.app",
  messagingSenderId: "161534720036",
  appId: "1:161534720036:web:1c1ce27551b69d0f20c0b1",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Authentication & Firestore Services
export const auth = getAuth(app);
export const db = getFirestore(app);
