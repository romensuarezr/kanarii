import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { DirectConversation, SystemAnnouncement } from '../lib/services/_types';
import { useConversations, ParticipantMeta } from '../hooks/useConversations';
import { useToast } from '../components/Toaster';

interface MessagesContextType {
  conversations: DirectConversation[];
  officialAnnouncements: SystemAnnouncement[];
  unreadMessagesCount: number;
  loading: boolean;
  isDrawerOpen: boolean;
  isOfficialOpen: boolean;
  activeConversation: DirectConversation | null;
  isThreadMinimized: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  openOfficialChannel: () => void;
  closeOfficialChannel: () => void;
  selectConversation: (conv: DirectConversation) => Promise<void>;
  openConversation: (
    targetUserId: string,
    targetProfile?: { displayName?: string; photoURL?: string; headline?: string }
  ) => Promise<void>;
  closeThread: () => void;
  toggleMinimizeThread: () => void;
  sendMessage: (pairId: string, text: string) => Promise<string>;
  getOtherParticipant: (conv: DirectConversation) => ParticipantMeta;
}

const MessagesContext = createContext<MessagesContextType>({} as MessagesContextType);

export const MessagesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t } = useTranslation('messages');
  const { error: toastError } = useToast();
  const {
    conversations,
    officialAnnouncements,
    unreadMessagesCount,
    loading,
    getOtherParticipant,
    startConversation,
    sendMessage,
    markAsRead,
  } = useConversations();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isOfficialOpen, setIsOfficialOpen] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [fallbackActiveConv, setFallbackActiveConv] = useState<DirectConversation | null>(null);
  const [isThreadMinimized, setIsThreadMinimized] = useState(false);

  // Sincroniza la conversación activa con la lista en tiempo real cuando exista en ella
  const activeConversation = useMemo(() => {
    if (!activeConversationId) return null;
    return conversations.find((c) => c.id === activeConversationId) || fallbackActiveConv;
  }, [activeConversationId, conversations, fallbackActiveConv]);

  const openDrawer = useCallback(() => {
    setIsDrawerOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const openOfficialChannel = useCallback(() => {
    setIsOfficialOpen(true);
    setActiveConversationId(null);
    setFallbackActiveConv(null);
    setIsDrawerOpen(false);
  }, []);

  const closeOfficialChannel = useCallback(() => {
    setIsOfficialOpen(false);
  }, []);

  const selectConversation = useCallback(
    async (conv: DirectConversation) => {
      setIsOfficialOpen(false);
      setActiveConversationId(conv.id);
      setFallbackActiveConv(conv);
      setIsThreadMinimized(false);
      setIsDrawerOpen(false);
      await markAsRead(conv.id);
    },
    [markAsRead]
  );

  const openConversation = useCallback(
    async (
      targetUserId: string,
      targetProfile?: { displayName?: string; photoURL?: string; headline?: string }
    ) => {
      try {
        const conv = await startConversation(targetUserId, targetProfile);
        if (!conv) return;
        setIsOfficialOpen(false);
        setActiveConversationId(conv.id);
        setFallbackActiveConv(conv);
        setIsThreadMinimized(false);
        setIsDrawerOpen(false);
        await markAsRead(conv.id);
      } catch (err) {
        console.error('Error opening conversation:', err);
        toastError(t('openError', 'No se pudo iniciar la conversación. Verifica que tenéis conexión activa.'));
      }
    },
    [startConversation, markAsRead, toastError, t]
  );

  const closeThread = useCallback(() => {
    setActiveConversationId(null);
    setFallbackActiveConv(null);
    setIsThreadMinimized(false);
  }, []);

  const toggleMinimizeThread = useCallback(() => {
    setIsThreadMinimized((prev) => !prev);
  }, []);

  return (
    <MessagesContext.Provider
      value={{
        conversations,
        officialAnnouncements,
        unreadMessagesCount,
        loading,
        isDrawerOpen,
        isOfficialOpen,
        activeConversation,
        isThreadMinimized,
        openDrawer,
        closeDrawer,
        openOfficialChannel,
        closeOfficialChannel,
        selectConversation,
        openConversation,
        closeThread,
        toggleMinimizeThread,
        sendMessage,
        getOtherParticipant,
      }}
    >
      {children}
    </MessagesContext.Provider>
  );
};

export const useMessages = () => useContext(MessagesContext);
