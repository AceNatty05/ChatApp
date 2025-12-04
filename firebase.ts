import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  // @ts-ignore
  getReactNativePersistence
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "firebase/firestore";

// --- KONFIGURASI ---
const firebaseConfig = {
    apiKey: "AIzaSyAtxxiTLxpZSh3HiwYiG7EMqtvex065zXo",
    authDomain: "acenattyappchat.firebaseapp.com",
    projectId: "acenattyappchat",
    storageBucket: "acenattyappchat.firebasestorage.app",
    messagingSenderId: "452300520028",
    appId: "1:452300520028:web:7656d0c6ed563c0b7d8499",
    measurementId: "G-V15ZBQ1Y8K"
};

const app = initializeApp(firebaseConfig);

// 1. SETUP AUTH (AUTO-LOGIN / PERSISTENCE)
// Ini agar user tidak logout sendiri saat aplikasi ditutup
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

// 2. SETUP FIRESTORE (OFFLINE MODE)
// Ini membuat database menyimpan copy data di HP
const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
    })
});

const messagesCollection = collection(db, "messages");

export {
  auth,
  db,
  messagesCollection,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot
};