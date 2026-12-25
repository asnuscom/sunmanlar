import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  serverTimestamp 
} from "firebase/firestore";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { 
  getStorage, 
  ref, 
  uploadBytes, 
  getDownloadURL 
} from "firebase/storage";
import { compressImageFile } from "../utils/textHelper";

// User's Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBJSPYjun1C11G9VynQvmBsvG8roto5FBA",
  authDomain: "sunmanlar-31f36.firebaseapp.com",
  projectId: "sunmanlar-31f36",
  storageBucket: "sunmanlar-31f36.firebasestorage.app",
  messagingSenderId: "106447788622",
  appId: "1:106447788622:web:1bb8841cbeadb0c435c11f",
  measurementId: "G-X69G8052VE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

// Analytics (safe initialize for browser environment)
let analytics = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}
export { analytics };

// Collections constants
export const COLLECTIONS = {
  PERSONS: "persons",
  USERS: "users",
  PHOTOS: "photos",
  WALL_POSTS: "wall_posts",
  HERITAGE: "heritage_items",
  PENDING_REQUESTS: "pending_requests",
  SETTINGS: "settings"
};

export const ROLES = {
  ADMIN: "admin",
  MODERATOR: "moderator",
  MEMBER: "member"
};

// Bootstrap Admin Emails (automatically granted admin role on first sign-in)
export const ADMIN_EMAILS = [
  "casska@asnus.com"
];

export function isBootstrapAdmin(user) {
  if (!user || !user.email) return false;
  return ADMIN_EMAILS.includes(user.email.toLowerCase());
}

export function isStaffRole(role) {
  return role === ROLES.ADMIN || role === ROLES.MODERATOR;
}

export function isAdminUser(user, profile = null) {
  if (profile?.role) return isStaffRole(profile.role);
  return isBootstrapAdmin(user);
}

/**
 * Ensures a user document exists in `users/{uid}` and returns its profile.
 */
export async function ensureUserProfile(firebaseUser, extraData = {}) {
  if (!firebaseUser) return null;
  const userRef = doc(db, COLLECTIONS.USERS, firebaseUser.uid);
  const snap = await getDoc(userRef);
  const bootstrapAdmin = isBootstrapAdmin(firebaseUser);

  if (snap.exists()) {
    const existing = snap.data();
    // Upgrade bootstrap admin if needed
    if (bootstrapAdmin && existing.role !== ROLES.ADMIN) {
      const updated = { ...existing, role: ROLES.ADMIN, updatedAt: new Date().toISOString() };
      await setDoc(userRef, { role: ROLES.ADMIN, updatedAt: updated.updatedAt }, { merge: true });
      return updated;
    }
    return existing;
  }

  const newProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || "",
    displayName: extraData.displayName || firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split("@")[0] : "Aile Üyesi"),
    photoURL: firebaseUser.photoURL || null,
    role: bootstrapAdmin ? ROLES.ADMIN : ROLES.MEMBER,
    linkedPersonId: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  await setDoc(userRef, newProfile, { merge: true });
  return newProfile;
}

export async function loginWithEmail(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  const profile = await ensureUserProfile(credential.user);
  return { user: credential.user, profile };
}

export async function registerWithEmail(email, password, displayName = "") {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const profile = await ensureUserProfile(credential.user, { displayName: displayName.trim() });
  return { user: credential.user, profile };
}

export async function loginWithGoogle() {
  const credential = await signInWithPopup(auth, googleProvider);
  const profile = await ensureUserProfile(credential.user);
  return { user: credential.user, profile };
}

export async function loginAdmin(email, password) {
  const { user, profile } = await loginWithEmail(email, password);
  if (!isStaffRole(profile?.role)) {
    await signOut(auth);
    throw new Error("NOT_ADMIN");
  }
  return { user, profile };
}

export async function logoutAdmin() {
  await signOut(auth);
}

export async function resetUserPassword(email) {
  if (!email || !email.trim()) {
    throw new Error("EMPTY_EMAIL");
  }
  await sendPasswordResetEmail(auth, email.trim());
}

export function subscribeToAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Upload an image to Firebase Storage (auto-compressed on client)
 */
export async function uploadImageFile(file, path) {
  const readyFile = await compressImageFile(file, 1600, 0.8);
  try {
    const storageRef = ref(storage, `${path}/${Date.now()}_${readyFile.name}`);
    const snapshot = await uploadBytes(storageRef, readyFile);
    const downloadURL = await getDownloadURL(snapshot.ref);
    return downloadURL;
  } catch (err) {
    console.warn("Storage upload failed, fallback to base64 data URL:", err);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(readyFile);
    });
  }
}
