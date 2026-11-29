import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Bell,
  X,
  CheckCheck,
  Megaphone,
  User,
  ExternalLink,
  Users,
  CheckCircle2,
  Calendar,
  FileText,
  Info,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotificationCenter, UnifiedNotificationItem } from '../../hooks/useNotificationCenter';

interface NotificationsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

type FilterTab = 'all' | 'unread' | 'system' | 'connections';

function formatRelativeTime(date: Date, t: any): string {
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMin < 2) return t('justNow', 'Ahora mismo');
  if (diffHours < 1) return `${diffMin}m`;
  if (diffDays < 1) return `${diffHours}h`;
  if (diffDays === 1) return t('yesterday', 'Ayer');
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}

export function NotificationsDrawer({ isOpen, onClose }: NotificationsDrawerProps) {
  const { t } = useTranslation('notifications');
  const navigate = useNavigate();
  const { items, unreadCount, markAsRead, markAllAsRead } = useNotificationCenter();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  // Cerrar con Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = items.filter((item) => {
    if (filter === 'unread') return !item.isRead;
    if (filter === 'system') return item.source === 'system';
    if (filter === 'connections') return item.source === 'user' || item.source === 'community';
    return true;
  });

  const navigateToLink = (linkUrl: string) => {
    if (linkUrl.startsWith('/')) {
      navigate(linkUrl);
    } else {
      window.open(linkUrl, '_blank', 'noopener,noreferrer');
    }
    onClose();
  };

  const handleItemClick = async (item: UnifiedNotificationItem) => {
    const itemKey = `${item.source}-${item.id}`;
    setExpandedKey((prev) => (prev === itemKey ? null : itemKey));
    await markAsRead(item);
  };

  const getItemIcon = (item: UnifiedNotificationItem) => {
    if (item.source === 'system') {
      return <Megaphone className="w-4 h-4 text-brand-terracota" />;
    }
    switch (item.type) {
      case 'connection_request':
      case 'connection_accepted':
        return <Users className="w-4 h-4 text-forest-deep" />;
      case 'proposal_update':
      case 'propuesta_nueva':
        return <FileText className="w-4 h-4 text-amber-600" />;
      case 'event':
        return <Calendar className="w-4 h-4 text-rose-500" />;
      case 'task_assigned':
      case 'tarea_asignada':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      default:
        return <Info className="w-4 h-4 text-forest-deep" />;
    }
  };

  const drawerContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs cursor-pointer"
          />

          {/* Panel Lateral Deslizante */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            className="relative w-full max-w-md h-full bg-bg-page border-l border-border text-text-ink shadow-2xl flex flex-col z-10 overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-border bg-bg-surface flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-forest-deep/10 text-forest-deep flex items-center justify-center">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base sm:text-lg text-text-strong flex items-center gap-2">
                    {t('title', 'Notificaciones')}
                    {unreadCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-brand-terracota text-white">
                        {unreadCount}
                      </span>
                    )}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllAsRead()}
                    title={t('markAllAsRead', 'Marcar todas como leídas')}
                    className="p-2 rounded-xl text-xs font-medium text-forest-deep hover:bg-sand-light transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCheck className="w-4 h-4" />
                    <span className="hidden sm:inline text-xs">{t('markAllAsRead', 'Marcar leídas')}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('close', 'Cerrar')}
                  className="p-2 rounded-xl text-stone-500 hover:text-text-strong hover:bg-sand-light transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="px-4 py-2.5 border-b border-border/80 bg-bg-page flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filter === 'all'
                    ? 'bg-forest-deep text-white shadow-2xs'
                    : 'bg-bg-surface text-stone-600 hover:bg-sand-light border border-border/60'
                }`}
              >
                {t('filterAll', 'Todas')} ({items.length})
              </button>

              <button
                type="button"
                onClick={() => setFilter('unread')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filter === 'unread'
                    ? 'bg-forest-deep text-white shadow-2xs'
                    : 'bg-bg-surface text-stone-600 hover:bg-sand-light border border-border/60'
                }`}
              >
                {t('filterUnread', 'No leídas')} ({unreadCount})
              </button>

              <button
                type="button"
                onClick={() => setFilter('system')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filter === 'system'
                    ? 'bg-forest-deep text-white shadow-2xs'
                    : 'bg-bg-surface text-stone-600 hover:bg-sand-light border border-border/60'
                }`}
              >
                {t('filterSystem', 'Plataforma')}
              </button>

              <button
                type="button"
                onClick={() => setFilter('connections')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  filter === 'connections'
                    ? 'bg-forest-deep text-white shadow-2xs'
                    : 'bg-bg-surface text-stone-600 hover:bg-sand-light border border-border/60'
                }`}
              >
                {t('filterConnections', 'Conexiones')}
              </button>
            </div>

            {/* Notification List */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
              {filteredItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="w-14 h-14 rounded-3xl bg-sand-light border border-border flex items-center justify-center text-stone-400">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-sm text-text-strong">
                      {t('empty', 'No tienes notificaciones pendientes')}
                    </h3>
                    <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                      {t('emptyDescription', 'Cuando recibas mensajes, solicitudes de conexión o avisos de la comunidad aparecerán aquí.')}
                    </p>
                  </div>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const itemKey = `${item.source}-${item.id}`;
                  const isExpanded = expandedKey === itemKey;

                  return (
                  <article
                    key={itemKey}
                    onClick={() => handleItemClick(item)}
                    className={`group relative p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer ${
                      item.isRead
                        ? 'bg-bg-surface/60 border-border/70 hover:bg-bg-surface hover:border-border'
                        : 'bg-bg-surface border-forest-deep/20 shadow-xs hover:border-forest-deep/40 ring-1 ring-forest-deep/10'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {/* Avatar o Icono */}
                      {item.senderPhotoURL ? (
                        <img
                          src={item.senderPhotoURL}
                          alt={item.senderName || 'Avatar'}
                          className="w-9 h-9 rounded-xl object-cover shrink-0 mt-0.5 border border-border"
                        />
                      ) : (
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border ${
                            item.source === 'system'
                              ? 'bg-brand-terracota/10 border-brand-terracota/30'
                              : 'bg-forest-deep/10 border-forest-deep/20'
                          }`}
                        >
                          {getItemIcon(item)}
                        </div>
                      )}

                      {/* Contenido */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <div className={`flex items-center gap-1.5 ${isExpanded ? 'flex-wrap' : 'truncate'}`}>
                            {item.source === 'system' && (
                              <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-brand-terracota/15 text-brand-terracota border border-brand-terracota/30 shrink-0">
                                {t('types.sistema', 'Aviso oficial')}
                              </span>
                            )}
                            <span className={`font-semibold text-xs text-text-strong ${isExpanded ? 'whitespace-normal leading-snug' : 'truncate'}`}>
                              {item.title || item.senderName || t('title', 'Notificación')}
                            </span>
                          </div>
                          <span className="text-[11px] text-stone-400 whitespace-nowrap shrink-0">
                            {formatRelativeTime(item.createdAt, t)}
                          </span>
                        </div>

                        <p className={`text-xs text-stone-600 leading-relaxed ${isExpanded ? 'whitespace-pre-wrap' : 'line-clamp-2'}`}>
                          {item.body}
                        </p>

                        {item.linkUrl && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markAsRead(item);
                              navigateToLink(item.linkUrl!);
                            }}
                            className="pt-1 flex items-center gap-1 text-[11px] font-medium text-forest-deep hover:underline cursor-pointer"
                          >
                            <span>{t('viewDetails', 'Ver detalles')}</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {/* Punto de No Leída */}
                      {!item.isRead && (
                        <span
                          className="w-2 h-2 rounded-full bg-brand-terracota shrink-0 mt-2"
                          aria-label={t('unreadAriaLabel', 'No leída')}
                        />
                      )}
                    </div>
                  </article>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return drawerContent;
  return createPortal(drawerContent, document.body);
}
