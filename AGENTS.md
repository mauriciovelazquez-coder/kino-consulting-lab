# AGENTS.md — Guía para Futuros Agentes de Programación

Este documento define las reglas arquitectónicas, visuales y de compatibilidad que todo agente de IA o desarrollador debe respetar al extender **Kino Consulting Lab**.

## 1. Reglas de Identidad Visual (Inmutables)

- **Paleta institucional**:
  - Azul marino principal: `#152B47`
  - Azul institucional: `#28649B`
  - Azul claro: `#DCEAF5`
  - Turquesa: `#259D9B`
  - Fondo general: `#F5F7FA`
  - Superficies: `#FFFFFF`
  - Texto principal / secundario: `#172B4D` / `#64748B`
  - Semánticos: `#16835F` (éxito), `#D97706` (advertencia), `#C24141` (alerta)
- **Tipografías**: Exclusivamente `Barlow` (títulos) y `Source Sans 3` (texto general), cargadas **localmente** (`@fontsource/*` y `src/assets/fonts/*.ttf`). Nunca usar `Arial`, `Times New Roman` ni CDN externos.
- **Estilo**: Sobrio, ejecutivo, sin degradados decorativos, sin emojis como navegación, sin imágenes genéricas de stock ni logotipos inventados.

## 2. Reglas de Arquitectura y Privacidad

- **100% Static / Local-First**: Prohibido introducir backends obligatorios, analítica, telemetría o llamadas a APIs externas con datos de estudiantes.
- **Aislamiento del Modo Demostración**: El registro `'demo'` en IndexedDB jamás debe sobrescribir ni mezclarse con `'primary'`.
- **Enrutamiento GitHub Pages**: Mantener `HashRouter` y `base: '/kino-consulting-lab/'` en `vite.config.ts`.
- **TypeScript estricto**: `npm run typecheck` debe terminar con 0 errores (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`).

## 3. Compatibilidad de Expedientes (IndexedDB y JSON)

- Nunca rompas la importación de archivos `Expediente_Consultoria_*.json` de `schemaVersion: 1`.
- Si agregas campos nuevos para Laboratorios 02–07:
  1. Utiliza `labs.additionalLabs` o incrementa `CURRENT_SCHEMA_VERSION` en `src/domain/migrations.ts`.
  2. Agrega la lógica de migración incremental en `migrateStoredDossier()` y `parseAndMigrateImportedJson()`.
  3. Mantén el recálculo determinista mediante `recalculateDossier()`.
  4. Escribe pruebas de importación retrospectiva en `src/test/dossier-import-export.test.ts`.

## 4. Cómo habilitar nuevos laboratorios sin reconstruir la app

- Edita `src/config/labs.ts` para cambiar nombres provisionales y activar el laboratorio correspondiente (`enabled: true`).
- Configura fechas académicas como la Entrega 4 en `src/config/course.ts`.
- Toda generación de PDF debe hacerse en el navegador con `@react-pdf/renderer` y gráficos vectoriales `<Svg>`, sin depender de `window.print()` ni capturas de pantalla.

## 5. Verificación Obligatoria Antes de Commit

Ejecutar siempre:
1. `npm run typecheck`
2. `npm run test:run`
3. `npm run build`
4. `npm run test:e2e`
