// Phones: Google's native SDK. Firestore keeps an offline copy on the device by default.
// The browser version is index.web.ts and must export the same names.
import { connectAuthEmulator, getAuth } from '@react-native-firebase/auth';
import { connectFirestoreEmulator, getFirestore } from '@react-native-firebase/firestore';

export {
  createUserWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail,
  signInWithEmailAndPassword, signOut,
} from '@react-native-firebase/auth';
export { collection, doc, onSnapshot, setDoc, writeBatch } from '@react-native-firebase/firestore';

export const auth = getAuth();
export const db = getFirestore();

if (__DEV__ && process.env.EXPO_PUBLIC_USE_EMULATOR === '1') {
  connectAuthEmulator(auth, 'http://localhost:9099');
  connectFirestoreEmulator(db, 'localhost', 8080);
}
