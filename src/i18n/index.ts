import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import esCommon from '../locales/es/common.json';
import enCommon from '../locales/en/common.json';
import esWelcome from '../locales/es/welcome.json';
import enWelcome from '../locales/en/welcome.json';
import esAuth from '../locales/es/auth.json';
import enAuth from '../locales/en/auth.json';
import esCommunities from '../locales/es/communities.json';
import enCommunities from '../locales/en/communities.json';
import esPassport from '../locales/es/passport.json';
import enPassport from '../locales/en/passport.json';
import esAstrology from '../locales/es/astrology.json';
import enAstrology from '../locales/en/astrology.json';
import esDashboard from '../locales/es/dashboard.json';
import enDashboard from '../locales/en/dashboard.json';
import esEvents from '../locales/es/events.json';
import enEvents from '../locales/en/events.json';
import esGovernance from '../locales/es/governance.json';
import enGovernance from '../locales/en/governance.json';
import esProjects from '../locales/es/projects.json';
import enProjects from '../locales/en/projects.json';
import esMarketplace from '../locales/es/marketplace.json';
import enMarketplace from '../locales/en/marketplace.json';
import esAdmin from '../locales/es/admin.json';
import enAdmin from '../locales/en/admin.json';
import esSettings from '../locales/es/settings.json';
import enSettings from '../locales/en/settings.json';
import esNotifications from '../locales/es/notifications.json';
import enNotifications from '../locales/en/notifications.json';
import esMessages from '../locales/es/messages.json';
import enMessages from '../locales/en/messages.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      es: {
        common: esCommon,
        welcome: esWelcome,
        auth: esAuth,
        communities: esCommunities,
        passport: esPassport,
        astrology: esAstrology,
        dashboard: esDashboard,
        events: esEvents,
        governance: esGovernance,
        projects: esProjects,
        marketplace: esMarketplace,
        admin: esAdmin,
        settings: esSettings,
        notifications: esNotifications,
        messages: esMessages,
      },
      en: {
        common: enCommon,
        welcome: enWelcome,
        auth: enAuth,
        communities: enCommunities,
        passport: enPassport,
        astrology: enAstrology,
        dashboard: enDashboard,
        events: enEvents,
        governance: enGovernance,
        projects: enProjects,
        marketplace: enMarketplace,
        admin: enAdmin,
        settings: enSettings,
        notifications: enNotifications,
        messages: enMessages,
      },
    },
    supportedLngs: ['es', 'en'],
    fallbackLng: 'es',
    debug: import.meta.env.DEV,
    ns: ['common', 'welcome', 'auth', 'communities', 'passport', 'astrology', 'dashboard', 'events', 'governance', 'projects', 'marketplace', 'admin', 'settings', 'notifications', 'messages'],
    defaultNS: 'common',
    detection: {
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: 'kanarii.language',
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
    returnEmptyString: false,
    parseMissingKeyHandler: (key: string, defaultValue?: string) => {
      if (defaultValue) return defaultValue;
      // Extraer la subclave limpia si viene con namespace (ej: "tabs.presentation" -> "Presentation")
      const parts = key.split('.');
      const rawKey = parts[parts.length - 1];
      // Si la clave tiene formato en camello/snake/kebab, humanizar
      return rawKey
        .replace(/[-_]/g, ' ')
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/^./, (str) => str.toUpperCase());
    },
  });

const syncHtmlLang = (lng: string) => {
  if (typeof document !== 'undefined') {
    const langCode = lng ? lng.split('-')[0] : 'es';
    document.documentElement.lang = langCode;
  }
};

syncHtmlLang(i18n.language || i18n.options.fallbackLng as string || 'es');

i18n.on('languageChanged', (lng) => {
  syncHtmlLang(lng);
});

export default i18n;
