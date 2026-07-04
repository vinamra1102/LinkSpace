import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore, doc, getDoc, collection, query, orderBy, getDocs } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getServerApp() {
  if (getApps().length) return getApp();
  return initializeApp(firebaseConfig);
}

export interface PublicProfile {
  username: string;
  displayName: string;
  bio: string;
  avatarURL: string;
}

export interface PublicLink {
  id: string;
  title: string;
  url: string;
  order: number;
  clicks: number;
}

export async function resolveUsername(
  username: string
): Promise<{ profile: PublicProfile; links: PublicLink[] } | null> {
  try {
    const app = getServerApp();
    const db = getFirestore(app);

    // Look up username → uid
    const usernameDoc = await getDoc(doc(db, "usernames", username));
    if (!usernameDoc.exists()) return null;

    const { uid } = usernameDoc.data() as { uid: string };

    // Fetch profile
    const userDoc = await getDoc(doc(db, "users", uid));
    if (!userDoc.exists()) return null;

    const userData = userDoc.data();
    const profile: PublicProfile = {
      username: userData.username,
      displayName: userData.displayName,
      bio: userData.bio || "",
      avatarURL: userData.avatarURL || "",
    };

    // Fetch links
    const linksRef = collection(db, "users", uid, "links");
    const q = query(linksRef, orderBy("order", "asc"));
    const linksSnapshot = await getDocs(q);
    const links: PublicLink[] = linksSnapshot.docs.map((d) => ({
      id: d.id,
      ...d.data(),
    })) as PublicLink[];

    return { profile, links };
  } catch {
    return null;
  }
}
