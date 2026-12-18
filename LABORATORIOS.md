# Guía Curricular y Especificación de Laboratorios

## 1. Estructura Académica de la Materia

- **Institución**: Universidad Kino
- **Programa**: Maestría en Desarrollo Humano y Organizacional
- **Materia**: Nuevos Paradigmas y Modelos para la Competitividad
- **Profesor**: MC Carlos Mauricio Velázquez Camargo

### Esquema de Evaluación

- **Siete laboratorios de consultoría (35%)**: 5% cada laboratorio.
- **Proyecto final de consultoría (65%)**:
  - **Entrega 1 (15% — 7 de enero de 2027)**: Presentación de la propuesta (vinculada directamente al resultado del Laboratorio 01).
  - **Entrega 2 (15% — 21 de enero de 2027)**: Diagnóstico, alternativas de intervención, análisis costo-beneficio y ROI de cada alternativa.
  - **Entrega 3 (15% — 4 de febrero de 2027)**: Diseño de la intervención y evaluación de resultados.
  - **Entrega 4 (20% — 19 de febrero de 2027)**: Documento final y presentación oral de resultados.

## 2. Catálogo de Laboratorios

| Código | Nombre (02–07 provisionales en `src/config/labs.ts`) | Estado en v1.0.0 |
| :---: | :--- | :--- |
| 01 | Competencia, productividad y competitividad | **Habilitado (completo)** |
| 02 | Paradigmas organizacionales | Próximamente (bloqueado) |
| 03 | Nuevos conceptos del trabajo | Próximamente (bloqueado) |
| 04 | Procesos de negocio | Próximamente (bloqueado) |
| 05 | Consultoría y cambio organizacional | Próximamente (bloqueado) |
| 06 | Posicionamiento y aprendizaje continuo | Próximamente (bloqueado) |
| 07 | Evaluación de resultados de la intervención | Próximamente (bloqueado) |

## 3. Fórmulas y Reglas del Laboratorio 01

### Etapa 02 — Posición Competitiva
- Se evalúan 5 criterios de Productividad y 5 de Competitividad en escala `1..5` o `Sin información suficiente` (excluida del promedio, jamás vale 0).
- Mínimo 3 respuestas numéricas por dimensión para clasificar.
- Punto de corte pedagógico sin redondeo previo: **`3.5`** (`>= 3.5` es rango alto).
  - `Prod < 3.5 && Comp >= 3.5`: **Diferenciación con ineficiencias**
  - `Prod >= 3.5 && Comp >= 3.5`: **Excelencia competitiva**
  - `Prod < 3.5 && Comp < 3.5`: **Vulnerabilidad organizacional**
  - `Prod >= 3.5 && Comp < 3.5`: **Eficiencia sin diferenciación**

### Etapa 03 — Tendencias del Entorno (horizonte 24 meses)
- `Exposición = Impacto × Probabilidad` (`1..25`).
- Clasificación: `1–5` Baja · `6–10` Moderada · `11–15` Alta · `16–25` Muy alta.
- Se conservan empates y se permite indicar ausencia de amenazas u oportunidades cuando ninguna tendencia tenga esa clasificación.

### Etapa 05 — Matriz de Priorización Ponderada
- Criterios: Competitividad `30%`, Económico `25%`, Urgencia `15%`, Viabilidad `15%`, Información `15%`.
- `Resultado = C×0.30 + E×0.25 + U×0.15 + V×0.15 + I×0.15` (mostrado a 2 decimales).
- En empates de primer lugar se conserva el rango compartido y se solicita decisión razonada.

### Etapa 06 — Indicadores Preliminares
- Soporta tres sentidos: `Aumentar`, `Disminuir` y `Mantener dentro de un intervalo`.
- Permite marcar **Valor actual pendiente de determinar** exigiendo plan de obtención.
- Si `valorActual === 0`, muestra únicamente la diferencia absoluta para evitar división entre cero.

### Rúbrica de Evaluación (100 puntos = 5% final)
- Aplicación de conceptos: 20 pts
- Análisis de tendencias: 20 pts
- Identificación de problemas: 20 pts
- Priorización y justificación: 20 pts
- Pertinencia de indicadores: 20 pts  
*(La evaluación académica la realiza el profesor; el avance de completitud en la plataforma no equivale a calificación).*

## 4. Cómo agregar el Laboratorio 02 (y posteriores)

1. Actualizar el título definitivo y activar `enabled: true`, `isProvisionalTitle: false`, `defaultStatus: 'disponible'` y `route: '/laboratorios/lab-02'` en `src/config/labs.ts`.
2. Definir el contrato TypeScript `Lab02Data` en `src/types/dossier.ts` y su esquema Zod en `src/domain/schemas.ts`, almacenándolo bajo `labs.additionalLabs['lab-02']` (o incrementando `CURRENT_SCHEMA_VERSION` en `src/domain/migrations.ts` manteniendo retrocompatibilidad con `v1`).
3. Reutilizar `organizationProfile` y los resultados de `labs.lab01` desde `useDossier()`.
4. Crear los componentes en `src/components/lab02/`, la página en `src/pages/Lab02Page.tsx` y registrar su ruta en `src/App.tsx`.
5. Añadir pruebas unitarias en `src/test/` y E2E en `e2e/` antes de publicar.
