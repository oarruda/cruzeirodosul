import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Server-side Firebase initialization using client SDK (works in App Hosting)
export function initializeFirebaseServer() {
  if (!getApps().length) {
    let firebaseApp;
    try {
      // Attempt to initialize via Firebase App Hosting environment variables
      firebaseApp = initializeApp();
    } catch (e) {
      // Fallback to config object
      firebaseApp = initializeApp(firebaseConfig);
    }
    return {
      firestore: getFirestore(firebaseApp),
    };
  }

  return {
    firestore: getFirestore(getApp()),
  };
}
