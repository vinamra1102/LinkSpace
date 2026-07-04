import { doc, getDoc, updateDoc } from "firebase/firestore";
import { getFirebaseDb } from "./firebase";

export interface UserProfile {
  username: string;
  displayName: string;
  bio: string;
  avatarURL: string;
}

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const db = getFirebaseDb();
  const userDoc = await getDoc(doc(db, "users", uid));
  if (!userDoc.exists()) return null;
  return userDoc.data() as UserProfile;
}

export async function updateProfile(uid: string, data: Partial<Pick<UserProfile, "displayName" | "bio" | "avatarURL">>) {
  const db = getFirebaseDb();
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, data);
}
