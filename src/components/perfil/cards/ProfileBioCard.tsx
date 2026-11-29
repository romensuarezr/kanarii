import React, { useState } from 'react';
import { FileText, Edit2, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ProfileBioCardProps {
  isSelf: boolean;
  bio?: string;
  onSave?: (bio: string) => Promise<void>;
}

export function ProfileBioCard({ isSelf, bio = '', onSave }: ProfileBioCardProps) {
  const { t } = useTranslation('passport');
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState(bio);
  const [saving, setSaving] = useState(false);

  const handleStartEdit = () => {
    setEditBio(bio);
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
      await onSave(editBio.trim());
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-bg-surface rounded-3xl p-5 sm:p-6 border border-border shadow-2xs transition-all">
      <div className="flex items-center justify-between gap-4 mb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-forest-mid" />
          <h3 className="text-base font-serif font-bold text-text-strong">
            {t('profileCards.bioTitle')}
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
        bio ? (
          <p className="text-xs sm:text-sm text-text-ink/80 leading-relaxed whitespace-pre-line">
            {bio}
          </p>
        ) : (
          <p className="text-xs text-text-muted italic">
            {isSelf ? t('profileCards.bioPlaceholder') : t('profileCards.noBio')}
          </p>
        )
      ) : (
        <form onSubmit={handleSave} className="space-y-3">
          <textarea
            value={editBio}
            onChange={(e) => setEditBio(e.target.value)}
            rows={4}
            placeholder={t('profileCards.bioPlaceholder')}
            className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30 resize-y"
          />

          <div className="flex items-center justify-end gap-2">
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
