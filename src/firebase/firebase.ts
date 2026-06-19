import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTGhGohudQq66nCFlhVHETB6xw8KTRv1E",
  authDomain: "wedora-7e053.firebaseapp.com",
  projectId: "wedora-7e053",
  storageBucket: "wedora-7e053.firebasestorage.app",
  messagingSenderId: "700286479273",
  appId: "1:700286479273:web:5833a8aaa5a6cf592db2b8",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);