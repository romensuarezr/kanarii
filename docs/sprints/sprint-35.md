# Sprint 35 — 2026-11-29 → 2026-12-05

## Estado
🟢 Cerrado y Completado

## Tareas
| ID | Descripción | Tamaño | Estado | Dependencias | Task file |
|---|---|---|---|---|---|
| T-172 | Fundación Backend y Reglas: Notificaciones globales, Anuncios Admin, Mensajería 1-a-1 y `residencias` | M | ✅ Hecho | — | `.agents/tasks/_archived/task-172.md` |
| T-173 | Datos Demo Realistas (Mixtos HD/Manual Galáctico + Express T-112, Nodos Completos y Sinergias) | M | ✅ Hecho | T-172 | `.agents/tasks/_archived/task-173.md` |
| T-174 | Hub de 3 Iconos (Perfil, Notificaciones, Mensajes) + Centro de Notificaciones Operativo y Emisor Admin | M | ✅ Hecho | T-172 | `.agents/tasks/_archived/task-174.md` |
| T-175 | Mensajería Privada 1-a-1 MVP + Canal Oficial Admin/Equipo y CTAs en Tarjetas/Pasaportes | L | ✅ Hecho | T-172, T-173, T-174 | `.agents/tasks/_archived/task-175.md` |
| T-176 | Edición Modular por Tarjetas y Toggle "Vista Pública" en Perfil/Ficha (+ fix `FichaReadOnly`) | M | ✅ Hecho | — | `.agents/tasks/_archived/task-176.md` |
| T-177 | Recalibración de Sinergias (Techo Exprés) y Rediseño de "Mejorar Sinergias" | M | ✅ Hecho | T-173 | `.agents/tasks/_archived/task-177.md` |
| T-178 | Fix Activación y Portal de Módulos de Nodo (Z-Index Portal & Persistencia Firestore) | S | ✅ Hecho | T-174 | `.agents/tasks/_archived/task-178.md` |

## Régimen Operativo del Sprint
> Sellado en el planning tras aprobación humana explícita del operador (Régimen A).
- **Régimen**: Desatendida
- **Orden de Carriles (DAG de dependencias)**:
  - Carril 1 (Núcleo + Social): `T-172` → [`T-173` ║ `T-174`] → `T-178` → `T-175` → `T-177`
  - Carril 2 (Perfil Modular Autónomo): `[T-176]`
- **Sellado en**: 2026-11-29 (Humano / Operador: `A, aprobado`)

## Notas de planning
- **Reversión de Decisión Arquitectónica (ADR-028)**: Aprobada formalmente la inclusión de mensajería privada 1-a-1, superando la nota previa de `PasaporteVisual.tsx` (L417).
- **Impacto de Gestores (Difusión y DMs)**: Se implementa la arquitectura híbrida `/system_announcements` (escritura O(1) para gestores globales, lectura global, marcas de lectura perezosas en `/users/{uid}/announcement_states`) para no saturar Firestore ni perder registros futuros, con presencia en Centro de Notificaciones y canal fijado en Mensajes. Además, administradores globales (`isGlobalAdmin()`) pueden enviar mensajes directos 1-a-1 sin requerir conexión previa.
- **Blindaje i18n**: Toda nueva superficie UI o cambio de copy se incorpora en sus diccionarios correspondientes (`notifications.json`, `messages.json`, `admin.json`, `passport.json`) manteniendo el trinquete determinista `i18n-baseline = 0`.
- **Datos Demo y Manual Galáctico**: Coexistencia de personas con Manual Galáctico completo y personas con perfil exprés (T-112, sin fecha de nacimiento), asegurando sinergias funcionales y nodos con datos operacionales completos.
