import {
  collection,
  doc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "./firebase";

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  order: number;
  clicks: number;
}

export async function fetchLinks(uid: string): Promise<LinkItem[]> {
  const db = getFirebaseDb();
  const linksRef = collection(db, "users", uid, "links");
  const q = query(linksRef, orderBy("order", "asc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as LinkItem[];
}

export async function addLink(uid: string, title: string, url: string, order: number) {
  const db = getFirebaseDb();
  const linksRef = collection(db, "users", uid, "links");
  const docRef = await addDoc(linksRef, {
    title,
    url,
    order,
    clicks: 0,
    createdAt: serverTimestamp(),
  });
  // Store mapping so click endpoint can find the owner
  await setDoc(doc(db, "linkOwners", docRef.id), { uid });
}

export async function updateLink(uid: string, linkId: string, data: Partial<Pick<LinkItem, "title" | "url">>) {
  const db = getFirebaseDb();
  const linkRef = doc(db, "users", uid, "links", linkId);
  await updateDoc(linkRef, data);
}

export async function deleteLink(uid: string, linkId: string) {
  const db = getFirebaseDb();
  const linkRef = doc(db, "users", uid, "links", linkId);
  await deleteDoc(linkRef);
}

export async function reorderLinks(uid: string, links: LinkItem[]) {
  const db = getFirebaseDb();
  const batch = writeBatch(db);
  links.forEach((link, index) => {
    const linkRef = doc(db, "users", uid, "links", link.id);
    batch.update(linkRef, { order: index });
  });
  await batch.commit();
}
