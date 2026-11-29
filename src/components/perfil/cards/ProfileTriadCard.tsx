import React, { useState } from 'react';
import { Sparkles, Edit2, Check, X, Gift, BookOpen, HandHeart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TagArrayEditor } from '../../ui/TagArrayEditor';

interface ProfileTriadCardProps {
  isSelf: boolean;
  offers: string[];
  knowledges: string[];
  needs: string[];
  onSave?: (data: { offers: string[]; knowledges: string[]; needs: string[] }) => Promise<void>;
}

export function ProfileTriadCard({
  isSelf,
  offers = [],
  knowledges = [],
  needs = [],
  onSave,
}: ProfileTriadCardProps) {
  const { t } = useTranslation('passport');
  const [isEditing, setIsEditing] = useState(false);
  const [editOffers, setEditOffers] = useState<string[]>(offers);
  const [editKnowledges, setEditKnowledges] = useState<string[]>(knowledges);
  const [editNeeds, setEditNeeds] = useState<string[]>(needs);
  const [saving, setSaving] = useState(false);

  const handleStartEdit = () => {
    setEditOffers([...offers]);
    setEditKnowledges([...knowledges]);
    setEditNeeds([...needs]);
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
        offers: editOffers,
        knowledges: editKnowledges,
        needs: editNeeds,
      });
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-bg-surface rounded-3xl p-5 sm:p-6 border border-border shadow-2xs transition-all">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-forest-mid" />
          <h3 className="text-base font-serif font-bold text-text-strong">
            {t('triad.title', { defaultValue: 'Tríada Comunitaria' })}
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* 1. Ofrendas */}
          <div className="p-3.5 rounded-2xl bg-forest-deep/5 border border-forest-deep/15 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-forest-deep">
              <Gift className="w-3.5 h-3.5" />
              <span>{t('triad.offers', { defaultValue: 'Ofrendas' })}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {offers.length > 0 ? (
                offers.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-forest-deep/10 text-forest-deep border border-forest-deep/20"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-text-muted italic">
                  {t('triad.empty', { defaultValue: 'Sin definir todavía.' })}
                </span>
              )}
            </div>
          </div>

          {/* 2. Saberes */}
          <div className="p-3.5 rounded-2xl bg-sand-medium/30 border border-sand-dark/20 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-text-strong">
              <BookOpen className="w-3.5 h-3.5 text-forest-mid" />
              <span>{t('triad.skills', { defaultValue: 'Saberes y Conocimientos' })}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {knowledges.length > 0 ? (
                knowledges.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-sand-medium/60 text-text-strong border border-border"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-text-muted italic">
                  {t('triad.empty', { defaultValue: 'Sin definir todavía.' })}
                </span>
              )}
            </div>
          </div>

          {/* 3. Necesidades */}
          <div className="p-3.5 rounded-2xl bg-brand-terracota/5 border border-brand-terracota/15 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-terracota">
              <HandHeart className="w-3.5 h-3.5" />
              <span>{t('triad.needs', { defaultValue: 'Necesidades' })}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {needs.length > 0 ? (
                needs.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-brand-terracota/10 text-brand-terracota border border-brand-terracota/20"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[11px] text-text-muted italic">
                  {t('triad.empty', { defaultValue: 'Sin definir todavía.' })}
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-4">
          <TagArrayEditor
            label={t('triad.offers', { defaultValue: 'Ofrendas' })}
            value={editOffers}
            onChange={setEditOffers}
            colorScheme="green"
            placeholder={t('triad.offers', { defaultValue: 'Añadir ofrenda...' })}
          />

          <TagArrayEditor
            label={t('triad.skills', { defaultValue: 'Saberes y Conocimientos' })}
            value={editKnowledges}
            onChange={setEditKnowledges}
            colorScheme="blue"
            placeholder={t('triad.skills', { defaultValue: 'Añadir saber...' })}
          />

          <TagArrayEditor
            label={t('triad.needs', { defaultValue: 'Necesidades' })}
            value={editNeeds}
            onChange={setEditNeeds}
            colorScheme="orange"
            placeholder={t('triad.needs', { defaultValue: 'Añadir necesidad...' })}
          />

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
