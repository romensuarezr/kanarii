import { runTransaction } from 'firebase/firestore';
import { 
  db, 
  collection, 
  query, 
  where, 
  orderBy, 
  doc, 
  increment,
  subscribeToCollection 
} from './_core';
import { NotificacionKanarii } from './_types';

/**
 * Suscripción a notificaciones no leídas del miembro actual de la comunidad.
 */
export function subscribeToNotificaciones(
  communityId: string,
  userId: string,
  callback: (data: NotificacionKanarii[]) => void,
  onError?: (err: Error) => void
) {
  const memberId = `${communityId}_${userId}`;
  const memberRef = doc(db, 'community_members', memberId);
  const notifsCol = collection(memberRef, 'notificaciones');
  const q = query(
    notifsCol, 
    where('leida', '==', false), 
    orderBy('creadaAt', 'desc')
  );

  return subscribeToCollection(
    q,
    (data) => callback(data as NotificacionKanarii[]),
    'notificaciones',
    onError
  );
}

/**
 * Marca una notificación como leída decrementando el contador desnormalizado.
 * Utiliza una transacción para prevenir contadores negativos.
 */
export async function marcarNotificacionLeida(
  communityId: string,
  userId: string,
  notifId: string
): Promise<void> {
  const memberId = `${communityId}_${userId}`;
  const memberRef = doc(db, 'community_members', memberId);
  const notifRef = doc(memberRef, 'notificaciones', notifId);

  await runTransaction(db, async (transaction) => {
    const memberSnap = await transaction.get(memberRef);
    const current = memberSnap.data()?.unreadNotifCount ?? 0;

    // Actualiza la notificación a leída
    transaction.update(notifRef, { leida: true });

    // Decrementa el contador solo si es mayor que 0
    if (current > 0) {
      transaction.update(memberRef, { 
        unreadNotifCount: increment(-1) 
      });
    }
  });
}

/**
 * Envía una notificación personal a un usuario en su colección raíz /users/{targetUserId}/notifications.
 */
export async function sendUserNotification(
  targetUserId: string,
  notification: {
    senderId?: string;
    senderName?: string;
    senderPhotoURL?: string;
    type: 'connection_request' | 'connection_accepted' | 'mention' | 'task_assigned' | 'proposal_update' | 'system';
    title?: string;
    body: string;
    linkUrl?: string;
    meta?: Record<string, any>;
  }
): Promise<string> {
  if (!targetUserId) throw new Error('targetUserId es requerido');

  const notifsCol = collection(db, 'users', targetUserId, 'notifications');
  const newDocRef = doc(notifsCol);
  const payload = {
    userId: targetUserId,
    senderId: notification.senderId || '',
    senderName: notification.senderName || '',
    senderPhotoURL: notification.senderPhotoURL || '',
    type: notification.type,
    title: notification.title || '',
    body: notification.body,
    linkUrl: notification.linkUrl || '',
    meta: notification.meta || {},
    leida: false,
    createdAt: new Date().toISOString(),
  };

  const { setDoc } = await import('firebase/firestore');
  await setDoc(newDocRef, payload);
  return newDocRef.id;
}

/**
 * Marca una notificación personal como leída en /users/{userId}/notifications/{notifId}.
 */
export async function markUserNotificationAsRead(userId: string, notifId: string): Promise<void> {
  if (!userId || !notifId) return;
  const notifRef = doc(db, 'users', userId, 'notifications', notifId);
  const { updateDoc } = await import('firebase/firestore');
  await updateDoc(notifRef, { leida: true });
}

/**
 * Escucha las notificaciones directas no leídas del usuario en /users/{userId}/notifications.
 */
export function subscribeToUserNotifications(
  userId: string,
  callback: (notifications: any[]) => void,
  onError?: (err: Error) => void
) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  const notifsCol = collection(db, 'users', userId, 'notifications');
  const q = query(
    notifsCol,
    where('leida', '==', false),
    orderBy('createdAt', 'desc')
  );

  return subscribeToCollection(
    q,
    (data) => callback(data),
    'user_notifications',
    onError
  );
}
