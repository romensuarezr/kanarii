# ADR-028: Mensajería Privada 1-a-1 y Anuncios Globales de Plataforma

## Estado
Accepted

## Fecha
2026-11-29

## Contexto
En las etapas iniciales de diseño de Kanarii, se priorizó la transparencia comunitaria estricta y se evitó la mensajería privada directa para centrar la comunicación en tablones públicos y asambleas sociocráticas (reflejado en el comentario histórico de `PasaporteVisual.tsx:417`).

Sin embargo, tras las pruebas de usuario y la auditoría comparativa de ReTribalize, se evidenció que la colaboración y mutualidad entre custodios, residentes y miembros de diferentes nodos insulares requiere canales de diálogo 1-a-1 para:
1. Coordinar detalles logísticos de intercambio o visitas sin saturar los tablones comunes.
2. Permitir a los gestores de la plataforma emitir novedades de producto, avisos técnicos y mensajes de bienvenida/soporte directo.

Adicionalmente, el envío de notificaciones y anuncios desde el equipo gestor requería una arquitectura eficiente que no incurriese en el antipatrón de *fan-out* masivo cliente-servidor (escribir N documentos por cada usuario registrado cada vez que se emite un comunicado).

## Decisión

1. **Reversión de la política "Sin mensajería privada"**:
   - Se habilita formalmente la mensajería directa 1-a-1 en Kanarii como capacidad troncal.
   - Las conversaciones se gestionan bajo la colección `/conversations/{pairId}`, donde `pairId` es un identificador determinista generado por la concatenación ordenada de ambos UIDs (`uidMenor_uidMayor`).
   - Los mensajes viven en la subcolección `/conversations/{pairId}/messages/{messageId}`.
   - Reglas de seguridad:
     - `participants.size() == 2` para garantizar conversaciones estrictamente 1-a-1.
     - Lectura y escritura restringidas a los participantes del chat o administradores globales (`isGlobalAdmin()`).
     - Mensajes inmutables (no se permite edición ni borrado salvo intervención administrativa).

2. **Canal Oficial y Anuncios Globales O(1) (`/system_announcements`)**:
   - Los avisos de plataforma para todos los usuarios se almacenan en una única colección global `/system_announcements/{id}`.
   - Escritura restringida a administradores globales (`isGlobalAdmin()`), lectura pública autenticada.
   - Para no duplicar documentos ni exceder el límite de 1 MB de Firestore con arrays crecientes de `readBy`, cada usuario guarda su estado de lectura de forma perezosa en `/users/{uid}/announcement_states/{announcementId}`.
   - Este feed de anuncios nutre tanto el Centro de Notificaciones como el canal fijado en la bandeja de mensajería ("Kanarii Oficial · Equipo y Novedades").

3. **Notificaciones Personales en `/users/{uid}/notifications`**:
   - Se complementa la subcolección comunitaria `community_members/.../notificaciones` con `/users/{uid}/notifications`, permitiendo que eventos trans-comunitarios (solicitudes de conexión en la red global, menciones directas) lleguen de forma segura al destinatario.

## Consecuencias

### Positivas
- Resuelve la fricción comunicativa entre miembros de distintas comunidades.
- Escala a miles de usuarios con coste O(1) de escritura para comunicados oficiales.
- Cero dependencias externas pesadas (implementado con React 19, Firestore SDK y Tailwind v4 sin SDKs de chat privativos).
- Cumple con la estrategia anti vendor lock-in de ADR-001 y ADR-025.

### Trade-offs
- Requiere mantenimiento de suscripciones en tiempo real a conversaciones y unread counters por participante.
