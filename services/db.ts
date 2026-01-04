
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

// --- CONFIGURACIÓN DE FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyDp_r44LmYtG-W6WVCqekbdA6o_aYVbdTs",
  authDomain: "facebookclone-41e43.firebaseapp.com",
  projectId: "facebookclone-41e43",
  storageBucket: "facebookclone-41e43.firebasestorage.app",
  messagingSenderId: "502006792972",
  appId: "1:502006792972:web:bd327da02620efccf9bf29",
  measurementId: "G-7QD5QDF1K2"
};

// Inicializar Firebase
let db: any = null;
try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log("Firebase inicializado correctamente:", firebaseConfig.projectId);
} catch (e) {
    console.error("Error inicializando Firebase:", e);
}

// Nombre de la colección principal
const COLLECTION_NAME = "paco_show_data";
const TIMEOUT_MS = 5000; // 5 segundos máximo de espera

// Guardar datos
export const saveData = async (docId: string, data: any) => {
  if (!db) return;
  try {
    // Estructura: { data: { ...contenido real... } }
    await setDoc(doc(db, COLLECTION_NAME, docId), { data }, { merge: true });
    // console.log(`Guardado exitoso: ${docId}`);
  } catch (error) {
    console.error(`Error guardando ${docId}:`, error);
  }
};

// Leer datos con Timeout y manejo robusto de errores
export const getData = async (docId: string): Promise<any> => {
  if (!db) return null;

  try {
    // Promesa que falla si tarda mucho
    const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Firebase timeout")), TIMEOUT_MS)
    );

    const docRef = doc(db, COLLECTION_NAME, docId);
    
    // Carrera entre la base de datos y el timeout
    const docSnap: any = await Promise.race([
        getDoc(docRef),
        timeoutPromise
    ]);

    if (docSnap && typeof docSnap.exists === 'function' && docSnap.exists()) {
      return docSnap.data().data;
    } else {
      return null;
    }
  } catch (error) {
    console.warn(`No se pudo cargar ${docId} (usando datos locales). Razón:`, error);
    return null;
  }
};
