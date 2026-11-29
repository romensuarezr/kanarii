import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../firebase';
import { SystemAnnouncement, AnnouncementUserState } from './_types';

const ANNOUNCEMENTS_COLLECTION = 'system_announcements';

/**
 * Publica un nuevo anuncio global del sistema (Solo ejecutable por administradores globales en Firestore).
 */
export async function publishAnnouncement(data: {
  title: string;
  body: string;
  type?: 'update' | 'maintenance' | 'feature' | 'info';
  channel?: 'notifications' | 'messages' | 'both';
  linkUrl?: string;
  expiresAt?: Date | null;
  createdBy?: string;
  authorName?: string;
  isDemo?: boolean;
}): Promise<string> {
  const announcementsRef = collection(db, ANNOUNCEMENTS_COLLECTION);
  const newDocRef = doc(announcementsRef);
  const payload = {
    title: data.title,
    body: data.body,
    type: data.type || 'update',
    channel: data.channel || 'both',
    linkUrl: data.linkUrl || '',
    expiresAt: data.expiresAt ? data.expiresAt.toISOString() : null,
    createdBy: data.createdBy || 'system',
    authorName: data.authorName || 'Kanarii Equipo',
    isDemo: !!data.isDemo,
    createdAt: serverTimestamp(),
  };

  await setDoc(newDocRef, payload);
  return newDocRef.id;
}

/**
 * Obtiene los anuncios globales activos ordenados por fecha descendente.
 */
export async function getActiveAnnouncements(maxCount = 20): Promise<SystemAnnouncement[]> {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...docSnap.data(),
  })) as SystemAnnouncement[];
}

/**
 * Escucha en tiempo real los anuncios del sistema.
 */
export function listenAnnouncements(
  callback: (announcements: SystemAnnouncement[]) => void,
  maxCount = 20
) {
  const q = query(
    collection(db, ANNOUNCEMENTS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(maxCount)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as SystemAnnouncement[];
      callback(list);
    },
    (err) => {
      console.error('Error escuchando system_announcements:', err);
      callback([]);
    }
  );
}

/**
 * Marca un anuncio global como leído para un usuario concreto en /users/{userId}/announcement_states/{announcementId}.
 */
export async function markAnnouncementRead(userId: string, announcementId: string): Promise<void> {
  if (!userId || !announcementId) return;
  const stateDocRef = doc(db, 'users', userId, 'announcement_states', announcementId);
  await setDoc(
    stateDocRef,
    {
      isRead: true,
      readAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Escucha los estados de lectura de anuncios del usuario actual.
 */
export function listenUserAnnouncementStates(
  userId: string,
  callback: (states: Record<string, AnnouncementUserState>) => void
) {
  if (!userId) {
    callback({});
    return () => {};
  }

  const statesRef = collection(db, 'users', userId, 'announcement_states');
  return onSnapshot(
    statesRef,
    (snapshot) => {
      const result: Record<string, AnnouncementUserState> = {};
      snapshot.docs.forEach((docSnap) => {
        result[docSnap.id] = {
          id: docSnap.id,
          isRead: !!docSnap.data().isRead,
          readAt: docSnap.data().readAt,
        };
      });
      callback(result);
    },
    (err) => {
      console.error('Error escuchando announcement_states:', err);
      callback({});
    }
  );
}
