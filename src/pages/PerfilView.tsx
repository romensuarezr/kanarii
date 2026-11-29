import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useFicha } from '../hooks/useFicha';
import { useComunidad } from '../contexts/ComunidadContext';
import { User, Loader2, Sparkles, Edit2, FileText, Settings, Users, Globe, ArrowRight, ExternalLink, Eye } from 'lucide-react';
import PasaporteVisual from '../components/perfil/PasaporteVisual';
import { getMergedDatosPersona } from '../components/perfil/FichaReadOnly';
import { getTriadaFromFicha, saveFicha } from '../lib/appService';
import { MembershipType } from '../lib/services/_types';
import { calcularKin } from '../lib/kinMaya';
import { useTranslation } from 'react-i18next';
import { ProfileHeaderCard } from '../components/perfil/cards/ProfileHeaderCard';
import { ProfileBioCard } from '../components/perfil/cards/ProfileBioCard';
import { ProfileTriadCard } from '../components/perfil/cards/ProfileTriadCard';
import { ProfileSocialCard } from '../components/perfil/cards/ProfileSocialCard';
import { ProfileGalacticCard } from '../components/perfil/cards/ProfileGalacticCard';

export function PerfilView() {
  const { t } = useTranslation('passport');
  const { appUser } = useAuth();
  const { ficha, loading: loadingFicha, reload } = useFicha();
  const { comunidades } = useComunidad();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'pasaporte' | 'ficha' | 'comunidades'>('ficha');
  const [viewMode, setViewMode] = useState<'self' | 'public'>('self');

  if (loadingFicha || !appUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-text-muted">
        <Loader2 className="w-8 h-8 animate-spin mb-4" />
        <p className="text-sm font-medium">{t('profile.loading')}</p>
      </div>
    );
  }

  const triada = getTriadaFromFicha(ficha);
  const datos = getMergedDatosPersona(ficha);
  const kinMaya = datos?.fechaNacimiento
    ? calcularKin(datos.fechaNacimiento)
    : undefined;

  const mappedUser = {
    name: appUser.displayName || t('profile.defaultName'),
    avatarUrl: appUser.photoURL || undefined,
    roles: [datos?.headline].filter(Boolean) as string[],
    offerings: triada.ofrendas || [],
    knowledges: triada.saberes || [],
    needs: triada.necesidades || [],
    kinMaya,
    arquetipo: ficha?.perfilVisual?.arquetipo,
    descripcionArquetipo: ficha?.perfilVisual?.descripcion_arquetipo,
    communityIds: appUser.communityIds || [],
    instagram: datos.instagram,
    linkedin: datos.linkedin,
    website: datos.website,
    phone: datos.phone,
    email: datos.email,
    telegram: datos.telegram,
  };

  const userComunidades = (appUser.communityIds || [])
    .map(id => comunidades.find(c => c.slug === id || c.id === id))
    .filter(Boolean);

  const avatarUrl = appUser.photoURL;

  // Handlers para guardar por tarjeta modular
  const handleSaveHeader = async (headerData: {
    name: string;
    headline: string;
    location: string;
    membershipType: MembershipType;
  }) => {
    const updatedOnboarding: any = {
      ...(ficha?.datosOnboarding || {}),
      nombre: headerData.name,
      headline: headerData.headline,
      lugar: headerData.location,
      membershipType: headerData.membershipType,
      rol: headerData.membershipType,
    };
    await saveFicha(appUser.uid, updatedOnboarding, ficha?.id || appUser.uid, true);
    reload();
  };

  const handleSaveBio = async (bioText: string) => {
    const updatedOnboarding: any = {
      ...(ficha?.datosOnboarding || {}),
      tension: bioText, // En el modelo legacy se mapea tensión/bio
      bio: bioText,
    };
    await saveFicha(appUser.uid, updatedOnboarding, ficha?.id || appUser.uid, true);
    reload();
  };

  const handleSaveTriad = async (triadData: {
    offers: string[];
    knowledges: string[];
    needs: string[];
  }) => {
    const triadaObj = {
      ofrendas: triadData.offers,
      saberes: triadData.knowledges,
      necesidades: triadData.needs,
    };
    const updatedOnboarding: any = {
      ...(ficha?.datosOnboarding || {}),
      saberes: triadData.knowledges.join(', '),
    };
    await saveFicha(appUser.uid, updatedOnboarding, ficha?.id || appUser.uid, true, triadaObj);
    reload();
  };

  const handleSaveSocial = async (socialData: {
    instagram?: string;
    linkedin?: string;
    website?: string;
    phone?: string;
    telegram?: string;
    email?: string;
  }) => {
    const updatedOnboarding: any = {
      ...(ficha?.datosOnboarding || {}),
      ...socialData,
    };
    await saveFicha(appUser.uid, updatedOnboarding, ficha?.id || appUser.uid, true);
    reload();
  };

  return (
    <div className="w-full max-w-4xl min-w-0 mx-auto p-4 md:p-6 space-y-6 pb-24 md:pb-10 overflow-x-hidden">
      {/* Header Compacto del Perfil */}
      <header className="bg-bg-surface rounded-3xl p-5 sm:p-6 md:p-8 border border-border shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6">
        <div className="flex items-center gap-4 min-w-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={appUser.displayName || ''}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-border shadow-xs shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-sand-medium/40 flex items-center justify-center text-forest-mid border-2 border-border shrink-0">
              <User className="w-8 h-8" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-serif font-bold text-text-strong break-words">
              {appUser.displayName || t('profile.defaultName')}
            </h1>
            {datos?.headline && (
              <p className="text-sm font-medium text-forest-mid mt-0.5 truncate">
                {datos.headline}
              </p>
            )}
            <p className="text-text-muted text-xs sm:text-sm mt-0.5 truncate">{appUser.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Toggle en vivo "Tu vista / Vista pública" */}
          <button
            type="button"
            onClick={() => setViewMode(prev => prev === 'self' ? 'public' : 'self')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
              viewMode === 'public'
                ? 'bg-forest-deep text-white border-forest-deep shadow-2xs'
                : 'bg-sand-light text-forest-deep border-border hover:bg-sand-medium'
            }`}
            title={viewMode === 'self' ? t('viewMode.publicHint') : t('viewMode.selfHint')}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{viewMode === 'self' ? t('viewMode.self') : t('viewMode.public')}</span>
          </button>

          <Link
            to="/ficha?edit=1"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sand-light hover:bg-sand-medium text-text-strong rounded-xl text-xs font-bold transition-all border border-border"
          >
            <Edit2 className="w-3.5 h-3.5 text-forest-mid" />
            <span>{t('profile.editFicha')}</span>
          </Link>

          <Link
            to="/ajustes"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-sand-light hover:bg-sand-medium text-text-strong border border-border rounded-xl text-xs font-semibold transition-all"
            title={t('profile.settingsTitle')}
          >
            <Settings className="w-3.5 h-3.5 text-forest-mid" />
            <span>{t('profile.settings')}</span>
          </Link>
        </div>
      </header>

      {/* Banner de Ayuda de Modo Vista */}
      <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-sand-light/60 border border-border/60 text-xs text-text-muted">
        <span>{viewMode === 'self' ? t('viewMode.selfHint') : t('viewMode.publicHint')}</span>
        <button
          type="button"
          onClick={() => setViewMode(prev => prev === 'self' ? 'public' : 'self')}
          className="font-bold text-forest-deep hover:underline cursor-pointer ml-2 shrink-0"
        >
          {viewMode === 'self' ? t('viewMode.public') : t('viewMode.self')}
        </button>
      </div>

      {/* Navegación por Tabs (Segmented Controls sin scroll lateral) */}
      <div className="flex flex-wrap border-b border-border gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('ficha')}
          className={`flex items-center gap-1.5 px-3 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'ficha'
              ? 'border-forest-deep text-forest-deep'
              : 'border-transparent text-text-muted hover:text-text-strong'
          }`}
        >
          <FileText className="w-4 h-4 shrink-0" />
          <span>{t('profile.communityFicha')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pasaporte')}
          className={`flex items-center gap-1.5 px-3 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'pasaporte'
              ? 'border-forest-deep text-forest-deep'
              : 'border-transparent text-text-muted hover:text-text-strong'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{t('profile.cosmicPassport')}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('comunidades')}
          className={`flex items-center gap-1.5 px-3 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'comunidades'
              ? 'border-forest-deep text-forest-deep'
              : 'border-transparent text-text-muted hover:text-text-strong'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>{t('profile.myCommunities', { count: userComunidades.length })}</span>
        </button>
      </div>

      {/* Tab 1: Ficha Comunitaria Modular por Tarjetas */}
      {activeTab === 'ficha' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <ProfileHeaderCard
            isSelf={viewMode === 'self'}
            name={mappedUser.name}
            headline={datos?.headline}
            photoUrl={avatarUrl || undefined}
            location={datos?.lugar}
            membershipType={datos?.membershipType || datos?.rol}
            onSave={handleSaveHeader}
          />

          <ProfileBioCard
            isSelf={viewMode === 'self'}
            bio={(datos as any)?.bio || datos?.tension}
            onSave={handleSaveBio}
          />

          <ProfileTriadCard
            isSelf={viewMode === 'self'}
            offers={mappedUser.offerings}
            knowledges={mappedUser.knowledges}
            needs={mappedUser.needs}
            onSave={handleSaveTriad}
          />

          <ProfileSocialCard
            isSelf={viewMode === 'self'}
            name={mappedUser.name}
            instagram={datos?.instagram}
            linkedin={datos?.linkedin}
            website={datos?.website}
            phone={datos?.phone}
            telegram={datos?.telegram}
            email={datos?.email}
            onSave={handleSaveSocial}
          />

          <ProfileGalacticCard
            isSelf={viewMode === 'self'}
            hasBirthData={!!datos?.fechaNacimiento}
            kinMaya={mappedUser.kinMaya}
            arquetipo={mappedUser.arquetipo}
            descripcionArquetipo={mappedUser.descripcionArquetipo}
            onNavigateToBirthForm={() => navigate('/ficha?edit=1')}
          />
        </div>
      )}

      {/* Tab 2: Pasaporte Cósmico */}
      {activeTab === 'pasaporte' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <span className="text-xs text-text-muted">
              {t('profile.passportTabDesc')}
            </span>
            {appUser.uid && (
              <Link
                to={`/p/${appUser.uid}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-deep hover:text-forest-mid hover:underline"
              >
                <Globe className="w-3.5 h-3.5" />
                {t('profile.viewPublicUniversal')}
                <ExternalLink className="w-3 h-3" />
              </Link>
            )}
          </div>

          <PasaporteVisual
            user={mappedUser as any}
            privacidad={ficha?.privacidad}
            connectionStatus={viewMode === 'self' ? 'self' : 'connected'}
          />
        </div>
      )}

      {/* Tab 3: Mis Comunidades */}
      {activeTab === 'comunidades' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          {userComunidades.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {userComunidades.map(com => (
                <div
                  key={com?.id || com?.slug}
                  className="bg-bg-surface p-5 rounded-2xl border border-border shadow-2xs hover:border-forest-mid/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1">
                    <h3 className="font-serif font-bold text-text-strong text-base">{com?.nombre}</h3>
                    <p className="text-xs text-text-muted line-clamp-2">{com?.descripcion || t('profile.fallbackCommunityDesc')}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-border/40">
                    <span className="text-[11px] font-medium text-text-muted">
                      {typeof com?.ubicacion === 'string'
                        ? com.ubicacion
                        : (com?.ubicacion?.municipio || com?.ubicacion?.region || t('profile.fallbackLocation'))}
                    </span>
                    <Link
                      to={`/c/${com?.slug || com?.id}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-forest-deep hover:text-forest-mid"
                    >
                      {t('profile.enterCommunity')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-bg-surface p-8 rounded-3xl border border-border text-center space-y-4">
              <Users className="w-10 h-10 text-text-muted mx-auto" />
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-base text-text-strong">{t('profile.noCommunitiesTitle')}</h3>
                <p className="text-xs text-text-muted max-w-sm mx-auto">
                  {t('profile.noCommunitiesDesc')}
                </p>
              </div>
              <Link
                to="/comunidades"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-forest-deep hover:bg-forest-mid text-white rounded-xl text-xs font-bold transition-all shadow-xs"
              >
                {t('profile.exploreCommunities')}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default PerfilView;
