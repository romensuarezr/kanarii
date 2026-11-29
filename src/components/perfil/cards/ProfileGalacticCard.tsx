import React from 'react';
import { Sparkles, ArrowRight, Compass, Moon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { KinData } from '../../../lib/kinMaya';

interface ProfileGalacticCardProps {
  isSelf: boolean;
  hasBirthData: boolean;
  kinMaya?: KinData;
  arquetipo?: string;
  descripcionArquetipo?: string;
  onNavigateToBirthForm?: () => void;
}

export function ProfileGalacticCard({
  isSelf,
  hasBirthData,
  kinMaya,
  arquetipo,
  descripcionArquetipo,
  onNavigateToBirthForm,
}: ProfileGalacticCardProps) {
  const { t } = useTranslation('passport');

  return (
    <div className="bg-bg-surface rounded-3xl p-5 sm:p-6 border border-border shadow-2xs transition-all">
      <div className="flex items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-forest-mid" />
          <h3 className="text-base font-serif font-bold text-text-strong">
            {t('profileCards.galacticTitle')}
          </h3>
        </div>
      </div>

      {hasBirthData ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {kinMaya && (
              <div className="p-3.5 rounded-2xl bg-sand-medium/40 border border-sand-dark/20 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-forest-deep">
                  <Moon className="w-3.5 h-3.5" />
                  <span>{t('astral.kin', { defaultValue: 'Kin Maya' })}</span>
                </div>
                <p className="text-xs font-serif font-semibold text-text-strong">
                  {t('kin.format', {
                    kin: kinMaya.kin,
                    tone: kinMaya.nombreTono,
                    seal: kinMaya.sello,
                    color: kinMaya.color,
                    defaultValue: kinMaya.descripcionCorta || `Kin ${kinMaya.kin} · ${kinMaya.nombreTono} ${kinMaya.sello}`,
                  })}
                </p>
              </div>
            )}

            {arquetipo && (
              <div className="p-3.5 rounded-2xl bg-forest-deep/5 border border-forest-deep/15 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-forest-deep">
                  <Compass className="w-3.5 h-3.5" />
                  <span>{t('astral.archetypeTitle', { defaultValue: 'Arquetipo Comunitario' })}</span>
                </div>
                <p className="text-xs font-serif font-semibold text-text-strong">
                  {arquetipo}
                </p>
              </div>
            )}
          </div>

          {descripcionArquetipo && (
            <p className="text-xs text-text-ink/80 italic leading-relaxed">
              "{descripcionArquetipo}"
            </p>
          )}

          <div className="pt-2">
            <Link
              to="/ficha"
              className="inline-flex items-center gap-1 text-xs font-bold text-forest-deep hover:text-forest-mid transition-colors"
            >
              <span>{t('manual.title', { defaultValue: 'Ver Manual de Usuario Humano' })}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-sand-light border border-sand-dark/30 space-y-3">
          <div className="space-y-1">
            <h4 className="text-xs sm:text-sm font-serif font-bold text-text-strong">
              {t('galacticBanner.title', { defaultValue: '¿Quieres descubrir tu Manual Galáctico Completo? 🔮' })}
            </h4>
            <p className="text-xs text-text-muted leading-relaxed">
              {t('galacticBanner.desc', {
                defaultValue:
                  'Tienes tu Perfil Básico activo. Rellena tu fecha y lugar de nacimiento para activar tu Kin Maya, Carta Astral, Diseño Humano y compatibilidades profundas de sinergia.',
              })}
            </p>
          </div>

          {isSelf && (
            <div className="pt-1">
              {onNavigateToBirthForm ? (
                <button
                  type="button"
                  onClick={onNavigateToBirthForm}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-forest-deep text-white hover:bg-forest-mid transition-all shadow-2xs cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('galacticBanner.button', { defaultValue: 'Completar Manual Galáctico' })}</span>
                </button>
              ) : (
                <Link
                  to="/ficha?edit=1"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-forest-deep text-white hover:bg-forest-mid transition-all shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{t('galacticBanner.button', { defaultValue: 'Completar Manual Galáctico' })}</span>
                </Link>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
