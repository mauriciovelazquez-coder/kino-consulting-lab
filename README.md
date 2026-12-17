# Kino Consulting Lab

**Laboratorio de Consultoría Organizacional — Universidad Kino**  
Plataforma educativa interactiva para la materia *Nuevos Paradigmas y Modelos para la Competitividad* de la Maestría en Desarrollo Humano y Organizacional, impartida por el **MC Carlos Mauricio Velázquez Camargo**.

## Propósito académico

La aplicación acompaña al estudiante de posgrado durante siete sesiones prácticas de consultoría organizacional aplicada a una organización real (o bajo seudónimo autorizado). Cada laboratorio representa **5%** de la calificación final (35% total) y construye progresivamente los insumos del **Proyecto Final de Consultoría** (65% total en cuatro entregas).

### Alcance actual (v1.0.0)

- **Expediente transversal `Mi organización`**: reutilizable en todos los laboratorios con aviso explícito de confidencialidad.
- **Laboratorio 01 completo**: *Identificación de un reto de competitividad organizacional* (asistente guiado de 6 etapas, cronómetro opcional pausable de 35 minutos sin bloqueo, gráficas dinámicas y generación de reporte ejecutivo en PDF vectorial en el navegador).
- **Arquitectura extensible para Laboratorios 02 al 07**: visibles, con títulos provisionales configurables y bloqueados hasta su habilitación sin pérdida de expedientes previos.
- **Modo demostración aislado**: organización educativa ficticia resuelta de principio a fin, separada del expediente real del estudiante.
- **Privacidad total y funcionamiento sin servidor**: persistencia local en IndexedDB (`Dexie.js`), exportación/importación JSON validada con `Zod`, cero analítica o telemetría de terceros.

## Tecnologías utilizadas

- **React 19** + **TypeScript** (configuración estricta) + **Vite 8** (`base: '/kino-consulting-lab/'`)
- **Tailwind CSS v4** con paleta institucional y fuentes locales (`Barlow` y `Source Sans 3`)
- **React Router DOM (`HashRouter`)** compatible con GitHub Pages sin errores 404 al recargar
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
- `npm run test:run`: Ejecuta pruebas unitarias con Vitest.
- `npm run test:e2e`: Ejecuta pruebas end-to-end con Playwright sobre la compilación previa.
- `npm run build`: Valida TypeScript, compila producción en `dist/` y genera `404.html`.

## Despliegue en GitHub Pages

Puedes publicar el sitio estático compilado en GitHub Pages de dos formas:

1. **Publicación directa a la rama `gh-pages` (`npm run deploy`)**: ejecuta `scripts/deploy-gh-pages.mjs`, compila `dist/` y actualiza la rama `gh-pages` sin requerir permisos adicionales de workflows.
2. **GitHub Actions (opcional si tu token tiene permiso `workflow`)**: copia `docs/github-actions-deploy.yml` a `.github/workflows/deploy.yml` para automatizar el flujo en cada push a `main`:
   - `npm ci`
   - `npm run typecheck`
   - `npm run test:run`
   - `npm run test:e2e`
   - `npm run build`
   - Publicación mediante `actions/deploy-pages`.

## Documentación complementaria

- [ARCHITECTURE.md](./ARCHITECTURE.md) — Arquitectura técnica, modelo de datos y privacidad.
- [LABORATORIOS.md](./LABORATORIOS.md) — Mapa curricular, fórmulas, rúbrica y guía de nuevos laboratorios.
- [AGENTS.md](./AGENTS.md) — Lineamientos para futuros agentes de desarrollo.
- [CHANGELOG.md](./CHANGELOG.md) — Historial de versiones.
