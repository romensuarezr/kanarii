# Task T-176 — Edición Modular por Tarjetas y Toggle "Vista Pública" en Perfil/Ficha (+ fix `FichaReadOnly`)

## Metadatos
- **ID**: T-176
- **Título**: Edición Modular por Tarjetas y Toggle "Vista Pública" en Perfil/Ficha (+ fix `FichaReadOnly`)
- **Sprint**: Sprint 35
- **Tipo**: Frontend / UX / Perfil
- **Estado**: ⬜ Pendiente
- **Fecha inicio**: 2026-11-29

## Diseño macro aprobado en planning
- **Sprint / Fecha**: Sprint 35 / 2026-11-29
- **Diseño y arquitectura aprobados por**: Humano / Operador (`A, aprobado`)
- **Decisiones e interfaces selladas**:
  1. Edición Modular por Tarjetas (Estilo ReTribalize Profile Cards):
     - Sustituir la experiencia de formulario monolítico de 20+ campos de una sola vez en `/perfil` y `/ficha` por tarjetas independientes con su propio botón/modal de edición enfocado:
       - **Tarjeta Cabecera & Detalles**: Avatar, foto de portada (cover photo), nombre, headline (≤ 45 caracteres) e isla/ubicación.
       - **Tarjeta Vínculo y Badges**: Tipo de membresía comunitaria (`membershipType`) y badges de confianza/círculo.
       - **Tarjeta Sobre mí / Bio**: Presentación personal y motivación.
       - **Tarjeta Tríada Comunitaria**: Dones, ofertas, necesidades y saberes, integrando `TagArrayEditor.tsx`.
       - **Tarjeta Redes Sociales y Contacto**: Enlaces externos y opciones de visibilidad.
       - **Tarjeta Manual Galáctico & Sinergias**: Resumen astrológico/HD o botón "Completar datos de nacimiento" para desbloquear compatibilidades.
  2. Toggle en vivo "Tu vista / Vista pública":
     - Selector directo en la cabecera del perfil (`View as self` vs `Viewing as public`):
       - Modo "Tu vista": muestra las acciones de edición por tarjeta y consejos de completitud.
       - Modo "Vista pública": muestra exactamente la apariencia que ven otros miembros de la red/comunidad sin botones de edición.
  3. Corrección de Bugs en `FichaReadOnly.tsx`:
     - Sustituir las comprobaciones obsoletas de `datos.rol === 'propietario' | 'miembro' | 'voluntario'` (líneas 143-161) por los tipos normalizados `membershipType` (`custodian | resident | volunteer | collaborator`), garantizando que no se rompan badges ni estilos de rol.
  4. i18n y Reglas Visuales:
     - Textos y etiquetas organizados en `src/locales/{es,en}/passport.json`.
     - Cumplimiento de `design-tokens-enforcement.md` y `i18n-baseline = 0`.
- **Veredicto de diseño macro**: `[APROBADO_EN_PLANNING]`

## Caja de archivos
- `src/pages/PerfilView.tsx`
- `src/pages/FichaView.tsx`
- `src/components/perfil/FichaReadOnly.tsx`
- `src/components/perfil/cards/ProfileHeaderCard.tsx`
- `src/components/perfil/cards/ProfileBioCard.tsx`
- `src/components/perfil/cards/ProfileTriadCard.tsx`
- `src/components/perfil/cards/ProfileSocialCard.tsx`
- `src/components/perfil/cards/ProfileGalacticCard.tsx`
- `src/components/ui/TagArrayEditor.tsx`
- `src/locales/es/passport.json`
- `src/locales/en/passport.json`

## Criterios de Aceptación
- [ ] En `/perfil`, los datos se pueden consultar y editar individualmente por tarjetas sin modal monolítico global.
- [ ] El toggle "Tu vista / Vista pública" permite alternar de inmediato entre la vista de edición y la vista pública compartida.
- [ ] `FichaReadOnly.tsx` procesa correctamente `membershipType` (`custodian`, `resident`, `volunteer`, `collaborator`) sin referencias residuales a `propietario|miembro|voluntario`.
- [ ] `npm run test:i18n` pasa con 0 violaciones.
- [ ] `npm run lint` y `npm run build` sin errores.
