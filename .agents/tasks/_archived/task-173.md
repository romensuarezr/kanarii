# Task T-173 — Datos Demo Realistas (Mixtos HD/Manual Galáctico + Express T-112, Nodos Completos y Sinergias)

## Metadatos
- **ID**: T-173
- **Título**: Datos Demo Realistas (Mixtos HD/Manual Galáctico + Express T-112, Nodos Completos y Sinergias)
- **Sprint**: Sprint 35
- **Tipo**: Tooling / DX / Demo Data / Sinergias
- **Estado**: ✅ Completada
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Diseño y arquitectura aprobados por**: Humano / Operador (`A, aprobado`)
- **Decisiones e interfaces selladas**:
  1. `scripts/seed-demo.ts`:
     - Generación determinista (sin consumo de API de Gemini ni astrológica externa) de personas demo:
       - Mínimo 3 personas con datos de nacimiento completos (`fechaNacimiento`, `hora`, `lugar`), `carta_astral_completa.posiciones`, `puertas_activas`, `canales`, `perfilVisual`, `dimensiones` y 5 secciones narrativas completas en `resumenManual.secciones` (`adn_astral`, `anatomia_poder`, `espejo_tribu`, `sintonia_cnv`, `mantenimiento_crisis`).
       - Mínimo 3 personas representativas del onboarding exprés (T-112, sin fecha/hora de nacimiento, `puertas_activas: []`, sin `resumenManual`).
     - Población completa y coherente de los 4 nodos demo (`demo_finca_guayadeque`, `demo_ecoaldea_anaga`, `demo_casa_timanfaya`, `demo_taller_garajonay`) con datos vivos en:
       - `posts` y `respuestas` de tablón.
       - `proyectos` (con roles e iniciativas).
       - `tareas` (en distintos estados Kanban).
       - `propuestas` (en fases S3: presentación, clarificación, objeciones, consentidas) + `respuestas`.
       - `actas` de asamblea.
       - `servicios` y `acuerdos` de trueque/mutualidad.
       - `invitaciones` y `solicitudes`.
       - `connections` entre miembros demo.
       - `notificaciones` en cola y `system_announcements`.
       - Conversaciones 1-a-1 en `/conversations`.
     - Actualizar `runClean`: eliminación estricta de todos los documentos creados con `isDemo: true` o prefijo `demo_*`.
  2. Integración en Sinergias y Dashboard:
     - `src/lib/sinergias.ts`: aprovechar la presencia de `resumenManual` y canales HD para enriquecer las razones de afinidad sin fallar cuando un usuario sea exprés (sin datos natales).
     - `src/components/sinergias/SynergyCard.tsx`, `PasaporteModal.tsx` y `CruceView.tsx`: renderizar badges e insights del Manual Galáctico cuando existan, y mostrar estado claro/elegante cuando sea perfil exprés.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `scripts/seed-demo.ts`
- `src/lib/sinergias.ts`
- `src/components/sinergias/SynergyCard.tsx`
- `src/components/perfil/PasaporteModal.tsx`
- `src/pages/CruceView.tsx`

## Criterios de Aceptación
- [x] `npx tsx scripts/seed-demo.ts --seed` puebla los 4 nodos y las personas mixtas sin errores.
- [x] `npx tsx scripts/seed-demo.ts --clean` purga todos los datos demo de todas las colecciones tocadas.
- [x] En el Dashboard y Cruce, los miembros con Manual Galáctico muestran compatibilidades y descripciones vivas de sinergia.
- [x] Los miembros sin fecha natal se visualizan fluidamente con fallback de perfil exprés sin errores en consola ni romper el cálculo.
- [x] `npm run lint` y `npm run build` sin errores.
