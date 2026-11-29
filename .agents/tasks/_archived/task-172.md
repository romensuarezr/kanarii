# Task T-172 — Fundación Backend y Reglas: Notificaciones globales, Anuncios Admin, Mensajería 1-a-1 y `residencias`

## Metadatos
- **ID**: T-172
- **Título**: Fundación Backend y Reglas: Notificaciones globales, Anuncios Admin, Mensajería 1-a-1 y `residencias`
- **Sprint**: Sprint 35
- **Tipo**: Arquitectura / Backend / Seguridad Firestore
- **Estado**: ✅ Completada
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Diseño y arquitectura aprobados por**: Humano / Operador (`A, aprobado`)
- **Decisiones e interfaces selladas**:
  1. `firestore.rules`:
     - Corregir el bloqueo emisor en `community_members/{membershipId}/notificaciones` permitiendo creación si `request.auth != null && (request.resource.data.senderId == request.auth.uid || isGlobalAdmin())`.
     - Añadir subcolección `/users/{uid}/notifications/{notifId}` (lectura/marcado por `request.auth.uid == uid`, creación por emisor autenticado o admin global).
     - Añadir colección `/system_announcements/{announcementId}` (lectura autenticada, escritura solo `isGlobalAdmin()`).
     - Añadir `/users/{uid}/announcement_states/{announcementId}` (lectura y escritura solo por `request.auth.uid == uid`).
     - Añadir `/conversations/{pairId}` y subcolección `/messages/{messageId}`:
       - `pairId` determinista (orden alfabético `uid1 < uid2`).
       - `participants.size() == 2 && (request.auth.uid in participants || isGlobalAdmin())`.
       - Mensajes inmutables, creados por un participante autenticado o `isGlobalAdmin()`.
     - Añadir bloque de seguridad faltante `match /residencias/{resId}` (lectura autenticada, creación/edición por custodios/admins de comunidad).
  2. Tipos y servicios:
     - `src/lib/services/_types.ts`: definir `SystemAnnouncement`, `DirectConversation`, `ChatMessage`, `UserNotification`.
     - `src/lib/services/systemAnnouncements.ts`: helpers `getAnnouncements`, `publishAnnouncement`, `markAnnouncementRead`.
     - `src/lib/services/messages.ts`: helpers `getOrCreateConversation`, `sendChatMessage`, `listenMessages`, `listenUserConversations`.
     - `src/lib/services/connections.ts`: permitir notificaciones de conexión cuando `communityId === 'network'` apuntando a `/users/{receiverId}/notifications`.
  3. Tests & Gobernanza:
     - `tests/firestore-rules.test.ts`: añadir tests de aserción para `/system_announcements`, `/conversations`, notificaciones cruzadas y `/residencias`.
     - `docs/adrs/ADR-028-mensajeria-privada-1-a-1.md`: registrar formalmente la arquitectura y reversión de la restricción anterior.
     - Actualizar `docs/adrs/ADR-016-sistema-notificaciones.md` y `README.md` de ADRs.
     - Registrar namespaces vacíos `notifications.json` y `messages.json` en `src/i18n/index.ts` y `scripts/check-i18n-keys.ts` con paridad `es` y `en`.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `firestore.rules`
- `tests/firestore-rules.test.ts`
- `src/lib/services/_types.ts`
- `src/lib/services/systemAnnouncements.ts`
- `src/lib/services/messages.ts`
- `src/lib/services/notificaciones.ts`
- `src/lib/services/connections.ts`
- `src/i18n/index.ts`
- `src/types/i18next.d.ts`
- `scripts/check-i18n-keys.ts`
- `src/locales/es/notifications.json`
- `src/locales/en/notifications.json`
- `src/locales/es/messages.json`
- `src/locales/en/messages.json`
- `docs/adrs/ADR-028-mensajeria-privada-1-a-1.md`
- `docs/adrs/ADR-016-sistema-notificaciones.md`
- `docs/adrs/README.md`

## Criterios de Aceptación
- [ ] `firestore.rules` contiene las reglas para `/residencias`, `/system_announcements`, `/conversations`, `/users/{uid}/notifications` y `announcement_states`.
- [ ] `npm run test:rules` (o test suite de firestore-rules) valida que las nuevas reglas pasan y rechazan accesos no autorizados.
- [ ] `src/lib/services/messages.ts` y `systemAnnouncements.ts` creados y exportados limpiamente.
- [ ] `scripts/check-i18n-keys.ts` pasa sin desalineación de claves.
- [ ] `npm run lint` y `npm run build` sin errores.
