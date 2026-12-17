# CHANGELOG

## [1.1.0] - 2026-12-17

### Agregado
- **Autenticación con Google Identity Services (`CONTINUAR CON GOOGLE`)**: vista `/acceso`, modal rápido desde el encabezado y validación en servidor de perfiles `ESTUDIANTE` y `PROFESOR` (`mauriciovelazquez@espacio3i.com`) con aviso obligatorio de privacidad antes de sincronizar.
- **Backend independiente en Google Apps Script (`backend/apps-script/`)**: proyecto `Kino Consulting Lab - Backend` separado de Google Classroom, con creación automática sin duplicados de `Kino Consulting Lab` (`Base de datos de laboratorios`, `Seguimiento académico`, `Expedientes/<Estudiante>/Historial de versiones`) dentro de la carpeta privada del profesor (`1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf`).
- **Almacenamiento automático en tres niveles**: Nivel 1 en `IndexedDB`, Nivel 2 en `Google Drive` (por etapa, cada 60 s con cambios pendientes, al guardar y salir, al reconectar internet y al finalizar laboratorio) con deduplicación por huella de contenido, y Nivel 3 mediante respaldo JSON manual.
- **Recuperación multi-dispositivo y resolución de conflictos**: restauración automática en navegadores limpios, aislamiento entre estudiantes en equipos compartidos y comparador interactivo de fechas con respaldo local y en `Historial de versiones` antes de reemplazar datos.
- **Entrega automática de evidencia PDF al finalizar**: generación del PDF ejecutivo, carga automática de `Laboratorio 01.pdf` y `Expediente de consultoría.json` a Drive, actualización de `Seguimiento académico - Kino Consulting Lab` en Google Sheets (con protección contra inyección de fórmulas) y mensaje de confirmación exclusivo tras verificación del servidor.
- **Panel Docente (`/#/panel-docente`)**: 6 indicadores ejecutivos, filtros por estudiante/laboratorio/estado, gestión de correos autorizados e inspector individual de respuestas, matrices, indicadores, PDF y entregas históricas.
- **Guía paso a paso `CONFIGURACION_GOOGLE.md`** y etiqueta Git recuperable `v1.0.0-local-only` de la versión anterior.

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
