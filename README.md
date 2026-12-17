# Kino Consulting Lab

**Laboratorio de Consultoría Organizacional — Universidad Kino**  
Plataforma educativa interactiva para la materia *Nuevos Paradigmas y Modelos para la Competitividad* de la Maestría en Desarrollo Humano y Organizacional, impartida por el **MC Carlos Mauricio Velázquez Camargo**.

## Propósito académico

La aplicación acompaña al estudiante de posgrado durante siete sesiones prácticas de consultoría organizacional aplicada a una organización real (o bajo seudónimo autorizado). Cada laboratorio representa **5%** de la calificación final (35% total) y construye progresivamente los insumos del **Proyecto Final de Consultoría** (65% total en cuatro entregas).

### Alcance actual (v1.1.0)

- **Almacenamiento en tres niveles (Offline-First + Google Drive)**:
  1. **Nivel 1 — Local (`IndexedDB` vía `Dexie.js`)**: guardado inmediato en cada respuesta, funcional al 100% sin conexión.
  2. **Nivel 2 — Nube académica (`Google Drive` + `Google Sheets` vía `Google Apps Script`)**: inicio de sesión real con Google Identity Services (`CONTINUAR CON GOOGLE`), sincronización automática por etapa, cada 60 segundos con cambios pendientes, al salir, al reconectar y al finalizar con entrega automática del reporte PDF en la carpeta privada del profesor, recuperación entre computadoras y detección de conflictos con respaldo previo.
  3. **Nivel 3 — Respaldo manual (`JSON` + `PDF`)**: exportación e importación validada con `Zod` disponible en cualquier momento.
- **Panel Docente exclusivo (`/#/panel-docente`)**: accesible únicamente para el profesor titular autenticado y validado desde el servidor (`mauriciovelazquez@espacio3i.com`), con 6 indicadores ejecutivos, filtros por estudiante/laboratorio/estado, gestión de correos autorizados e inspección completa de respuestas, matrices, indicadores, reportes PDF e historial de versiones.
- **Expediente transversal `Mi organización`**: reutilizable en todos los laboratorios con aviso explícito de confidencialidad y privacidad académica.
- **Laboratorio 01 completo**: *Identificación de un reto de competitividad organizacional* (asistente guiado de 6 etapas, cronómetro opcional pausable de 35 minutos sin bloqueo, gráficas dinámicas y generación de reporte ejecutivo en PDF vectorial en el navegador).
- **Arquitectura extensible para Laboratorios 02 al 07**: visibles, con títulos provisionales configurables y bloqueados hasta su habilitación sin pérdida de expedientes previos.
- **Modo demostración aislado**: organización educativa ficticia resuelta de principio a fin, separada del expediente real y excluida permanentemente de toda sincronización con Google Drive.

## Tecnologías utilizadas

- **React 19** + **TypeScript** (configuración estricta) + **Vite** (`base: '/kino-consulting-lab/'`)
- **Tailwind CSS v4** con paleta institucional y fuentes locales (`Barlow` y `Source Sans 3`)
- **React Router DOM (`HashRouter`)** compatible con GitHub Pages sin errores 404 al recargar
- **Google Identity Services (OIDC)** + **Google Apps Script Backend** (`DriveApp`, `SpreadsheetApp`, `LockService`)
- **Recharts** para gráficas interactivas (matriz 4 cuadrantes, barras horizontales y comparativas)
- **Dexie.js** (IndexedDB) + **Zod** para validación y migración de expedientes
- **@react-pdf/renderer** para reportes ejecutivos Carta vertical con gráficas vectoriales SVG nativas
- **Lucide React** para iconografía consistente
- **Vitest** + **Playwright** para pruebas unitarias y de navegador E2E

## Instalación y ejecución local

```bash
npm install
npm run dev
```

## Scripts disponibles

- `npm run dev`: Inicia servidor local de desarrollo.
- `npm run typecheck`: Ejecuta verificación estricta de TypeScript (`tsc -b --noEmit`).
- `npm run test:run`: Ejecuta pruebas unitarias y de sincronización con Vitest.
- `npm run test:e2e`: Ejecuta pruebas end-to-end con Playwright sobre la compilación previa.
- `npm run build`: Valida TypeScript, compila producción en `dist/` y genera `404.html`.
- `npm run deploy`: Compila y despliega `dist/` a la rama `gh-pages` de GitHub Pages.

## Documentación complementaria

- [CONFIGURACION_GOOGLE.md](./CONFIGURACION_GOOGLE.md) — Guía paso a paso para activar Google Identity Services, Google Apps Script, Google Drive y Google Sheets.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Arquitectura técnica, sincronización en tres niveles, modelo de datos y seguridad.
- [LABORATORIOS.md](./LABORATORIOS.md) — Mapa curricular, fórmulas, rúbrica y guía de nuevos laboratorios.
- [AGENTS.md](./AGENTS.md) — Lineamientos para futuros agentes de desarrollo.
- [CHANGELOG.md](./CHANGELOG.md) — Historial de versiones (etiqueta recuperable `v1.0.0-local-only` disponible en Git).
