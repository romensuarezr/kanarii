# Task T-175 — Mensajería Privada 1-a-1 MVP + Canal Oficial Admin/Equipo y CTAs en Tarjetas/Pasaportes

## Metadatos
- **ID**: T-175
- **Título**: Mensajería Privada 1-a-1 MVP + Canal Oficial Admin/Equipo y CTAs en Tarjetas/Pasaportes
- **Sprint**: Sprint 35
- **Tipo**: Frontend / Chat / Mensajería / Tiempo Real
- **Estado**: ⬜ Pendiente
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Diseño y arquitectura aprobados por**: Humano / Operador (`A, aprobado`)
- **Decisiones e interfaces selladas**:
  1. Arquitectura y Contexto de Mensajería:
     - `src/contexts/MessagesContext.tsx` y `src/hooks/useConversations.ts`:
       - Suscripción en tiempo real a conversaciones del usuario (`where('participants', 'array-contains', authUser.uid)`).
       - Cálculo reactivo de `unreadMessagesCount`.
       - Gestión de estado: conversación activa seleccionada, drawer abierto/cerrado, ventana acoplada.
  2. Componentes de UI (Estilo ReTribalize con Tailwind v4 tokens `@theme` + `lucide-react` + `motion`, 0 KB de librerías externas de chat):
     - `src/components/messages/MessagesDrawer.tsx`: panel lateral deslizable con lista de conversaciones, búsqueda de contactos, último mensaje, timestamp y badge no leído.
     - Elemento fijo superior: **Canal Oficial ("Kanarii Oficial · Equipo y Novedades")** consumiendo anuncios de `/system_announcements`.
     - `src/components/messages/ChatThreadWindow.tsx`: ventana de conversación (acoplada abajo a la derecha en desktop; modal fullscreen responsivo en móvil):
       - Cabecera con avatar, nombre, rol y botón de cierre/minimizado.
       - Lista de mensajes con scroll automático al último mensaje y burbujas diferenciadas emisor/receptor.
       - Input de envío con tecla Enter y botón de enviar.
  3. CTAs de Contacto Directo:
     - En `src/components/perfil/PasaporteVisual.tsx`, sustituir el texto/comentario de la línea 417 ("Sin mensajería privada directa") por un botón primario `"Enviar mensaje"` que llama a `openConversation(userId)`.
     - Añadir botón de mensaje rápido en `src/components/perfil/PasaporteModal.tsx`, `src/components/sinergias/SynergyCard.tsx` y `src/components/members/MemberCard.tsx`.
     - En `src/components/AdminPanel/tabs/ComunidadSubTab.tsx`, permitir a gestores globales iniciar un chat directo con cualquier miembro.
  4. i18n y Robustez:
     - Todos los literales extraídos en `src/locales/{es,en}/messages.json` y `passport.json`.
     - Validación con `npm run test:i18n` garantizando baseline 0.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `src/contexts/MessagesContext.tsx`
- `src/hooks/useConversations.ts`
- `src/components/messages/MessagesDrawer.tsx`
- `src/components/messages/ChatThreadWindow.tsx`
- `src/components/perfil/PasaporteVisual.tsx`
- `src/components/perfil/PasaporteModal.tsx`
- `src/components/sinergias/SynergyCard.tsx`
- `src/components/members/MemberCard.tsx`
- `src/components/AdminPanel/tabs/ComunidadSubTab.tsx`
- `src/App.tsx`
- `src/locales/es/messages.json`
- `src/locales/en/messages.json`
- `src/locales/es/passport.json`
- `src/locales/en/passport.json`

## Criterios de Aceptación
- [ ] Hacer clic en el icono de Mensajes abre el `MessagesDrawer` mostrando las conversaciones activas.
- [ ] El canal fijado "Kanarii Oficial" muestra los comunicados del equipo a todos los usuarios.
- [ ] Hacer clic en "Enviar mensaje" desde cualquier Pasaporte, Tarjeta de Sinergia o Ficha abre la conversación correspondiente.
- [ ] El envío y recepción de mensajes 1-a-1 funciona en tiempo real y actualiza los badges de no leído.
- [ ] Los administradores pueden enviar un mensaje directo a cualquier usuario desde el panel de administración.
- [ ] `npm run test:i18n` pasa con 0 violaciones.
- [ ] `npm run lint` y `npm run build` sin errores.
