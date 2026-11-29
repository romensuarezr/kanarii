# Task T-178 — Fix Activación y Portal de Módulos de Nodo (Z-Index Portal & Persistencia Firestore)

## Metadatos
- **ID**: T-178
- **Título**: Fix Activación y Portal de Módulos de Nodo (Z-Index Portal & Persistencia Firestore)
- **Sprint**: Sprint 35
- **Tipo**: Bugfix / Frontend / UI / Firestore
- **Estado**: ✅ Completada
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Aprobado por**: Humano / Operador (captura `uploaded_media_1795956620552.jpg`)
- **Decisiones e interfaces selladas**:
  1. Portal y Aislamiento de Stacking Context:
     - `NodeModulesModal` debe montarse mediante `createPortal(..., document.body)` con backdrop y z-index `z-[100]` para quedar completamente desvinculado del stacking context de `<aside>` o `<main>` y situarse por encima de `PageHeader` (`z-20`) y cualquier otro elemento de la app.
  2. Persistencia y Activación Funcional de Módulos:
     - Resolver id/slug de forma bidireccional en `updateComunidadModules`: comprobar `doc(db, 'comunidades', idOrSlug)` y fallback a query por `where('slug', '==', idOrSlug)` para garantizar que actualiza el documento correcto independientemente de si recibe el slug o el ID auto-generado.
     - En `useNodeModules.ts`, garantizar que el toggle de activación/desactivación no sea bloqueado, refleje inmediatamente el cambio en memoria (`localOverride` + propagación reactiva en `ComunidadContext`) y notifique éxito/error al usuario con toast accesible.
  3. Preservar Reglas y Calidad:
     - i18n estricto (`i18n-baseline = 0`).
     - TypeScript estricto y tests unitarios.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `src/components/NodeModulesModal.tsx`
- `src/hooks/useNodeModules.ts`
- `src/lib/services/comunidades.ts`
- `src/contexts/ComunidadContext.tsx`

## Criterios de Aceptación
- [ ] `NodeModulesModal` se renderiza limpio encima de cualquier `PageHeader` (`TareasPanel`, `Tablon`, `GobernanzaPanel`, etc.), sin solapamientos visuales.
- [ ] Al pulsar el botón `+` para activar un módulo inactivo (ej. `Proyectos` o `Actas`), el módulo cambia a activo (icono check), persiste en Firestore en `comunidades/{id}.enabledModules` y aparece reflejado en el menú/sidebar.
- [ ] Al desactivar un módulo no semilla, se actualiza correctamente y se oculta de la navegación.
- [ ] Tests de i18n, lint y unitarios pasan al 100%.
