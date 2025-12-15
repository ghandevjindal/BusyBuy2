
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";

const firebaseConfig = {
// Config your firebase here
  apiKey: "AIzaSyB62gjplbXU5gQMBqgQgomQXcDeWXbSTXM",
  authDomain: "busybuy2-6f5c5.firebaseapp.com",
  projectId: "busybuy2-6f5c5",
  storageBucket: "busybuy2-6f5c5.firebasestorage.app",
  messagingSenderId: "1093330655624",
  appId: "1:1093330655624:web:ceb4eecdc481ff30b9023d"
};


const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
// const auth = getAuth();
const auth = getAuth(app);
setPersistence(auth, browserLocalPersistence);
export { db, auth };
