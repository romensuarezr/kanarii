import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useComunidad } from '../contexts/ComunidadContext';
import {
  listenAnnouncements,
  listenUserAnnouncementStates,
  markAnnouncementRead,
} from '../lib/services/systemAnnouncements';
import {
  subscribeToUserNotifications,
  subscribeToNotificaciones,
  markUserNotificationAsRead,
  marcarNotificacionLeida,
} from '../lib/services/notificaciones';
import { SystemAnnouncement, AnnouncementUserState, NotificacionKanarii } from '../lib/services/_types';

export interface UnifiedNotificationItem {
  id: string;
  source: 'system' | 'user' | 'community';
  title: string;
  body: string;
  type?: string;
  senderName?: string;
  senderPhotoURL?: string;
  linkUrl?: string;
  createdAt: Date;
  isRead: boolean;
  meta?: Record<string, any>;
}

function parseDate(val: any): Date {
  if (!val) return new Date();
  if (val instanceof Date) return val;
  if (typeof val.toDate === 'function') return val.toDate();
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date();
}

export function useNotificationCenter() {
  const { user } = useAuth();
  const { currentCommunityId } = useComunidad();
  const userId = user?.uid;

  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [announcementStates, setAnnouncementStates] = useState<Record<string, AnnouncementUserState>>({});
  const [userNotifs, setUserNotifs] = useState<any[]>([]);
  const [communityNotifs, setCommunityNotifs] = useState<NotificacionKanarii[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // 1. Escuchar anuncios globales del sistema
  useEffect(() => {
    const unsubscribe = listenAnnouncements((data) => {
      setAnnouncements(data || []);
    }, 25);
    return () => unsubscribe();
  }, []);

  // 2. Escuchar estados de lectura de anuncios del usuario
  useEffect(() => {
    if (!userId) {
      setAnnouncementStates({});
      return;
    }
    const unsubscribe = listenUserAnnouncementStates(userId, (states) => {
      setAnnouncementStates(states || {});
    });
    return () => unsubscribe();
  }, [userId]);

  // 3. Escuchar notificaciones directas / personales del usuario
  useEffect(() => {
    if (!userId) {
      setUserNotifs([]);
      return;
    }
    const unsubscribe = subscribeToUserNotifications(userId, (notifs) => {
      setUserNotifs(notifs || []);
    });
    return () => unsubscribe();
  }, [userId]);

  // 4. Escuchar notificaciones comunitarias legadas
  useEffect(() => {
    if (!currentCommunityId || !userId) {
      setCommunityNotifs([]);
      setLoading(false);
      return;
    }
    const unsubscribe = subscribeToNotificaciones(
      currentCommunityId,
      userId,
      (notifs) => {
        setCommunityNotifs(notifs || []);
        setLoading(false);
      },
      () => {
        setCommunityNotifs([]);
        setLoading(false);
      }
    );
    return () => unsubscribe();
  }, [currentCommunityId, userId]);

  // Consolidar feed unificado de notificaciones
  const items = useMemo<UnifiedNotificationItem[]>(() => {
    const list: UnifiedNotificationItem[] = [];

    // Anuncios del sistema
    for (const ann of announcements) {
      // Filtrar expirados si aplica
      if (ann.expiresAt) {
        const exp = parseDate(ann.expiresAt);
        if (exp.getTime() < Date.now()) continue;
      }
      const isRead = !!announcementStates[ann.id]?.isRead;
      list.push({
        id: ann.id,
        source: 'system',
        title: ann.title,
        body: ann.body,
        type: ann.type || 'info',
        senderName: ann.authorName || 'Kanarii Equipo',
        linkUrl: ann.linkUrl,
        createdAt: parseDate(ann.createdAt),
        isRead,
      });
    }

    // Notificaciones personales en /users/{uid}/notifications
    for (const un of userNotifs) {
      list.push({
        id: un.id,
        source: 'user',
        title: un.title || '',
        body: un.body || '',
        type: un.type || 'system',
        senderName: un.senderName,
        senderPhotoURL: un.senderPhotoURL,
        linkUrl: un.linkUrl,
        createdAt: parseDate(un.createdAt),
        isRead: !!un.leida,
        meta: un.meta,
      });
    }

    // Notificaciones comunitarias legadas
    for (const cn of communityNotifs) {
      list.push({
        id: cn.id,
        source: 'community',
        title: cn.tipo || 'Comunidad',
        body: cn.meta?.excerpt || '',
        type: cn.tipo,
        senderName: cn.meta?.autorNombre,
        linkUrl: cn.meta?.url,
        createdAt: parseDate(cn.creadaAt),
        isRead: !!cn.leida,
        meta: cn.meta,
      });
    }

    // Orden cronológico descendente
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }, [announcements, announcementStates, userNotifs, communityNotifs]);

  const unreadCount = useMemo(() => {
    return items.filter((item) => !item.isRead).length;
  }, [items]);

  const markAsRead = useCallback(
    async (item: UnifiedNotificationItem) => {
      if (!userId || item.isRead) return;
      try {
        if (item.source === 'system') {
          await markAnnouncementRead(userId, item.id);
        } else if (item.source === 'user') {
          await markUserNotificationAsRead(userId, item.id);
        } else if (item.source === 'community' && currentCommunityId) {
          await marcarNotificacionLeida(currentCommunityId, userId, item.id);
        }
      } catch (err) {
        console.error('Error al marcar notificación como leída:', err);
      }
    },
    [userId, currentCommunityId]
  );

  const markAllAsRead = useCallback(async () => {
    if (!userId) return;
    const unreadItems = items.filter((item) => !item.isRead);
    await Promise.allSettled(unreadItems.map((item) => markAsRead(item)));
  }, [userId, items, markAsRead]);

  return {
    items,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
  };
}
