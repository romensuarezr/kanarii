import React, { useState } from 'react';
import { Bell, MessageSquare, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useNotificationCenter } from '../../hooks/useNotificationCenter';
import { useMessages } from '../../contexts/MessagesContext';
import { UserAvatarMenu } from './UserAvatarMenu';
import { NotificationsDrawer } from '../notifications/NotificationsDrawer';

export interface GlobalQuickIconsProps {
  className?: string;
  variant?: 'header' | 'sidebar' | 'inline';
  showAvatar?: boolean;
  onOpenMessages?: () => void;
}

export function GlobalQuickIcons({
  className = '',
  variant = 'header',
  showAvatar = true,
  onOpenMessages,
}: GlobalQuickIconsProps) {
  const { t } = useTranslation(['notifications', 'common']);
  const navigate = useNavigate();
  const location = useLocation();
  const { unreadCount } = useNotificationCenter();
  const { unreadMessagesCount, openDrawer } = useMessages();

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const handleMessagesClick = () => {
    if (onOpenMessages) {
      onOpenMessages();
    } else {
      openDrawer();
    }
  };

  return (
    <>
      <div className={`flex items-center ${variant === 'sidebar' ? 'justify-around w-full' : 'gap-1.5 sm:gap-2'} ${className}`}>
        {/* 1. Icono de Mensajes 1-a-1 */}
        <button
          type="button"
          onClick={handleMessagesClick}
          title={t('messagesTitle', 'Mensajes privados')}
          aria-label={t('messagesTitle', 'Mensajes privados')}
          className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-bg-surface hover:bg-sand-light border border-border/80 text-stone-600 hover:text-text-strong flex items-center justify-center transition-all shadow-2xs hover:shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-forest-deep/30"
        >
          <MessageSquare className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-4.5 h-4.5 rounded-full bg-forest-deep text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
              {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
            </span>
          )}
        </button>

        {/* 2. Icono de Centro de Notificaciones */}
        <button
          type="button"
          onClick={() => setIsNotificationsOpen(true)}
          title={t('title', 'Notificaciones')}
          aria-label={t('title', 'Notificaciones')}
          className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-bg-surface hover:bg-sand-light border border-border/80 text-stone-600 hover:text-text-strong flex items-center justify-center transition-all shadow-2xs hover:shadow-xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-forest-deep/30"
        >
          <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 px-1.5 py-0.2 min-w-4.5 h-4.5 rounded-full bg-brand-terracota text-white text-[10px] font-bold flex items-center justify-center shadow-xs animate-pulse">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* 3. En Sidebar: Icono del muñequito (Mi Pasaporte / Ficha). En Header: Menú de Avatar */}
        {variant === 'sidebar' ? (
          <button
            type="button"
            onClick={() => navigate('/ficha')}
            title={t('common:nav.myPassport', { defaultValue: 'Mi Pasaporte' })}
            aria-label={t('common:nav.myPassport', { defaultValue: 'Mi Pasaporte' })}
            className={`relative w-9 h-9 sm:w-10 sm:h-10 rounded-2xl border transition-all shadow-2xs hover:shadow-xs cursor-pointer flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-forest-deep/30 ${
              location.pathname === '/ficha'
                ? 'bg-forest-deep text-white border-forest-deep'
                : 'bg-bg-surface hover:bg-sand-light border-border/80 text-stone-600 hover:text-text-strong'
            }`}
          >
            <User className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
          </button>
        ) : (
          showAvatar && (
            <div className="shrink-0">
              <UserAvatarMenu placement="top-right" />
            </div>
          )
        )}
      </div>

      {/* Drawer Deslizante del Centro de Notificaciones */}
      <NotificationsDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
    </>
  );
}
