# Plan Draft — Task T-172
> Playbook: review-gate (modificación de contratos globales, backend Firestore rules y modelos de datos)

## 1. Objetivo
Implementar la fundación técnica de backend, modelos de datos y reglas de seguridad de Firestore para:
1. Colección `/residencias/{resId}` (reglas faltantes).
2. Notificaciones personales (`/users/{uid}/notifications/{notifId}` y corrección del emisor en subcolección comunitaria).
3. Anuncios globales del sistema (`/system_announcements/{id}` + `/users/{uid}/announcement_states/{id}`).
4. Mensajería privada 1-a-1 (`/conversations/{pairId}/messages/{msgId}`).
5. Conexiones en red global (`connections.ts` con notificaciones válidas).
6. ADR-028 formalizando la mensajería 1-a-1 y actualización de ADR-016.
7. Pre-registro de namespaces i18n (`notifications`, `messages`).

## 2. Rama Propuesta
`feat/SPRINT35-T-172-backend-rules-announcements-chat-residencias`

## 3. Archivos a Modificar / Crear (Caja de Archivos)
- `firestore.rules` → Reglas de `/residencias`, `/system_announcements`, `/conversations`, `/users/{uid}/notifications` y `announcement_states`.
- `tests/firestore-rules.test.ts` → Tests de integración para las nuevas reglas.
- `src/lib/services/_types.ts` → Tipos TypeScript: `SystemAnnouncement`, `DirectConversation`, `ChatMessage`, `UserNotification`.
- `src/lib/services/systemAnnouncements.ts` (nuevo) → Servicio de lectura y publicación de anuncios globales.
- `src/lib/services/messages.ts` (nuevo) → Servicio de mensajería 1-a-1 en tiempo real.
- `src/lib/services/notificaciones.ts` → Adaptador para escribir notificaciones personales en `/users/{uid}/notifications`.
- `src/lib/services/connections.ts` → Enviar notificación de conexión cuando `communityId === 'network'`.
- `src/i18n/index.ts` → Registro de namespaces `notifications` y `messages`.
- `src/types/i18next.d.ts` → Tipado ampliado de i18next con los nuevos namespaces.
- `scripts/check-i18n-keys.ts` → Inclusión de `notifications` y `messages` en la auditoría de paridad.
- `src/locales/es/notifications.json` (nuevo) → Diccionario inicial ES.
- `src/locales/en/notifications.json` (nuevo) → Diccionario inicial EN.
- `src/locales/es/messages.json` (nuevo) → Diccionario inicial ES.
- `src/locales/en/messages.json` (nuevo) → Diccionario inicial EN.
- `docs/adrs/ADR-028-mensajeria-privada-1-a-1.md` (nuevo) → ADR formal de mensajería 1-a-1 y reversión de política previa.
- `docs/adrs/ADR-016-sistema-notificaciones.md` → Actualización de arquitectura con `/system_announcements`.
- `docs/adrs/README.md` → Índice actualizado de ADRs.

## 4. Pasos Secuenciales
1. **Reglas Firestore**:
   - Extender `firestore.rules` con las funciones de ayuda y matches para `/residencias`, `/system_announcements`, `/conversations` (con validación de `pairId` determinista y `participants.size() == 2`), y `/users/{uid}/notifications`.
2. **Tests de Reglas**:
   - Añadir tests en `tests/firestore-rules.test.ts` verificando permisos válidos e intentos no autorizados.
3. **Modelos y Servicios**:
   - Definir interfaces en `src/lib/services/_types.ts`.
   - Implementar `src/lib/services/systemAnnouncements.ts` y `src/lib/services/messages.ts`.
   - Conectar notificaciones en `notificaciones.ts` y `connections.ts`.
4. **i18n y ADRs**:
   - Crear archivos de locales JSON vacíos/base con paridad exacta.
   - Registrar en `i18n/index.ts`, `i18next.d.ts` y `check-i18n-keys.ts`.
   - Escribir `ADR-028` y actualizar `ADR-016` y `ADR/README.md`.
5. **Verificación Determinista**:
   - Ejecutar `npm run test:i18n`, `npm run lint`, `npm run test:unit`, `npm run build`.

## 5. Riesgos y Mitigaciones
- *Riesgo*: Romper reglas existentes de Firestore para `community_members` o `users`.
  *Mitigación*: Ejecución de la suite completa de `tests/firestore-rules.test.ts`.
- *Riesgo*: Fallos de paridad i18n o AST scan.
  *Mitigación*: Validación con `scripts/check-i18n-keys.ts` y `scripts/check-i18n-visible-literals.ts`.

## 6. Cláusula de Skills
- `implementar-feature-dry`: Aplica protocolo DRY; reutiliza `firestore` client y estructuras de `appService`.
- `adr-decision-recorder`: Aplica formato canónico para `ADR-028` y actualización de `ADR-016`.
- `firebase-security-rules-auditor`: Aplica principio de mínimo privilegio en `firestore.rules`.
