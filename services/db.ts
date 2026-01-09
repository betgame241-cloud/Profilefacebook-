
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { getAnalytics, isSupported } from "firebase/analytics";

// Configuración proporcionada por el usuario
const firebaseConfig = {
  apiKey: "AIzaSyDp_r44LmYtG-W6WVCqekbdA6o_aYVbdTs",
  authDomain: "facebookclone-41e43.firebaseapp.com",
  databaseURL: "https://facebookclone-41e43-default-rtdb.firebaseio.com",
  projectId: "facebookclone-41e43",
  storageBucket: "facebookclone-41e43.firebasestorage.app",
  messagingSenderId: "502006792972",
  appId: "1:502006792972:web:9e6a3b06bf67906bf9bf29",
  measurementId: "G-4L475FD5BP"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Inicialización segura de Analytics
let analytics;
isSupported().then(yes => {
  if (yes) {
    analytics = getAnalytics(app);
  }
}).catch(err => console.warn("Analytics not supported:", err));

const COLLECTION_NAME = 'facebook_clone_production';

// Guardar datos en Firestore
export const saveData = async (docId: string, data: any) => {
  try {
    const docRef = doc(db, COLLECTION_NAME, docId);
    await setDoc(docRef, data, { merge: true }); // Merge para no borrar campos si actualizamos parcial
  } catch (error) {
    console.error(`Error guardando ${docId} en Firebase:`, error);
  }
};

// Obtener datos de Firestore
export const getData = async (docId: string): Promise<any> => {
  try {
    const docRef = doc(db, COLLECTION_NAME, docId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data();
    } else {
      return null;
    }
  } catch (error) {
    console.warn(`Error recuperando ${docId} de Firebase:`, error);
    return null;
  }
};
