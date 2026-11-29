# Plan de Implementación — Task T-174: Hub de 3 Iconos y Centro de Notificaciones

## 1. Contexto y Objetivos
- **Objetivo**: Implementar el hub de 3 iconos (Perfil, Notificaciones, Mensajes) en los layouts principales (`Sidebar`, `TopBar`, `BottomNav`), desplegar el `NotificationsDrawer` completamente operativo con soporte para anuncios globales y notificaciones personales, e integrar el emisor de avisos globales en el panel de administración.
- **Sprint**: Sprint 35 (Carril 1: Núcleo + Social)
- **Dependencias**: T-172 (Modelos de backend, servicios y reglas ya completados y testeados).

## 2. Caja de Archivos Autorizados
- `src/hooks/useNotificationCenter.ts`
- `src/components/layout/GlobalQuickIcons.tsx`
- `src/components/notifications/NotificationsDrawer.tsx`
- `src/components/Sidebar.tsx`
- `src/components/layout/TopBar.tsx`
- `src/components/BottomNav.tsx`
- `src/components/AdminPanel/tabs/DashboardTab.tsx`
- `src/locales/es/notifications.json`
- `src/locales/en/notifications.json`
- `src/locales/es/admin.json`
- `src/locales/en/admin.json`

## 3. Pasos Secuenciales
1. **Hook `useNotificationCenter` (`src/hooks/useNotificationCenter.ts`)**:
   - Suscribirse reactivamente a `/system_announcements` y a las marcas de lectura en `/users/{uid}/announcement_states`.
   - Suscribirse a `/users/{uid}/notifications` y a `/community_members/{cid}_{uid}/notificaciones`.
   - Calcular `unreadCount` consolidado y lista unificada ordenada por fecha.
   - Proveer `markAsRead(id, type)` y `markAllAsRead()`.
2. **Componente `NotificationsDrawer` (`src/components/notifications/NotificationsDrawer.tsx`)**:
   - Drawer deslizante accesible con filtros (Todas, Anuncios, Personales).
   - Marcar leídas en batch y navegación contextual por tipo.
3. **Componente `GlobalQuickIcons` (`src/components/layout/GlobalQuickIcons.tsx`)**:
   - Iconos: Perfil (avatar), Campana (badge de no leídas), Mensajes (badge de chats).
   - Integración fluida en `TopBar.tsx`, `Sidebar.tsx` y `BottomNav.tsx`.
4. **Emisor Admin en `DashboardTab.tsx` / `AdminPanel`**:
   - Formulario modal accesible para emitir anuncios de sistema usando `createSystemAnnouncement`.
5. **Verificación**:
   - `npm run test:i18n` (paridad y cero literales visibles hardcodeados).
   - `npm run test:unit`, `npm run lint` y `npm run build`.
