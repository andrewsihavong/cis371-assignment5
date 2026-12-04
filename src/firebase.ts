import { getFirestore } from "firebase/firestore";
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBCpcPbvzpGtw86cCiWHslOkGXmMVy842c",
  authDomain: "brew-portal-in-the-cloud-e1ac7.firebaseapp.com",
  projectId: "brew-portal-in-the-cloud-e1ac7",
  storageBucket: "brew-portal-in-the-cloud-e1ac7.firebasestorage.app",
  messagingSenderId: "326515758942",
  appId: "1:326515758942:web:c02423e4d0d68c2f4521cf",
  measurementId: "G-T2P75L0GMN",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export { auth };
export default db;
