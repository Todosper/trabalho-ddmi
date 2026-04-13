import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAbdFfT0XLvIFRVtF4MeLBussBkfuGqmy0",
  authDomain: "trabalho-a5281.firebaseapp.com",
  projectId: "trabalho-a5281",
  storageBucket: "trabalho-a5281.firebasestorage.app",
  messagingSenderId: "81255199435",
  appId: "1:81255199435:web:c275dca3ea3c775108614e"
};



const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);

export {auth, db};