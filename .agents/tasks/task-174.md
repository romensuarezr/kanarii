# Task T-174 — Hub de 3 Iconos (Perfil, Notificaciones, Mensajes) + Centro de Notificaciones Operativo y Emisor Admin

## Metadatos
- **ID**: T-174
- **Título**: Hub de 3 Iconos (Perfil, Notificaciones, Mensajes) + Centro de Notificaciones Operativo y Emisor Admin
- **Sprint**: Sprint 35
- **Tipo**: Frontend / UX / Notificaciones / Administración
- **Estado**: ✅ Completada
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Diseño y arquitectura aprobados por**: Humano / Operador (`A, aprobado`)
- **Decisiones e interfaces selladas**:
  1. Componente Unificado `GlobalQuickIcons.tsx`:
     - 3 iconos persistentes con estilo ReTribalize:
       - **Perfil**: abre menú de usuario (`UserAvatarMenu`) o navega a `/perfil`.
       - **Notificaciones**: campana con badge dinámico de no leídas (`unreadCount`). Al hacer clic abre `NotificationsDrawer`.
       - **Mensajes**: bocadillo con badge dinámico de chats no leídos (`unreadMessagesCount`). Al hacer clic dispara la apertura del drawer de mensajería (T-175).
     - Se integra tanto en la barra lateral superior de escritorio (`Sidebar.tsx`), en la cabecera móvil (`TopBar.tsx`) y en la barra inferior móvil (`BottomNav.tsx`).
  2. Centro de Notificaciones (`NotificationsDrawer.tsx` + `useNotificationCenter.ts`):
     - Drawer deslizante lateral (desktop y móvil) usando `motion` y tokens de Tailwind v4 (`@theme`).
     - Combina en un feed cronológico unificado:
       - Avisos de plataforma globales (`/system_announcements`, destacados arriba).
       - Notificaciones directas del usuario (`/users/{uid}/notifications` y `community_members/.../notificaciones`).
     - Acciones: "Marcar todas como leídas", filtro por tipo (todas, menciones/conexiones, gobernanza, plataforma), navegación contextual mediante deep-links al hacer clic en un ítem.
     - Marcado de lectura perezoso con `markAnnouncementRead(id)` y `markNotificationAsRead(id)`.
  3. Emisor de Avisos Globales en `AdminPanel.tsx`:
     - Nueva sección o modal para administradores globales: formulario para redactar anuncio (título, cuerpo, tipo, expiración opcional y canal: `notifications` | `messages` | `both`).
     - Al guardar, escribe en `/system_announcements` en una sola operación O(1) accesible a toda la comunidad.
  4. i18n:
     - Todo texto visible localizado bajo `src/locales/{es,en}/notifications.json` y `admin.json`.
     - Preservar `i18n-baseline = 0`.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `src/components/layout/GlobalQuickIcons.tsx`
- `src/components/layout/TopBar.tsx`
- `src/components/Sidebar.tsx`
- `src/components/BottomNav.tsx`
- `src/components/notifications/NotificationsDrawer.tsx`
- `src/hooks/useNotificationCenter.ts`
- `src/pages/AdminPanel.tsx`
- `src/components/AdminPanel/tabs/DashboardTab.tsx`
- `src/locales/es/notifications.json`
- `src/locales/en/notifications.json`
- `src/locales/es/admin.json`
- `src/locales/en/admin.json`

## Criterios de Aceptación
- [x] Los 3 iconos (Perfil, Notificaciones, Mensajes) son visibles y funcionales en desktop y móvil.
- [x] El contador de notificaciones no leídas refleja fielmente los avisos globales y personales no leídos.
- [x] Al abrir `NotificationsDrawer`, el usuario puede leer, filtrar, hacer clic para ir al recurso y marcar como leídas.
- [x] Desde `AdminPanel`, un administrador global puede redactar y emitir un anuncio global que aparece inmediatamente en la campana de todos los usuarios.
- [x] `npm run test:i18n` pasa con 0 violaciones.
- [x] `npm run lint` y `npm run build` sin errores.
