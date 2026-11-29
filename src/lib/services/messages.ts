import {
  collection,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  increment,
} from 'firebase/firestore';
import { db } from '../firebase';
import { DirectConversation, ChatMessage } from './_types';

const CONVERSATIONS_COLLECTION = 'conversations';

/**
 * Genera el pairId determinista combinando y ordenando alfabéticamente los 2 UIDs.
 */
export function getPairId(uidA: string, uidB: string): string {
  return uidA < uidB ? `${uidA}_${uidB}` : `${uidB}_${uidA}`;
}

/**
 * Obtiene o crea la conversación 1-a-1 determinista entre dos usuarios.
 */
export async function getOrCreateConversation(
  currentUserId: string,
  targetUserId: string,
  meta?: {
    currentUserProfile?: { displayName?: string; photoURL?: string; headline?: string };
    targetUserProfile?: { displayName?: string; photoURL?: string; headline?: string };
  }
): Promise<DirectConversation> {
  if (!currentUserId || !targetUserId) {
    throw new Error('Se requieren ambos userIds para abrir una conversación');
  }

  const pairId = getPairId(currentUserId, targetUserId);
  const convDocRef = doc(db, CONVERSATIONS_COLLECTION, pairId);
  const snap = await getDoc(convDocRef);

  if (snap.exists()) {
    return {
      id: snap.id,
      ...snap.data(),
    } as DirectConversation;
  }

  const participants: [string, string] = currentUserId < targetUserId
    ? [currentUserId, targetUserId]
    : [targetUserId, currentUserId];

  const participantProfiles: Record<string, any> = {};
  if (meta?.currentUserProfile) {
    participantProfiles[currentUserId] = meta.currentUserProfile;
  }
  if (meta?.targetUserProfile) {
    participantProfiles[targetUserId] = meta.targetUserProfile;
  }

  const initialData: Partial<DirectConversation> = {
    pairId,
    participants,
    participantProfiles,
    lastMessage: '',
    lastMessageSenderId: '',
    unreadCount: {
      [currentUserId]: 0,
      [targetUserId]: 0,
    },
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(convDocRef, initialData);

  return {
    id: pairId,
    ...initialData,
  } as DirectConversation;
}

/**
 * Envía un mensaje en la conversación 1-a-1 e incrementa el contador de no leídos del receptor.
 */
export async function sendChatMessage(
  pairId: string,
  senderId: string,
  text: string,
  senderProfile?: { displayName?: string; photoURL?: string }
): Promise<string> {
  const cleanText = text.trim();
  if (!cleanText || !pairId || !senderId) return '';

  const messagesRef = collection(db, CONVERSATIONS_COLLECTION, pairId, 'messages');
  const convRef = doc(db, CONVERSATIONS_COLLECTION, pairId);

  // 1. Guardar mensaje en subcolección
  const msgDoc = await addDoc(messagesRef, {
    conversationId: pairId,
    senderId,
    senderName: senderProfile?.displayName || 'Usuario',
    senderPhotoURL: senderProfile?.photoURL || '',
    text: cleanText,
    createdAt: serverTimestamp(),
  });

  // 2. Extraer receptor a partir del documento de conversación o del pairId (soportando UIDs con '_')
  let receiverId = '';
  if (pairId.startsWith(`${senderId}_`)) {
    receiverId = pairId.slice(senderId.length + 1);
  } else if (pairId.endsWith(`_${senderId}`)) {
    receiverId = pairId.slice(0, pairId.length - senderId.length - 1);
  } else {
    const convSnap = await getDoc(convRef);
    const participants = (convSnap.data()?.participants as string[] | undefined) || [];
    receiverId = participants.find((uid) => uid !== senderId) || '';
  }

  // 3. Actualizar metadata de conversación
  const updatePayload: Record<string, any> = {
    lastMessage: cleanText,
    lastMessageSenderId: senderId,
    updatedAt: serverTimestamp(),
  };

  if (receiverId) {
    updatePayload[`unreadCount.${receiverId}`] = increment(1);
  }

  await updateDoc(convRef, updatePayload);

  return msgDoc.id;
}

/**
 * Marca como leída una conversación para el usuario actual reseteando su unreadCount.
 */
export async function markConversationRead(pairId: string, userId: string): Promise<void> {
  if (!pairId || !userId) return;
  const convRef = doc(db, CONVERSATIONS_COLLECTION, pairId);
  try {
    await updateDoc(convRef, {
      [`unreadCount.${userId}`]: 0,
    });
  } catch (err) {
    console.warn('Error resetting unreadCount for conversation:', err);
  }
}

/**
 * Escucha las conversaciones activas del usuario autenticado.
 */
export function listenUserConversations(
  userId: string,
  callback: (conversations: DirectConversation[]) => void
) {
  if (!userId) {
    callback([]);
    return () => {};
  }

  const q = query(
    collection(db, CONVERSATIONS_COLLECTION),
    where('participants', 'array-contains', userId),
    orderBy('updatedAt', 'desc'),
    limit(50)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as DirectConversation[];
      callback(list);
    },
    (err) => {
      console.error('Error listening user conversations:', err);
      callback([]);
    }
  );
}

/**
 * Escucha los mensajes de una conversación específica en tiempo real.
 */
export function listenMessages(
  pairId: string,
  callback: (messages: ChatMessage[]) => void,
  maxMessages = 100
) {
  if (!pairId) {
    callback([]);
    return () => {};
  }

  const q = query(
    collection(db, CONVERSATIONS_COLLECTION, pairId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(maxMessages)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      })) as ChatMessage[];
      callback(list);
    },
    (err) => {
      console.error('Error listening messages:', err);
      callback([]);
    }
  );
}
