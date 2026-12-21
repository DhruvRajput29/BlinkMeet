
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  reload,
  signOut,
} from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAf3Z2YDBBaS2y1GvMruQ1G_8nLQ_KuM3s",
  authDomain: "blinkmeet-8810f.firebaseapp.com",
  projectId: "blinkmeet-8810f",
  storageBucket: "blinkmeet-8810f.firebasestorage.app",
  messagingSenderId: "696532251710",
  appId: "1:696532251710:web:27ab55af304e53ea0ccd6f",
  measurementId: "G-QG0S96Z5RE"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

// Email verification helpers
export {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  reload,
  signOut,
};

