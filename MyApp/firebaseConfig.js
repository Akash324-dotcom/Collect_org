import { initializeApp } from "firebase/app";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeAuth, getAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCMIEPvJ78G6iE7yoZZGI7bK_XrqsADGdg",
  authDomain: "collect-828ef.firebaseapp.com",
  projectId: "collect-828ef",
  storageBucket: "collect-828ef.firebasestorage.app",
  messagingSenderId: "915085596583",
  appId: "1:915085596583:web:04e074bece50152995c882"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
export const db = getFirestore(app);