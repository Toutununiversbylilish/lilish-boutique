import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAViCJ7moQRttDyLtWA_1k_vAV4g5zv6KE",
  authDomain: "tout-un-univers-by-lilish.firebaseapp.com",
  projectId: "tout-un-univers-by-lilish",
  storageBucket: "tout-un-univers-by-lilish.firebasestorage.app",
  messagingSenderId: "912111485633",
  appId: "1:912111485633:web:afd24e0e6a7ca9ae3bca40",
  measurementId: "G-N2G62W15LT"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);