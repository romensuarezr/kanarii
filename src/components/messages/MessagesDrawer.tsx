import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Search, Megaphone, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useMessages } from '../../contexts/MessagesContext';

function formatShortTime(ts: any, t: any): string {
  if (!ts) return '';
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '';

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMin < 2) return t('justNow', 'Ahora');
  if (diffHours < 1) return `${diffMin}m`;
  if (diffDays < 1) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString();
}

export function MessagesDrawer() {
  const { t } = useTranslation('messages');
  const { user } = useAuth();
  const {
    conversations,
    officialAnnouncements,
    unreadMessagesCount,
    loading,
    isDrawerOpen,
    closeDrawer,
    openOfficialChannel,
    selectConversation,
    getOtherParticipant,
  } = useMessages();

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const other = getOtherParticipant(conv);
      const name = (other.displayName || '').toLowerCase();
      const last = (conv.lastMessage || '').toLowerCase();
      return name.includes(q) || last.includes(q);
    });
  }, [conversations, searchTerm, getOtherParticipant]);

  const latestOfficial = officialAnnouncements[0];

  const drawerContent = (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs cursor-pointer"
          />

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
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-base sm:text-lg text-text-strong flex items-center gap-2">
                    {t('drawerTitle', 'Mensajes')}
                    {unreadMessagesCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-forest-deep text-white">
                        {unreadMessagesCount}
                      </span>
                    )}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label={t('close', 'Cerrar')}
                className="p-2 rounded-xl text-stone-500 hover:text-text-strong hover:bg-sand-light transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Buscador */}
            <div className="p-3 border-b border-border bg-bg-surface/60">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('searchPlaceholder', 'Buscar conversaciones...')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-bg-page border border-border text-xs text-text-strong placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-forest-deep/20"
                />
              </div>
            </div>

            {/* Lista de Conversaciones */}
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
              {/* Canal Oficial Fijado */}
              <button
                type="button"
                onClick={openOfficialChannel}
                className="w-full text-left p-3.5 rounded-2xl border border-brand-terracota/30 bg-brand-terracota/5 hover:bg-brand-terracota/10 transition-all flex items-start gap-3 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-terracota/15 text-brand-terracota flex items-center justify-center shrink-0 border border-brand-terracota/30">
                  <Megaphone className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-bold text-xs text-text-strong truncate">
                        {t('officialChannelTitle', 'Kanarii Oficial')}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-brand-terracota text-white shrink-0">
                        {t('officialBadge', 'Equipo')}
                      </span>
                    </div>
                    {latestOfficial?.createdAt && (
                      <span className="text-[11px] text-stone-400 shrink-0">
                        {formatShortTime(latestOfficial.createdAt, t)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-stone-600 truncate">
                    {latestOfficial
                      ? latestOfficial.title
                      : t('officialChannelSubtitle', 'Novedades, avisos y guía de la comunidad')}
                  </p>
                </div>
              </button>

              {/* Conversaciones 1-a-1 */}
              {loading ? (
                <div className="py-10 text-center text-xs text-stone-400">
                  {t('loading', 'Cargando conversaciones...')}
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-sand-light flex items-center justify-center text-stone-400">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif font-semibold text-text-strong text-sm">
                      {t('emptyTitle', 'Aún no tienes chats privados')}
                    </h3>
                    <p className="text-xs text-stone-500 max-w-xs leading-relaxed">
                      {t('emptyDescription', 'Pulsa "Enviar mensaje" desde cualquier Pasaporte, Tarjeta de Sinergia o miembro de tu nodo para iniciar una conversación.')}
                    </p>
                  </div>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const other = getOtherParticipant(conv);
                  const unread = (user?.uid && conv.unreadCount?.[user.uid]) || 0;
                  const initial = (other.displayName || 'U').charAt(0).toUpperCase();

                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => selectConversation(conv)}
                      className={`w-full text-left p-3 sm:p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                        unread > 0
                          ? 'bg-bg-surface border-forest-deep/25 shadow-xs ring-1 ring-forest-deep/10 hover:border-forest-deep/40'
                          : 'bg-bg-surface/70 border-border/70 hover:bg-bg-surface hover:border-border'
                      }`}
                    >
                      {other.photoURL ? (
                        <img
                          src={other.photoURL}
                          alt={other.displayName || 'Avatar'}
                          className="w-10 h-10 rounded-xl object-cover shrink-0 border border-border"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-forest-deep/10 text-forest-deep font-serif font-bold text-sm flex items-center justify-center shrink-0 border border-forest-deep/20">
                          {initial}
                        </div>
                      )}

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-text-strong truncate">
                            {other.displayName}
                          </span>
                          <span className="text-[11px] text-stone-400 whitespace-nowrap shrink-0">
                            {formatShortTime(conv.updatedAt, t)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-xs truncate ${unread > 0 ? 'font-medium text-text-strong' : 'text-stone-500'}`}>
                            {conv.lastMessage || t('startConversationPrompt', 'Conversación iniciada')}
                          </p>
                          {unread > 0 && (
                            <span className="px-1.5 py-0.2 min-w-4.5 h-4.5 rounded-full bg-forest-deep text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {unread > 99 ? '99+' : unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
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
