import React, { useState } from 'react';
import { Share2, Edit2, Check, X, Instagram, Linkedin, Globe, Phone, Mail, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ContactActions } from '../ContactActions';

interface ProfileSocialCardProps {
  isSelf: boolean;
  name?: string;
  instagram?: string;
  linkedin?: string;
  website?: string;
  phone?: string;
  telegram?: string;
  email?: string;
  onSave?: (data: {
    instagram?: string;
    linkedin?: string;
    website?: string;
    phone?: string;
    telegram?: string;
    email?: string;
  }) => Promise<void>;
}

export function ProfileSocialCard({
  isSelf,
  name = '',
  instagram = '',
  linkedin = '',
  website = '',
  phone = '',
  telegram = '',
  email = '',
  onSave,
}: ProfileSocialCardProps) {
  const { t } = useTranslation('passport');
  const [isEditing, setIsEditing] = useState(false);
  const [editInstagram, setEditInstagram] = useState(instagram);
  const [editLinkedin, setEditLinkedin] = useState(linkedin);
  const [editWebsite, setEditWebsite] = useState(website);
  const [editPhone, setEditPhone] = useState(phone);
  const [editTelegram, setEditTelegram] = useState(telegram);
  const [editEmail, setEditEmail] = useState(email);
  const [saving, setSaving] = useState(false);

  const handleStartEdit = () => {
    setEditInstagram(instagram);
    setEditLinkedin(linkedin);
    setEditWebsite(website);
    setEditPhone(phone);
    setEditTelegram(telegram);
    setEditEmail(email);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSave) return;
    setSaving(true);
    try {
      await onSave({
        instagram: editInstagram.trim(),
        linkedin: editLinkedin.trim(),
        website: editWebsite.trim(),
        phone: editPhone.trim(),
        telegram: editTelegram.trim(),
        email: editEmail.trim(),
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const hasAnyContact = instagram || linkedin || website || phone || telegram || email;

  return (
    <div className="bg-bg-surface rounded-3xl p-5 sm:p-6 border border-border shadow-2xs transition-all">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-forest-mid" />
          <h3 className="text-base font-serif font-bold text-text-strong">
            {t('profileCards.socialTitle')}
          </h3>
        </div>

        {isSelf && !isEditing && (
          <button
            type="button"
            onClick={handleStartEdit}
            className="p-1.5 rounded-xl text-forest-mid hover:bg-sand-light hover:text-forest-deep transition-colors cursor-pointer border border-border/60"
            title={t('profileCards.edit')}
            aria-label={t('profileCards.edit')}
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {!isEditing ? (
        hasAnyContact ? (
          <div className="flex flex-wrap items-center gap-2">
            {phone && (
              <ContactActions
                phone={phone}
                size="md"
                message={`Hola ${name}, te contacto desde Kanarii.`}
              />
            )}

            {email && (
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-medium text-text-strong hover:bg-sand-dark transition-colors border border-border"
              >
                <Mail className="w-3.5 h-3.5 text-forest-mid" />
                <span>{email}</span>
              </a>
            )}

            {telegram && (
              <a
                href={`https://t.me/${telegram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-medium text-text-strong hover:bg-sand-dark transition-colors border border-border"
              >
                <Send className="w-3.5 h-3.5 text-sky-600" />
                <span>{t('form.social.telegram')}</span>
              </a>
            )}

            {instagram && (
              <a
                href={instagram.startsWith('http') ? instagram : `https://instagram.com/${instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-medium text-text-strong hover:bg-sand-dark transition-colors border border-border"
              >
                <Instagram className="w-3.5 h-3.5 text-pink-600" />
                <span>{t('form.social.instagram')}</span>
              </a>
            )}

            {linkedin && (
              <a
                href={linkedin.startsWith('http') ? linkedin : `https://linkedin.com/in/${linkedin}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-medium text-text-strong hover:bg-sand-dark transition-colors border border-border"
              >
                <Linkedin className="w-3.5 h-3.5 text-blue-700" />
                <span>{t('form.social.linkedin')}</span>
              </a>
            )}

            {website && (
              <a
                href={website.startsWith('http') ? website : `https://${website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-medium text-text-strong hover:bg-sand-dark transition-colors border border-border"
              >
                <Globe className="w-3.5 h-3.5 text-forest-mid" />
                <span>{t('form.social.website')}</span>
              </a>
            )}
          </div>
        ) : (
          <p className="text-xs text-text-muted italic">
            {isSelf ? t('profileCards.noBio') : t('triad.empty')}
          </p>
        )
      ) : (
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.phone')}
              </label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                placeholder={t('form.social.phonePlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.email')}
              </label>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                placeholder={t('form.social.emailPlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.telegram')}
              </label>
              <input
                type="text"
                value={editTelegram}
                onChange={(e) => setEditTelegram(e.target.value)}
                placeholder={t('form.social.telegramPlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.instagram')}
              </label>
              <input
                type="text"
                value={editInstagram}
                onChange={(e) => setEditInstagram(e.target.value)}
                placeholder={t('form.social.instagramPlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.linkedin')}
              </label>
              <input
                type="text"
                value={editLinkedin}
                onChange={(e) => setEditLinkedin(e.target.value)}
                placeholder={t('form.social.linkedinPlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('form.social.website')}
              </label>
              <input
                type="url"
                value={editWebsite}
                onChange={(e) => setEditWebsite(e.target.value)}
                placeholder={t('form.social.websitePlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-text-muted hover:bg-sand-light transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5 inline mr-1" />
              {t('profileCards.cancel')}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-forest-deep text-white hover:bg-forest-mid transition-colors shadow-2xs flex items-center gap-1 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              {saving ? t('profileCards.saving') : t('profileCards.save')}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
