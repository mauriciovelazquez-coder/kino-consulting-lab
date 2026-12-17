# CHANGELOG

## [1.0.0] - 2026-12-16

### Agregado
- Arquitectura completa de **Kino Consulting Lab** para la materia *Nuevos Paradigmas y Modelos para la Competitividad* (Universidad Kino).
- Navegación principal colapsable con 8 secciones (`Inicio`, `Mi organización`, `Laboratorios`, `Proyecto de consultoría`, `Indicadores`, `Evidencias`, `Mi expediente`, `Ayuda`) y barra superior con estado de guardado y respaldo rápido.
- Expediente general reutilizable en `Mi organización` con aviso de confidencialidad.
- Implementación completa del **Laboratorio 01 — Identificación de un reto de competitividad organizacional** con asistente guiado de 6 etapas, cronómetro opcional pausable de 35 minutos sin bloqueo, ejemplos desplegables y retroalimentación basada en reglas.
- Gráficas interactivas con Recharts (Matriz de 4 cuadrantes, exposición de tendencias y comparativa de priorización).
- Generación nativa en navegador de Reporte Ejecutivo en PDF tamaño Carta con `@react-pdf/renderer`, fuentes locales `Barlow` y `Source Sans 3` y gráficos vectoriales `<Svg>`.
- Persistencia automática en IndexedDB con `Dexie.js`, exportación/importación JSON validada con `Zod`, sistema de migraciones y Modo Demostración aislado.
- Estructura visible y preparada (bloqueada) para Laboratorios 02 al 07 y seguimiento de las 4 entregas del Proyecto Final de Consultoría.
- Suite de pruebas unitarias (Vitest) y E2E (Playwright) más flujo de despliegue en GitHub Pages vía GitHub Actions.
