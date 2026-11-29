# Executive Design Digest — T-172

## 🎯 Objetivo
Objetivo no especificado.

## 🏛️ Decisiones de Arquitectura y Buenas Prácticas
- **Veredicto de Deliberación**: `CONSENSO` (Rondas: 1)
- **Síntesis de Diseño**: El plan para T-172 define con precisión la delimitación de la caja de archivos y los pasos secuenciales sin mutaciones descontroladas de capas. La segregación entre modelos (_types.ts), servicios aislados (systemAnnouncements, messages), suite de pruebas de reglas (tests/firestore-rules.test.ts) y formalización arquitectónica (ADR-028 y actualización de ADR-016) se alinea con la arquitectura DRY y el desacoplamiento de Kanarii. Las mitigaciones cubren los riesgos de regresión en reglas existentes y paridad de i18n.
- **Prospección Scout**: `CONFORME (sprint-35-research.md)`
  - Alternativas exploradas**:
  - Fan-out de anuncios admin hacia `/users/{uid}/notifications` para cada usuario registrado vs colección global `/system_announcements/{id}` con lectura universal y marca de lectura ligera por usuario.
  - Cola de notificaciones legada únicamente bajo `/community_members/{membershipId}/notificaciones` vs colección raíz de usuario `/users/{uid}/notifications/{notifId}`.
  - Decisión**: **Modelo híbrido + `pairId` determinista**.
- **Mensaje de Cierre**: `Merge branch 'feat/SPRINT35-T-172-backend-rules-announcements-chat-residencias' into staging`

## 🛠️ Ajustes y Arbitraje de Deliberación
- Consenso inicial sin objeciones o cerrado en modo directo.

## 📁 Ficheros Modificados y Criterio de Alcance
- `.agents/context/deliberation-T-172.json`
- `.agents/tasks/_archived/task-172.md`
- `docs/adrs/ADR-016-sistema-notificaciones.md`
- `docs/adrs/ADR-028-mensajeria-privada-1-a-1.md`
- `docs/adrs/README.md`
- `docs/i18n-parity-report.md`
- `docs/sprints/sprint-35.md`
- `firestore.rules`
- `scripts/check-i18n-keys.ts`
- `src/i18n/index.ts`
- `src/lib/services/_types.ts`
- `src/lib/services/connections.ts`
- `src/lib/services/messages.ts`
- `src/lib/services/notificaciones.ts`
- `src/lib/services/systemAnnouncements.ts`
- `src/locales/en/messages.json`
- `src/locales/en/notifications.json`
- `src/locales/es/messages.json`
- `src/locales/es/notifications.json`
- `tests/firestore-rules.test.ts`

## 🧠 Skills Declaradas y Aplicadas
- Ninguna skill adicional registrada.
