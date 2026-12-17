# AGENTS.md — Guía para Futuros Agentes de Programación

Este documento define las reglas arquitectónicas, visuales, de seguridad y de compatibilidad que todo agente de IA o desarrollador debe respetar al extender **Kino Consulting Lab**.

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
- **Tipografías**: Exclusivamente `Barlow` (títulos) y `Source Sans 3` (texto general), cargadas **localmente** (`@fontsource/*` y `src/assets/fonts/*.ttf`). Nunca usar `Arial`, `Times New Roman` ni CDN externos para fuentes.
- **Estilo**: Sobrio, ejecutivo, sin degradados decorativos, sin emojis como navegación, sin imágenes genéricas de stock ni logotipos inventados.

## 2. Reglas de Arquitectura, Sincronización y Privacidad

- **Local-First con Sincronización Académica Opcional en Google Drive**:
  - La aplicación debe seguir funcionando al 100% sin conexión mediante `IndexedDB` (`Dexie.js`) aunque el usuario no haya iniciado sesión o aunque `public/google-config.json` aún no tenga configurado el backend.
  - Prohibido incorporar servicios de pago, publicidad, analítica comercial o telemetría de terceros.
  - Nunca almacenes secretos OAuth (`client_secret`), contraseñas, tokens privados ni expedientes reales de estudiantes en el código frontend ni en GitHub.
  - Toda sincronización con Google Drive requiere aceptación previa del aviso de privacidad académica y validación criptográfica del token en `backend/apps-script/Auth.gs`.
  - El rol `PROFESOR` (`mauriciovelazquez@espacio3i.com`) y el aislamiento entre estudiantes (`sub`) siempre deben validarse en el servidor, nunca únicamente en el frontend.
- **Aislamiento Total del Modo Demostración**: El registro `'demo'` en IndexedDB jamás debe sobrescribir `'primary'` ni sincronizarse con Google Drive o Google Sheets.
- **Enrutamiento GitHub Pages**: Mantener `HashRouter` y `base: '/kino-consulting-lab/'` en `vite.config.ts`.
- **TypeScript estricto**: `npm run typecheck` debe terminar con 0 errores (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`).

## 3. Compatibilidad de Expedientes (IndexedDB, Google Drive y JSON)

- Nunca rompas la importación ni recuperación de archivos `Expediente_Consultoria_*.json` o `Expediente de consultoría.json` de `schemaVersion: 1`.
- Si agregas campos nuevos para Laboratorios 02–07:
  1. Utiliza `labs.additionalLabs` o incrementa `CURRENT_SCHEMA_VERSION` en `src/domain/migrations.ts`.
  2. Agrega la lógica de migración incremental en `migrateStoredDossier()` y `parseAndMigrateImportedJson()`.
  3. Mantén el recálculo determinista mediante `recalculateDossier()`.
  4. Actualiza `LAB_CATALOG` y las pestañas correspondientes en `backend/apps-script/Config.gs` y `Tracking.gs` si el nuevo laboratorio genera reporte PDF (`Laboratorio 02.pdf`..`07.pdf`).
  5. Escribe pruebas de importación retrospectiva en `src/test/dossier-import-export.test.ts`.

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
