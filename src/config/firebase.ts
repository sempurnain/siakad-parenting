import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: "AIzaSyAk5jwOkccAa-ySzLvQyCLttT-rG8DOabU",
  authDomain: "sistem-siakad-parenting.firebaseapp.com",
  projectId: "sistem-siakad-parenting",
  storageBucket: "sistem-siakad-parenting.firebasestorage.app",
  messagingSenderId: "508974443787",
  appId: "1:508974443787:web:86fac4204de988c1fac60e",
  measurementId: "G-T5WB26YZZF"
};

// Initialize Firebase once
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
