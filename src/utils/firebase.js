import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyCymbhLymM5SC9J9tmrbzIOKxoErn1lVdM',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'zntrolk.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'zntrolk',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'zntrolk.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '884507522668',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:884507522668:web:c51c809754eca15e620a49',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-0L8LRPCCGE',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
