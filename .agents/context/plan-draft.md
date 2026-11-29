# Plan Draft — Task T-173
> Playbook: scout-then-build (generación determinista de fixtures ricos y compatibilidad de sinergias)

## 1. Objetivo
1. Ampliar `scripts/seed-demo.ts` para crear datos demo realistas y deterministas:
   - 3 personas con datos de nacimiento completos, `puertas_activas`, `canales`, `perfilVisual`, `dimensiones` y 5 secciones en `resumenManual` (Manual Galáctico).
   - 3 personas con perfil exprés (T-112, sin fecha natal, `puertas_activas: []`, sin `resumenManual`).
   - Población integral de los 4 nodos (`demo_finca_guayadeque`, `demo_ecoaldea_anaga`, `demo_casa_timanfaya`, `demo_taller_garajonay`) en `posts`, `respuestas`, `proyectos`, `tareas`, `propuestas`, `actas`, `servicios`, `acuerdos`, `invitaciones`, `solicitudes`, `connections`, `notificaciones`, `system_announcements` y `conversations`.
   - Limpieza completa en `runClean` de todas las colecciones tocadas para documentos con `isDemo: true` o prefijo `demo_*`.
2. Adaptar `src/lib/sinergias.ts` para incorporar descripciones y razones derivadas del Manual Galáctico cuando esté disponible, tolerando perfiles exprés con fallback limpio.
3. Mostrar en `SynergyCard.tsx`, `PasaporteModal.tsx` y `CruceView.tsx` las pistas del Manual Galáctico o el badge de perfil exprés sin errores.

## 2. Rama Propuesta
`feat/SPRINT35-T-173-seed-demo-galactic-manual-synergies`

## 3. Archivos a Modificar / Crear (Caja de Archivos)
- `scripts/seed-demo.ts` → Generador determinista rico de personas mixtas, nodos y colecciones operacionales, y limpieza total.
- `src/lib/sinergias.ts` → Enriquecimiento de afinidad con `resumenManual` y fallback seguro para perfiles exprés.
- `src/components/sinergias/SynergyCard.tsx` → Visualización de highlights del Manual Galáctico / tag exprés.
- `src/components/perfil/PasaporteModal.tsx` → Integración de Manual Galáctico o estado de perfil exprés.
- `src/pages/CruceView.tsx` → Vista de cruce adaptada a miembros con o sin Manual Galáctico.

## 4. Pasos Secuenciales
1. Implementar fixtures deterministas en `scripts/seed-demo.ts` cubriendo las 6 personas mixtas y todas las colecciones de los 4 nodos.
2. Actualizar `runClean` en `scripts/seed-demo.ts` para borrar de forma exhaustiva los documentos demo creados.
3. Actualizar `src/lib/sinergias.ts` para calcular razones basadas en `resumenManual.secciones` y canales electromagnéticos cuando existan.
4. Ajustar `SynergyCard.tsx`, `PasaporteModal.tsx` y `CruceView.tsx` para renderizar los insights del Manual Galáctico y los badges de perfil exprés.
5. Validar con `npx tsx scripts/seed-demo.ts --seed`, `npm run test:i18n`, `npm run lint`, `npm run test:unit`, `npm run build`.

## 5. Riesgos y Mitigaciones
- *Riesgo*: Fallos de undefined al acceder a `resumenManual` en personas exprés.
  *Mitigación*: Optional chaining estricto y guards de tipo.
- *Riesgo*: Modificar colecciones no autorizadas al limpiar.
  *Mitigación*: Filtro exclusivo por `isDemo === true` o id con prefijo `demo_`.

## 6. Cláusula de Skills
- `implementar-feature-dry`: Reutiliza tipos de `_types.ts` y schemas de fichas sin duplicar lógica.
- `feature-ux-kanarii`: Garantiza coherencia visual en las tarjetas de sinergia y pasaporte.
