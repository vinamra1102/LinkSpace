import { doc, getDoc, updateDoc } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { getFirebaseDb, getFirebaseStorage } from "./firebase";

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

export async function updateProfile(uid: string, data: Partial<Pick<UserProfile, "displayName" | "bio">>) {
  const db = getFirebaseDb();
  const userRef = doc(db, "users", uid);
  await updateDoc(userRef, data);
}

export async function uploadAvatar(uid: string, file: File): Promise<string> {
  const storage = getFirebaseStorage();
  const avatarRef = ref(storage, `avatars/${uid}`);
  await uploadBytes(avatarRef, file);
  const downloadURL = await getDownloadURL(avatarRef);

  const db = getFirebaseDb();
  await updateDoc(doc(db, "users", uid), { avatarURL: downloadURL });

  return downloadURL;
}
