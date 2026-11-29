import React, { useState } from 'react';
import { X, Megaphone, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../hooks/useToast';
import { publishAnnouncement } from '../../lib/services/systemAnnouncements';

interface SystemAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublished?: () => void;
}

export function SystemAnnouncementModal({ isOpen, onClose, onPublished }: SystemAnnouncementModalProps) {
  const { t } = useTranslation(['admin', 'common']);
  const { user, appUser } = useAuth();
  const toast = useToast();

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [type, setType] = useState<'update' | 'maintenance' | 'feature' | 'info'>('update');
  const [channel, setChannel] = useState<'both' | 'notifications' | 'messages'>('both');
  const [linkUrl, setLinkUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    setSubmitting(true);
    try {
      await publishAnnouncement({
        title: title.trim(),
        body: body.trim(),
        type,
        channel,
        linkUrl: linkUrl.trim() || undefined,
        createdBy: user?.uid || 'admin',
        authorName: appUser?.displayName || user?.displayName || 'Kanarii Equipo',
      });

      toast.success(t('admin:announcements.successToast', 'Aviso global publicado con éxito a toda la red'));
      setTitle('');
      setBody('');
      setLinkUrl('');
      setType('update');
      setChannel('both');
      onPublished?.();
      onClose();
    } catch (err) {
      console.error('Error publicando anuncio global:', err);
      toast.error(t('admin:announcements.errorToast', 'Error al publicar el aviso del sistema'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div className="bg-bg-page border border-border rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 border-b border-border bg-bg-surface flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-brand-terracota/10 text-brand-terracota flex items-center justify-center">
              <Megaphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-lg text-text-strong">
                {t('admin:announcements.modalTitle', 'Emitir Anuncio del Sistema')}
              </h3>
              <p className="text-xs text-stone-500">
                {t('admin:announcements.modalSubtitle', 'Se enviará de forma instantánea a toda la red.')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:text-text-strong hover:bg-sand-light transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          {/* Título */}
          <div>
            <label className="block text-xs font-bold text-text-strong uppercase tracking-wider mb-1.5">
              {t('admin:announcements.fieldTitle', 'Título del aviso')}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('admin:announcements.fieldTitlePlaceholder', 'Ej: Nueva actualización del sistema...')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-bg-surface border border-border text-sm text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-deep/40"
            />
          </div>

          {/* Tipo y Canal */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-text-strong uppercase tracking-wider mb-1.5">
                {t('admin:announcements.fieldType', 'Tipo de aviso')}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-bg-surface border border-border text-xs text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-deep/40 cursor-pointer"
              >
                <option value="update">{t('admin:announcements.types.update', 'Novedad / Actualización')}</option>
                <option value="feature">{t('admin:announcements.types.feature', 'Nueva Funcionalidad')}</option>
                <option value="maintenance">{t('admin:announcements.types.maintenance', 'Mantenimiento')}</option>
                <option value="info">{t('admin:announcements.types.info', 'Información General')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-text-strong uppercase tracking-wider mb-1.5">
                {t('admin:announcements.fieldChannel', 'Canal de difusión')}
              </label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as any)}
                className="w-full px-3 py-2.5 rounded-xl bg-bg-surface border border-border text-xs text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-deep/40 cursor-pointer"
              >
                <option value="both">{t('admin:announcements.channels.both', 'Notificaciones y Mensajes')}</option>
                <option value="notifications">{t('admin:announcements.channels.notifications', 'Solo Notificaciones')}</option>
                <option value="messages">{t('admin:announcements.channels.messages', 'Solo Mensajes')}</option>
              </select>
            </div>
          </div>

          {/* Mensaje */}
          <div>
            <label className="block text-xs font-bold text-text-strong uppercase tracking-wider mb-1.5">
              {t('admin:announcements.fieldBody', 'Mensaje o comunicado')}
            </label>
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={t('admin:announcements.fieldBodyPlaceholder', 'Describe detalladamente la novedad...')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-bg-surface border border-border text-sm text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-deep/40 resize-none"
            />
          </div>

          {/* Enlace Opcional */}
          <div>
            <label className="block text-xs font-bold text-text-strong uppercase tracking-wider mb-1.5">
              {t('admin:announcements.fieldLink', 'Enlace opcional')}
            </label>
            <input
              type="text"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder={t('admin:announcements.fieldLinkPlaceholder', 'Ej: /residencias o https://...')}
              className="w-full px-3.5 py-2 rounded-xl bg-bg-surface border border-border text-xs text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-deep/40"
            />
          </div>

          {/* Footer Botones */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:bg-sand-light transition-colors cursor-pointer"
            >
              {t('common:actions.cancel', 'Cancelar')}
            </button>
            <button
              type="submit"
              disabled={submitting || !title.trim() || !body.trim()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-brand-terracota hover:bg-brand-terracota/90 disabled:opacity-50 text-white flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? t('admin:announcements.publishing', 'Publicando...')
                  : t('admin:announcements.publishBtn', 'Publicar Aviso a la Red')}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
