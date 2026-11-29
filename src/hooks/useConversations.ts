import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { DirectConversation, SystemAnnouncement } from '../lib/services/_types';
import {
  listenUserConversations,
  getOrCreateConversation,
  sendChatMessage,
  markConversationRead,
} from '../lib/services/messages';
import { listenAnnouncements } from '../lib/services/systemAnnouncements';

export interface ParticipantMeta {
  uid: string;
  displayName?: string;
  photoURL?: string;
  headline?: string;
}

/**
 * Hook para gestionar conversaciones 1-a-1 en tiempo real y el canal oficial de avisos.
 */
export function useConversations() {
  const { user, appUser } = useAuth();
  const [conversations, setConversations] = useState<DirectConversation[]>([]);
  const [officialAnnouncements, setOfficialAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user?.uid) {
      setConversations([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = listenUserConversations(user.uid, (list) => {
      setConversations(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  useEffect(() => {
    if (!user?.uid) {
      setOfficialAnnouncements([]);
      return;
    }

    const unsubscribe = listenAnnouncements((list) => {
      const msgChannel = list.filter((a) => a.channel === 'messages' || a.channel === 'both');
      setOfficialAnnouncements(msgChannel);
    });

    return () => unsubscribe();
  }, [user?.uid]);

  const unreadMessagesCount = useMemo(() => {
    if (!user?.uid) return 0;
    return conversations.reduce((acc, conv) => {
      const count = conv.unreadCount?.[user.uid];
      return acc + (typeof count === 'number' ? count : 0);
    }, 0);
  }, [conversations, user?.uid]);

  const getOtherParticipant = useCallback(
    (conv: DirectConversation): ParticipantMeta => {
      const currentUid = user?.uid || '';
      const otherUid = conv.participants.find((id) => id !== currentUid) || currentUid;
      const profile = conv.participantProfiles?.[otherUid];
      return {
        uid: otherUid,
        displayName: profile?.displayName || otherUid,
        photoURL: profile?.photoURL || '',
        headline: profile?.headline || '',
      };
    },
    [user?.uid]
  );

  const startConversation = useCallback(
    async (
      targetUserId: string,
      targetProfile?: { displayName?: string; photoURL?: string; headline?: string }
    ): Promise<DirectConversation | null> => {
      if (!user?.uid || !targetUserId || user.uid === targetUserId) return null;

      const currentUserProfile = {
        displayName: appUser?.displayName || user.displayName || 'Usuario',
        photoURL: appUser?.photoURL || user.photoURL || '',
        headline: '',
      };

      const conv = await getOrCreateConversation(user.uid, targetUserId, {
        currentUserProfile,
        targetUserProfile: targetProfile,
      });

      return conv;
    },
    [user?.uid, user?.displayName, user?.photoURL, appUser?.displayName, appUser?.photoURL]
  );

  const sendMessage = useCallback(
    async (pairId: string, text: string) => {
      if (!user?.uid) return '';
      return sendChatMessage(pairId, user.uid, text, {
        displayName: appUser?.displayName || user.displayName || 'Usuario',
        photoURL: appUser?.photoURL || user.photoURL || '',
      });
    },
    [user?.uid, user?.displayName, user?.photoURL, appUser?.displayName, appUser?.photoURL]
  );

  const markAsRead = useCallback(
    async (pairId: string) => {
      if (!user?.uid) return;
      await markConversationRead(pairId, user.uid);
    },
    [user?.uid]
  );

  return {
    conversations,
    officialAnnouncements,
    unreadMessagesCount,
    loading,
    getOtherParticipant,
    startConversation,
    sendMessage,
    markAsRead,
  };
}
