export interface RubricCriterion {
  id: string;
  criterion: string;
  maxPoints: number;
  description: string;
}

export const LAB01_RUBRIC: RubricCriterion[] = [
  {
    id: 'conceptos',
    criterion: 'Aplicación de conceptos',
    maxPoints: 20,
    description:
      'Precisión al describir la propuesta de valor y sustentar la evaluación de productividad y competitividad con argumentos organizacionales coherentes.',
  },
  {
    id: 'tendencias',
    criterion: 'Análisis de tendencias',
    maxPoints: 20,
    description:
      'Valoración fundamentada de impacto y probabilidad de las seis tendencias en un horizonte de 24 meses, identificando amenazas y oportunidades relevantes.',
  },
  {
    id: 'problemas',
    criterion: 'Identificación de problemas',
    maxPoints: 20,
    description:
      'Formulación de tres problemas organizacionales observables (evitando redactar ausencia de soluciones), diferenciando hechos de hipótesis y señalando evidencia.',
  },
  {
    id: 'priorizacion',
    criterion: 'Priorización y justificación',
    maxPoints: 20,
    description:
      'Aplicación consistente de la matriz ponderada y justificación sólida de la selección del reto de consultoría con perspectiva organizacional.',
  },
  {
    id: 'indicadores',
    criterion: 'Pertinencia de indicadores',
    maxPoints: 20,
    description:
      'Diseño de tres indicadores con fórmula verificable, unidad, sentido de mejora, fuente de datos, línea base o plan realista de obtención, y planteamiento ejecutivo claro.',
  },
];

export const LAB01_RUBRIC_TOTAL = 100;
