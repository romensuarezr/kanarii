# Research Sprint 35 — ReTribalize Full Parity: Datos Demo con Manual Galáctico, 3 Iconos & Centro de Notificaciones, Mensajería 1-a-1 + Broadcast Admin y Edición por Tarjetas

> **Fecha**: 2026-11-29  
> **Estado de SearXNG CLI**: ⚠️ `scripts/agent/lib/searxng-client.sh --check` devolvió `exit 2` (SearXNG inactivo en `sslip.io`).  
> **Fuentes reales utilizadas**:
> 1. **Auditoría directa en navegador (Orca Browser)** sobre sesión activa de referencia en `https://retribalize.io` (perfil propio vs vista pública, edición inline por tarjetas, centro de notificaciones, mensajería 1-a-1 y bandeja acoplada).
> 2. **Prospección OSS CLI y npm**: `scripts/agent/scout.sh`, `npm view` (`@chatscope/chat-ui-kit-react@2.1.1`, `@chatscope/use-chat@3.1.2`, `react-chat-elements@12.0.18`, `emoji-picker-react@5.1.4`, `lucide-react@1.83.0`).
> 3. **Búsqueda Web directa (`search_web`)**: Reglas de seguridad Firestore para chats 1-a-1 (`pairId` determinista + `participants`) y arquitectura híbrida de anuncios globales (`/system_announcements` con watermark/estados de lectura sin fan-out N×usuarios).
> 4. **Auditoría interna del codebase**: `firestore.rules`, `tests/firestore-rules.test.ts`, `scripts/seed-demo.ts`, `src/lib/sinergias.ts`, `src/lib/services/notificaciones.ts`, `src/lib/services/connections.ts`, `src/components/perfil/{PasaporteVisual,PasaporteModal,FichaReadOnly}.tsx`, `src/pages/{PerfilView,FichaView,CruceView,AdminPanel,DashboardView}.tsx`.

---

## Descubrimientos Scout (por tarea)

### T-172 — Fundación Backend y Reglas: Notificaciones (`/users/{uid}/notifications`), Anuncios Admin (`/system_announcements`), Chat 1-a-1 (`/conversations/{pairId}`) y `residencias`
- **Alternativas exploradas**:
  - Fan-out de anuncios admin hacia `/users/{uid}/notifications` para cada usuario registrado vs colección global `/system_announcements/{id}` con lectura universal y marca de lectura ligera por usuario.
  - Cola de notificaciones legada únicamente bajo `/community_members/{membershipId}/notificaciones` vs colección raíz de usuario `/users/{uid}/notifications/{notifId}`.
- **Decisión**: **Modelo híbrido + `pairId` determinista**.
  - **Anuncios globales de plataforma (`/system_announcements/{id}`)**: escritura exclusiva `isGlobalAdmin()`, lectura para todo usuario autenticado (`request.auth != null`), estado de lectura perezoso/watermark en `/users/{uid}` o `/users/{uid}/announcement_states/{id}`. Evita límite de 1 MB y escrituras O(N) masivas cuando gestores publican novedades para todos los usuarios (incluidos futuros registros).
  - **Notificaciones personales (`/users/{uid}/notifications/{notifId}`)**: regla corregida permitiendo lectura/borrado/marcado `leida` por el receptor (`uid`) y creación validada por emisores autenticados (`senderId == request.auth.uid`), co-miembros o `isGlobalAdmin()` (manteniendo lectura retrocompatible en `community_members/.../notificaciones`).
  - **Mensajería 1-a-1 (`/conversations/{pairId}/messages/{messageId}`)**: revocación formal de la restricción previa de "sin mensajería privada" documentada en `ADR-028` (y actualización de `ADR-016`), con `pairId = uidMin_uidMax`, `participants.size() == 2`, verificación en `firestore.rules` y soporte de hilos iniciados por `isGlobalAdmin()`.
  - **Fix de reglas faltantes**: añadir bloque `match /residencias/{resId}` en `firestore.rules` y validarlo junto a conversaciones, anuncios y notificaciones en `tests/firestore-rules.test.ts`.
- **Descartado**: Fan-out N×usuarios desde cliente (alto coste de escritura y fallo con crecimiento de usuarios) o almacenar `readBy: string[]` dentro del documento global (límite 1 MB Firestore y contención de escritura).

### T-173 — Datos Demo Realistas (Perfiles Mixtos HD + Express, Manual Galáctico activo en Sinergias y 4 Nodos Operativos Completos)
- **Alternativas exploradas**:
  - Llamar a Gemini API y API astrológica externa durante la ejecución de `scripts/seed-demo.ts` vs fixtures deterministas en el script manteniendo compatibilidad total con los schemas de `src/lib/services/fichas.ts`, `src/lib/kinMaya.ts` y `src/lib/manualNormalizer.ts`.
- **Decisión**: **Desarrollo a medida determinista sobre `scripts/seed-demo.ts` y `src/lib/sinergias.ts`**. Ejecutar `--seed` offline en <5s sin consumir cuota de LLM ni depender de claves de terceros en CI/demos, combinando:
  - Perfiles con datos de nacimiento completos (`fechaNacimiento`, `hora`, `lugar`, `posiciones`, `puertas_activas`, `canales`, `perfilVisual`, `dimensiones` y 5 secciones narrativas en `resumenManual`).
  - Perfiles sin datos de nacimiento (flujo express T-112, `puertas_activas: []`, sin `manualGenerado`/`resumenManual`) para probar fallback limpio en UI y sinergias basadas en tríada/territorio.
  - Población completa de los 4 nodos demo (`demo_finca_guayadeque`, `demo_ecoaldea_anaga`, `demo_casa_timanfaya`, `demo_taller_garajonay`) en todas las colecciones operativas (`posts`, `respuestas`, `proyectos`, `tareas`, `propuestas`, `actas`, `servicios`, `acuerdos`, `invitaciones`, `solicitudes`, `connections`, `notificaciones`, `system_announcements`, `conversations`) y limpieza integral en `--clean`.
- **Descartado**: Depender de llamadas LLM en tiempo de seed (no reproducible, lento y acoplado a red/cuota).

### T-174 — Hub de 3 Iconos (Perfil, Notificaciones, Mensajes) + Centro de Notificaciones Operativo y Emisor Admin
- **Alternativas exploradas (`scout.sh` / npm)**:
  - `react-hot-toast` (v2.6.1): enfocado a toasts efímeros, ya cubierto por `src/components/Toaster.tsx`.
  - `@rc-component/drawer` (v1.4.3): primitiva drawer externa con estilos ajenos a `@theme`.
- **Decisión**: **Componentes propios con Tailwind v4 (`@theme` tokens `ADR-023`) + `lucide-react@1.83.0` + `motion`**. Reutiliza el sistema visual y evita colisiones CSS y literales sin traducir (preservando `i18n-baseline = 0`). Incluye slot unificado `GlobalQuickIcons` (3 iconos persistentes en `Sidebar` y `TopBar`) + `NotificationsDrawer` en tiempo real + panel emisor en `AdminPanel` para publicar avisos globales (`/system_announcements`).
- **Descartado**: Librerías de UI externas para el drawer por sobrecarga de estilos y ruptura visual con la paleta `ADR-023`.

### T-175 — Mensajería Privada 1-a-1 MVP y Broadcast Directo Admin
- **Alternativas exploradas (`scout.sh` / `npm view` / compatibilidad React 19)**:
  - `@chatscope/chat-ui-kit-react@2.1.1` (MIT, 718.7 KB unpacked) + `@chatscope/chat-ui-kit-styles@1.4.0` (503.7 KB): soporta React 19, pero su capa headless `@chatscope/use-chat@3.1.2` está bloqueada a `react >=17.0 <=18.2.0` y sus CSS propios entran en conflicto con `@theme` Tailwind v4.
  - `react-chat-elements@12.0.18` (MIT): `peerDependencies` exige `react ^18.2.0`.
  - `emoji-picker-react@5.1.4` (MIT): 24.3 MB unpacked (demasiado pesado para PWA rural).
  - Soluciones SaaS/externas (Stream Chat, Sendbird, Matrix/Element): introducen vendor lock-in (`ADR-001` / `ADR-025`) o infraestructura adicional innecesaria para MVP.
- **Decisión**: **Desarrollo a medida ultraligero en React 19 + Tailwind v4 + `lucide-react` + Firestore** (`0 KB` extra de bundle).
  - `MessagesDrawer` + `ChatThreadWindow` acoplado estilo ReTribalize.
  - Botones de acceso directo en `PasaporteVisual.tsx` (sustituyendo la antigua restricción de la línea 417), `PasaporteModal.tsx`, `SynergyCard.tsx` y `MemberCard.tsx`.
  - **Impacto global de gestores en Mensajes**: canal oficial fijado `"Kanarii Oficial · Equipo y Novedades"` alimentado en O(1) por `/system_announcements` (`channel: 'messages' | 'both'`) + capacidad desde `AdminPanel` de enviar mensaje directo 1-a-1 como administrador global (`isGlobalAdmin()`).
- **Descartado**: `@chatscope/use-chat` (React ≤18), `react-chat-elements` (React 18), `emoji-picker-react` (24.3 MB) y SaaS externos (`ADR-025`).

### T-176 — Edición Modular por Tarjetas y Toggle "Vista Pública" en Perfil/Ficha (+ fix `FichaReadOnly`)
- **Alternativas exploradas (`scout.sh`)**:
  - `react-tag-input-component` (v2.0.2), `material-ui-chip-input` (v1.1.0, obsoleto y acoplado a MUI), `styled-jsx`.
- **Decisión**: **Reutilización de activos internos + componentes modulares por tarjeta**. Ya existe `src/components/ui/TagArrayEditor.tsx` (integrado con design tokens e i18n). Se refactorizan `/perfil` y `/ficha` con editores independientes por tarjeta (Cabecera/Details, Vínculo/Badges, Presentación, Tríada comunitaria, Redes, Manual Galáctico/Sinergias), toggle en vivo `"Tu vista / Vista pública"` sin salir de la ruta, y corrección de `src/components/perfil/FichaReadOnly.tsx` (líneas 143-161 aún evaluando valores heredados `propietario | miembro | voluntario` en vez de `membershipType`).
- **Descartado**: Paquetes externos de tags/chips por redundancia con `TagArrayEditor.tsx` e incompatibilidad visual/MUI.

---

## Investigación Técnica y Fuentes

### T-172 — Contratos Firestore, Reglas de Seguridad y ADRs
- **Queries Web (`search_web`)**:
  1. `firebase firestore security rules 1-to-1 chat pairId conversations participants array unread count`
  2. `firebase firestore system announcements global broadcast notifications read receipts best practices`
- **Activos Internos Inspeccionados**:
  - `firestore.rules` (líneas 153-157 bloqueando emisor en `notificaciones`; ausencia total de bloque `residencias`).
  - `src/lib/services/connections.ts` (líneas 102-123 saltando notificaciones cuando `communityId === 'network'`).
  - `src/lib/services/notificaciones.ts`, `src/lib/services/_types.ts`, `tests/firestore-rules.test.ts`, `docs/adrs/ADR-016-sistema-notificaciones.md`.
- **Patrón Adoptado**:
  - Regla `pairId` determinista (`sortedPairId(participants)`), inmutabilidad de mensajes (`/conversations/{pairId}/messages`), excepción explícita para `isGlobalAdmin()` tanto en escritura de avisos/notificaciones como en inicio de hilos de soporte/bienvenida.
  - Watermark + estado de lectura individual perezoso en `/users/{uid}/announcement_states/{id}` para escala sin límites de 1 MB.
  - Actualizar `scripts/check-i18n-keys.ts` (`NAMESPACES`) y registrar `notifications` + `messages` en `src/i18n/index.ts`.

### T-173 — Sinergias con Manual Galáctico, Perfiles Mixtos y Seeding Integral
- **Activos Internos Inspeccionados**:
  - `scripts/seed-demo.ts` (solo siembra 4 comunidades, 5 personas sin `resumenManual`/`puertas_activas`/`canales` y `posiciones: []`, 4 eventos y 3 residencias).
  - `src/lib/sinergias.ts` (score base 50 + isla +18/+6 + Kin Maya +8..15 + cruces HD vía `cruzarMiembros` + Tríada, clamp 35..98).
  - `src/lib/services/fichas.ts`, `src/lib/kinMaya.ts`, `src/lib/manualNormalizer.ts`, `src/pages/CruceView.tsx`.
- **Adaptación Requerida**:
  - Exponer pistas/extractos del Manual Galáctico (`resumenManual`) dentro de los motivos/tarjetas de sinergia cuando ambos o uno de los miembros tenga análisis completo, y mostrar etiqueta clara de "Perfil Exprés (sin datos natales)" cuando falten sin penalizar usabilidad ni romper el cálculo de Tríada/territorio.
  - Completar cobertura de las 12+ colecciones operativas por nodo en `scripts/seed-demo.ts` e incluir su limpieza segura (`isDemo == true` / ID `demo_*`) en `runClean`.

### T-174 / T-175 / T-176 — Paridad UX ReTribalize, Chat 1-a-1 y Perfil por Tarjetas
- **Auditoría Live ReTribalize (`https://retribalize.io`)**:
  - Barra lateral superior compacta con 3 accesos icono (`Profile`, `Notifications` con badge rojo, `Messages` con drawer deslizable y ventana de chat acoplada abajo a la derecha / vista móvil fullscreen).
  - Notificaciones agrupadas cronológicamente con acción rápida `"Marcar todas como leídas"`, diferenciación visual de no leídas y navegación directa al contexto.
  - Perfil estructurado en bloques modulares editables de forma independiente sin modal monolítico ni recarga de formulario entero, más switch inmediato `View as self` / `Viewing as public`.
- **Frontera i18n (Sprint 34)**: Todos los componentes nuevos o editados cumplen `.agents/rules/i18n-enforcement.md` manteniendo `i18n-baseline.json` en **0**.
