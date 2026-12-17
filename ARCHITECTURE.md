# Arquitectura Técnica — Kino Consulting Lab

## 1. Principios de Arquitectura

1. **Frontend estático 100% local-first**: Sin backend, sin bases de datos remotas, sin APIs de pago, sin servicios de IA y sin telemetría de terceros.
2. **Separación de dominio puro y UI**: Todas las fórmulas de cálculo, reglas de retroalimentación, validaciones Zod y migraciones residen en `src/domain/`, desacopladas de React.
3. **Compatibilidad con GitHub Pages**:
   - `base: '/kino-consulting-lab/'` en `vite.config.ts`.
   - `HashRouter` en `src/App.tsx` para soportar recargas directas en cualquier ruta sin errores 404.
   - Copia de `dist/index.html` a `dist/404.html` durante `npm run build`.
4. **Tipografías e identidad 100% locales**: `@fontsource/barlow` y `@fontsource/source-sans-3` para la interfaz web y archivos `.ttf` estáticos OFL en `src/assets/fonts/` para `@react-pdf/renderer`.

## 2. Diagrama de Flujo de Datos

```mermaid
flowchart LR
  UI["Componentes React (Etapas 01-06 / Páginas)"] --> Context["DossierContext (Auto-guardado 300ms)"]
  Context --> Domain["src/domain/calculations.ts & feedback.ts"]
  Domain --> Context
  Context --> Dexie["IndexedDB vía Dexie.js (primary | demo)"]
  Context --> Export["Exportador JSON (Expediente_Consultoria_*.json)"]
  Export --> Import["Importador + Zod + migrations.ts"]
  Import --> Context
  Context --> PDF["@react-pdf/renderer + SVG Vectorial"]
```

## 3. Estructura de Módulos

- `src/config/`: Configuración académica editable (`course.ts`, `labs.ts`, `rubric.ts`, `glossary.ts`).
- `src/types/dossier.ts`: Contratos TypeScript estrictos del expediente y estados calculados.
- `src/domain/`:
  - `calculations.ts`: Funciones puras deterministas (conteo de palabras, promedios sin redondeo previo, clasificación de cuadrantes en `3.5`, exposición `Impacto × Probabilidad`, priorización ponderada `30/25/15/15/15` con manejo de empates, cálculo de brechas evitando división entre cero y validación integral).
  - `feedback.ts`: Motor de retroalimentación formativa basada en reglas por etapa.
  - `schemas.ts` & `migrations.ts`: Validación estricta con Zod v4 y migración progresiva por `schemaVersion`.
  - `demoData.ts`: Expediente ficticio completo aislado del expediente real.
- `src/db/`: `database.ts` (tablas `dossiers` y `settings`) y `DossierContext.tsx`.
- `src/pdf/`: `registerFonts.ts`, `PdfCharts.tsx` (`<Svg>` vectorial puro) y `Lab01ReportDocument.tsx`.
- `src/components/` & `src/pages/`: Vistas responsivas y accesibles.

## 4. Modelo de Datos y Compatibilidad Retroactiva

Cada expediente almacenado en IndexedDB (`KinoConsultingLabDB`) o exportado como JSON sigue la estructura `DossierRecord` con `schemaVersion: 1`:

- `id`: `'primary'` (expediente real) o `'demo'` (modo demostración).
- `organizationProfile`: 12 campos organizacionales compartidos entre los siete laboratorios.
- `labs.lab01`: datos de entrada por etapa + bloque `calculated` derivado.
- `labs.additionalLabs`: diccionario extensible (`Record<string, unknown>`) reservado para los laboratorios 02 al 07.

Al importar un archivo JSON, `parseAndMigrateImportedJson()` valida el esquema con Zod, aplica migraciones incrementales si procede y ejecuta `recalculateDossier()` para reconstruir los valores derivados únicamente desde las respuestas puras del estudiante.

## 5. Identidad Visual

- **Azul marino principal**: `#152B47`
- **Azul institucional**: `#28649B`
- **Azul claro**: `#DCEAF5`
- **Turquesa**: `#259D9B`
- **Fondo general**: `#F5F7FA`
- **Texto principal / secundario**: `#172B4D` / `#64748B`
- **Estados semánticos**: Éxito `#16835F`, Advertencia `#D97706`, Alerta `#C24141`
- **Tipografías**: `Barlow` (encabezados) y `Source Sans 3` (cuerpo).
