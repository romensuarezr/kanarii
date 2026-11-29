# Task T-177 — Recalibración de Sinergias (Techo Exprés) y Rediseño de "Mejorar Sinergias"

## Metadatos
- **ID**: T-177
- **Título**: Recalibración de Sinergias (Techo Exprés) y Rediseño de "Mejorar Sinergias"
- **Sprint**: Sprint 35
- **Tipo**: Feature / UX / Sinergias
- **Estado**: ⬜ Pendiente
- **Fecha inicio**: 2026-11-29

## Contexto y Motivación
En Sprint 35 se identificó que:
1. El algoritmo de compatibilidad (`src/lib/sinergias.ts`) permitía que perfiles exprés (sin fecha de nacimiento ni Manual Galáctico) alcanzaran puntuaciones de afinidad muy elevadas (hasta un 98%), desvirtuando el valor diferencial de la compatibilidad profunda basada en Diseño Humano y Carta Astral.
2. La pestaña o acción "Mejorar sinergias" en el Dashboard conducía ciegamente a la ficha propia del usuario incluso cuando este ya contaba con fecha de nacimiento y datos natales completos, sin explicar por qué ni para qué se sugería dicha acción.

## Decisiones de Diseño y Alcance
1. **Recalibración del Algoritmo (`src/lib/sinergias.ts`)**:
   - Definir un techo máximo estricto para perfiles exprés (sin datos natales / sin Manual Galáctico): máx. 45-50% de afinidad base por intereses y habilidades compartidas.
   - Puntuaciones superiores al 60% deben exigir coincidencia real de canales HD, elementos astrológicos o complementariedad de roles en nodos.
   - Claridad en el desglose de afinidad (`breakdown` o razones de afinidad explícitas).
2. **Rediseño de la Experiencia "Mejorar Sinergias"**:
   - Si el usuario NO tiene fecha de nacimiento: CTA claro explicando que añadir su fecha de nacimiento desbloquea el Manual Galáctico y afinidades profundas.
   - Si el usuario YA tiene fecha de nacimiento y Manual Galáctico: CTA contextualizado (ej. completar bio, habilidades de trueque, unirse a proyectos o conectar con nodos para refinar recomendaciones), con explicación transparente en la UI ("¿Para qué sirve completar tu perfil?").
3. **i18n**: Textos extraídos a `dashboard.json` y `passport.json` en español e inglés sin romper el trinquete (`i18n-baseline = 0`).

## Caja de archivos
- `src/lib/sinergias.ts`
- `src/pages/DashboardView.tsx`
- `src/components/sinergias/SynergyCard.tsx`
- `src/locales/es/dashboard.json`
- `src/locales/en/dashboard.json`

## Criterios de Aceptación
- [ ] Un perfil exprés nunca supera el 50% de afinidad calculada con ningún usuario.
- [ ] Perfiles con Manual Galáctico completo superan el 70% solo cuando existen canales HD o sinergias astrológicas reales.
- [ ] En el Dashboard, el botón/pestaña "Mejorar sinergias" evalúa si el usuario ya tiene Manual Galáctico y muestra el estado / guía correcta con explicación clara.
- [ ] Cero regresiones en tests unitarios (`npm run test:unit`) y ratchets de i18n (`npm run test:i18n`).
