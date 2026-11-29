import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Send, Minus, Maximize2, Megaphone, ArrowLeft, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useMessages } from '../../contexts/MessagesContext';
import { ChatMessage } from '../../lib/services/_types';
import { listenMessages, markConversationRead } from '../../lib/services/messages';

function formatMessageTime(ts: any): string {
  if (!ts) return '';
  const date = typeof ts?.toDate === 'function' ? ts.toDate() : new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatThreadWindow() {
  const { t } = useTranslation('messages');
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    activeConversation,
    isOfficialOpen,
    officialAnnouncements,
    isThreadMinimized,
    closeThread,
    closeOfficialChannel,
    toggleMinimizeThread,
    sendMessage,
    getOtherParticipant,
    openDrawer,
  } = useMessages();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeConversation?.id) {
      setMessages([]);
      return;
    }

    const unsubscribe = listenMessages(activeConversation.id, (list) => {
      setMessages(list);
      if (user?.uid) {
        markConversationRead(activeConversation.id, user.uid);
      }
    });

    return () => unsubscribe();
  }, [activeConversation?.id, user?.uid]);

  useEffect(() => {
    if (!isThreadMinimized) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isThreadMinimized, isOfficialOpen]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeConversation?.id || !draft.trim() || sending) return;

    const textToSend = draft;
    setDraft('');
    setSending(true);
    try {
      await sendMessage(activeConversation.id, textToSend);
    } catch (err) {
      console.error('Error sending message:', err);
      setDraft(textToSend);
    } finally {
      setSending(false);
    }
  };

  if (!activeConversation && !isOfficialOpen) return null;

  const other = activeConversation ? getOtherParticipant(activeConversation) : null;
  const initial = other ? (other.displayName || 'U').charAt(0).toUpperCase() : 'K';

  const windowContent = (
    <div
      className={`fixed z-[105] bg-bg-page border border-border shadow-2xl flex flex-col overflow-hidden transition-all ${
        isThreadMinimized
          ? 'bottom-0 right-4 w-80 h-14 rounded-t-2xl'
          : 'inset-0 sm:inset-auto sm:bottom-4 sm:right-4 sm:w-96 sm:h-[520px] sm:rounded-3xl'
      }`}
    >
      {/* Cabecera */}
      <div
        className="px-4 py-3 bg-bg-surface border-b border-border flex items-center justify-between gap-2 shrink-0 cursor-pointer sm:cursor-default"
        onClick={() => {
          if (isThreadMinimized) toggleMinimizeThread();
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isOfficialOpen) closeOfficialChannel();
              else closeThread();
              openDrawer();
            }}
            aria-label={t('backToList', 'Volver a mensajes')}
            className="p-1.5 rounded-xl text-stone-500 hover:text-text-strong hover:bg-sand-light transition-colors sm:hidden cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {isOfficialOpen ? (
            <div className="w-9 h-9 rounded-xl bg-brand-terracota/15 text-brand-terracota flex items-center justify-center shrink-0 border border-brand-terracota/30">
              <Megaphone className="w-4 h-4" />
            </div>
          ) : other?.photoURL ? (
            <img
              src={other.photoURL}
              alt={other.displayName || 'Avatar'}
              className="w-9 h-9 rounded-xl object-cover shrink-0 border border-border"
            />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-forest-deep/10 text-forest-deep font-serif font-bold text-sm flex items-center justify-center shrink-0 border border-forest-deep/20">
              {initial}
            </div>
          )}

          <div className="min-w-0">
            <h3 className="text-sm font-bold text-text-strong truncate">
              {isOfficialOpen ? t('officialChannelTitle', 'Kanarii Oficial') : other?.displayName}
            </h3>
            {!isThreadMinimized && (
              <p className="text-[11px] text-stone-500 truncate">
                {isOfficialOpen
                  ? t('officialChannelSubtitle', 'Equipo y Novedades')
                  : other?.headline || t('directChat', 'Chat privado')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleMinimizeThread();
            }}
            aria-label={isThreadMinimized ? t('expand', 'Expandir') : t('minimize', 'Minimizar')}
            className="hidden sm:flex p-1.5 rounded-xl text-stone-400 hover:text-text-strong hover:bg-sand-light transition-colors cursor-pointer"
          >
            {isThreadMinimized ? <Maximize2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (isOfficialOpen) closeOfficialChannel();
              else closeThread();
            }}
            aria-label={t('close', 'Cerrar')}
            className="p-1.5 rounded-xl text-stone-400 hover:text-text-strong hover:bg-sand-light transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Cuerpo */}
      {!isThreadMinimized && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-bg-page">
            {isOfficialOpen ? (
              officialAnnouncements.length === 0 ? (
                <div className="py-12 text-center text-xs text-stone-400">
                  {t('noOfficialNotices', 'No hay comunicados oficiales todavía.')}
                </div>
              ) : (
                officialAnnouncements.map((notice) => (
                  <article
                    key={notice.id}
                    className="p-3.5 rounded-2xl bg-bg-surface border border-brand-terracota/25 shadow-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-text-strong">{notice.title}</span>
                      <span className="text-[10px] text-stone-400 shrink-0">
                        {formatMessageTime(notice.createdAt)}
                      </span>
                    </div>
                    <p className="text-xs text-stone-600 whitespace-pre-wrap leading-relaxed">
                      {notice.body}
                    </p>
                    {notice.linkUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          if (notice.linkUrl!.startsWith('/')) navigate(notice.linkUrl!);
                          else window.open(notice.linkUrl!, '_blank', 'noopener,noreferrer');
                          closeOfficialChannel();
                        }}
                        className="pt-1 flex items-center gap-1 text-[11px] font-medium text-forest-deep hover:underline cursor-pointer"
                      >
                        <span>{t('openLink', 'Ver enlace')}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </article>
                ))
              )
            ) : messages.length === 0 ? (
              <div className="py-12 text-center text-xs text-stone-400">
                {t('noMessagesYet', 'Escribe el primer mensaje para iniciar la conversación.')}
              </div>
            ) : (
              messages.map((msg) => {
                const isOwn = msg.senderId === user?.uid;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        isOwn
                          ? 'bg-forest-deep text-white rounded-br-sm'
                          : 'bg-bg-surface border border-border text-text-strong rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-stone-400 mt-1 px-1">
                      {formatMessageTime(msg.createdAt)}
                    </span>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input de envío (solo en chats 1-a-1) */}
          {!isOfficialOpen && (
            <form
              onSubmit={handleSend}
              className="p-3 bg-bg-surface border-t border-border flex items-center gap-2 shrink-0"
              style={{ paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))' }}
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t('typePlaceholder', 'Escribe un mensaje...')}
                className="flex-1 px-3.5 py-2 rounded-2xl bg-bg-page border border-border text-xs text-text-strong placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-forest-deep/20"
              />
              <button
                type="submit"
                disabled={!draft.trim() || sending}
                aria-label={t('send', 'Enviar')}
                className="w-9 h-9 rounded-2xl bg-forest-deep text-white flex items-center justify-center hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );

  if (typeof document === 'undefined') return windowContent;
  return createPortal(windowContent, document.body);
}
