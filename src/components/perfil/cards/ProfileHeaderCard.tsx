import React, { useState } from 'react';
import { User, Edit2, Check, X, MapPin, Shield } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { normalizeMembershipType } from '../../../lib/services/members';
import { MembershipType } from '../../../lib/services/_types';

interface ProfileHeaderCardProps {
  isSelf: boolean;
  name: string;
  headline?: string;
  photoUrl?: string;
  location?: string;
  membershipType?: MembershipType | string;
  onSave?: (data: { name: string; headline: string; location: string; membershipType: MembershipType }) => Promise<void>;
}

export function ProfileHeaderCard({
  isSelf,
  name,
  headline = '',
  photoUrl,
  location = '',
  membershipType = 'resident',
  onSave,
}: ProfileHeaderCardProps) {
  const { t } = useTranslation('passport');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(name);
  const [editHeadline, setEditHeadline] = useState(headline);
  const [editLocation, setEditLocation] = useState(location);
  const [editMembership, setEditMembership] = useState<MembershipType>(normalizeMembershipType(membershipType));
  const [saving, setSaving] = useState(false);

  const normalized = normalizeMembershipType(membershipType);

  const handleStartEdit = () => {
    setEditName(name);
    setEditHeadline(headline);
    setEditLocation(location);
    setEditMembership(normalized);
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
        name: editName.trim(),
        headline: editHeadline.trim().slice(0, 45),
        location: editLocation.trim(),
        membershipType: editMembership,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-bg-surface rounded-3xl p-5 sm:p-6 border border-border shadow-2xs transition-all">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt={name}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-border shadow-xs shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-sand-medium/40 flex items-center justify-center text-forest-mid border-2 border-border shrink-0">
              <User className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
          )}

          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-text-strong break-words">
              {name || t('profileCards.emptyField')}
            </h2>
            {headline ? (
              <p className="text-sm font-medium text-forest-mid mt-0.5 break-words">
                {headline}
              </p>
            ) : isSelf && (
              <p className="text-xs text-text-muted italic mt-0.5">
                {t('profileCards.headlinePlaceholder')}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 mt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sand-medium text-text-strong border border-border">
                <Shield className="w-3 h-3 text-forest-mid" />
                {t(`membershipTypes.${normalized}`, { defaultValue: normalized })}
              </span>

              {location ? (
                <span className="inline-flex items-center gap-1 text-xs text-text-muted">
                  <MapPin className="w-3 h-3 text-brand-terracota" />
                  {location}
                </span>
              ) : isSelf && (
                <span className="text-xs text-text-muted italic">
                  {t('profileCards.locationPlaceholder')}
                </span>
              )}
            </div>
          </div>
        </div>

        {isSelf && !isEditing && (
          <button
            type="button"
            onClick={handleStartEdit}
            className="p-2 rounded-xl text-forest-mid hover:bg-sand-light hover:text-forest-deep transition-colors cursor-pointer shrink-0 border border-border/60"
            title={t('profileCards.edit')}
            aria-label={t('profileCards.edit')}
          >
            <Edit2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {isEditing && (
        <form onSubmit={handleSave} className="mt-5 pt-4 border-t border-border/80 space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('profileCards.name')}
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('profileCards.headline')} ({45 - editHeadline.length})
              </label>
              <input
                type="text"
                value={editHeadline}
                maxLength={45}
                onChange={(e) => setEditHeadline(e.target.value)}
                placeholder={t('profileCards.headlinePlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('profileCards.location')}
              </label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder={t('profileCards.locationPlaceholder')}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-text-strong mb-1">
                {t('profileCards.membership')}
              </label>
              <select
                value={editMembership}
                onChange={(e) => setEditMembership(e.target.value as MembershipType)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-border bg-bg-page text-text-strong focus:outline-none focus:ring-2 focus:ring-forest-mid/30"
              >
                <option value="custodian">{t('membershipTypes.custodian', { defaultValue: 'Custodio/a' })}</option>
                <option value="resident">{t('membershipTypes.resident', { defaultValue: 'Residente' })}</option>
                <option value="volunteer">{t('membershipTypes.volunteer', { defaultValue: 'Voluntario/a' })}</option>
                <option value="collaborator">{t('membershipTypes.collaborator', { defaultValue: 'Colaborador/a' })}</option>
              </select>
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
