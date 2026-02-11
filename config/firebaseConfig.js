import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth } from 'firebase/auth';
import { getReactNativePersistence } from 'firebase/auth/react-native';
import { getFirestore } from 'firebase/firestore';

// Initialize Firebase
const firebaseConfig = {
    apiKey: "AIzaSyD3tyLnmyW1HFwsgj0Kq7xAt8y3PKHuHT8",
    authDomain: "super-fantasy-surf.firebaseapp.com",
    projectId: "super-fantasy-surf",
    storageBucket: "super-fantasy-surf.appspot.com",
    messagingSenderId: "456809625443",
    appId: "1:456809625443:web:77c8b85ee76a8620af4556",
    measurementId: "G-Q0XCQLFT0V"
};

//firebase.initializeApp(firebaseConfig);
const firebaseapp = initializeApp(firebaseConfig);
const auth = initializeAuth(firebaseapp, { persistance: getReactNativePersistence(AsyncStorage) });
const db = getFirestore(firebaseapp);

export { firebaseapp, auth, db };
