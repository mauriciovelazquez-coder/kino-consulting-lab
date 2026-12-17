# Arquitectura Técnica — Kino Consulting Lab

## 1. Principios de Arquitectura

1. **Frontend estático Local-First con sincronización opcional en Google Drive**: La aplicación publicada en GitHub Pages funciona al 100% sin conexión mediante IndexedDB y, cuando el usuario acepta el aviso académico e inicia sesión con Google Identity Services, sincroniza expedientes, reportes PDF y métricas docentes hacia un servicio autenticado en Google Apps Script sin costos de infraestructura ni exposición de secretos OAuth.
2. **Validación de identidad y permisos en el servidor**:
   - El frontend obtiene un `id_token` firmado por Google y envía peticiones `POST` simples (`Content-Type: text/plain;charset=utf-8`) compatibles con CORS en GitHub Pages.
   - El backend (`backend/apps-script/`) verifica el `id_token` contra `https://oauth2.googleapis.com/tokeninfo`, emite un token temporal firmado con HMAC-SHA256 exclusivo del servidor, mantiene privada la carpeta principal del profesor (`1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf`), restringe el rol `PROFESOR` exclusivamente a `mauriciovelazquez@espacio3i.com` y aísla a cada estudiante por su identificador inmutable `sub`.
3. **Separación de dominio puro y UI**: Todas las fórmulas de cálculo, reglas de retroalimentación, validaciones Zod y migraciones residen en `src/domain/`, desacopladas de React.
4. **Compatibilidad con GitHub Pages y Google Classroom**:
   - `base: '/kino-consulting-lab/'` en `vite.config.ts`, `HashRouter` en `src/App.tsx` y `dist/404.html`.
   - Operación completamente independiente de Google Classroom y de su script administrativo existente.

## 2. Diagrama de Flujo de Datos (Tres Niveles)

```mermaid
flowchart LR
  UI["React UI (Lab 01 / Panel Docente)"] --> Context["DossierContext (3 Niveles)"]
  Context --> Domain["src/domain/calculations.ts & Zod"]
  Context --> L1["Nivel 1: IndexedDB (Dexie primary | demo)"]
  Context --> L3["Nivel 3: Exportación / Importación JSON + PDF"]
  Context --> Client["Nivel 2: googleCloudClient.ts (POST text/plain)"]
  Client --> GAS["Google Apps Script (Kino Consulting Lab - Backend)"]
  GAS --> Auth["Verificación Google OIDC + HMAC + Autorizaciones"]
  GAS --> Drive["Carpeta privada Drive: Expedientes / PDF / Historial"]
  GAS --> Sheets["Google Sheets: Seguimiento académico (5 pestañas)"]
```

## 3. Estructura de Módulos

- `backend/apps-script/`: Proyecto independiente **Kino Consulting Lab - Backend** (`appsscript.json`, `Código.gs`, `Config.gs`, `Auth.gs`, `Storage.gs`, `Recovery.gs`, `Tracking.gs`).
- `public/google-config.json` y `src/config/google.ts`: Configuración pública en tiempo de ejecución (`googleClientId` y `appsScriptUrl`, sin secretos).
- `src/services/`:
  - `googleIdentity.ts`: Carga bajo demanda de Google Identity Services para preservar operación 100% offline sin errores de consola.
  - `googleCloudClient.ts`: Cliente HTTP libre de preflight CORS, huella determinista de deduplicación y codificación Base64 por bloques para PDFs.
- `src/types/`: `dossier.ts` (dominio académico) y `cloud.ts` (contratos de autenticación, conflictos y Panel Docente).
- `src/domain/`: `calculations.ts`, `feedback.ts`, `schemas.ts`, `migrations.ts` y `demoData.ts`.
- `src/db/`: `database.ts` (tablas `dossiers` y `settings` con respaldos automáticos de conflictos) y `DossierContext.tsx`.
- `src/pdf/`: `registerFonts.ts`, `PdfCharts.tsx` (`<Svg>` vectorial puro) y `Lab01ReportDocument.tsx`.
- `src/pages/TeacherDashboardPage.tsx`: Panel Docente protegido por rol de servidor.

## 4. Protección en Google Sheets y Prevención de Duplicados

- Todas las operaciones de escritura en Apps Script se ejecutan bajo `LockService.getScriptLock()`.
- Las carpetas de estudiantes se indexan por `googleSub` en `Base de datos de laboratorios/indice_estudiantes.json`, actualizando `Expediente de consultoría.json` y `Laboratorio 01.pdf` sobre su mismo ID de archivo en Drive y resguardando hitos en `Historial de versiones`.
- En `Seguimiento académico - Kino Consulting Lab`, las filas se actualizan por clave única (`ID del estudiante` y clave compuesta por laboratorio/indicador) y todo campo textual pasa por `sanitizeSheetText_()` para neutralizar prefijos `=`, `+`, `-`, `@` contra inyección accidental de fórmulas.

## 5. Identidad Visual

- **Azul marino principal**: `#152B47` · **Azul institucional**: `#28649B` · **Azul claro**: `#DCEAF5` · **Turquesa**: `#259D9B`
- **Fondo general**: `#F5F7FA` · **Texto**: `#172B4D` / `#64748B`
- **Estados semánticos**: Éxito `#16835F`, Advertencia `#D97706`, Alerta `#C24141`
- **Tipografías locales**: `Barlow` y `Source Sans 3`.
