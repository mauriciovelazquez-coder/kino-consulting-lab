export interface ProjectDeliveryConfig {
  id: 'entrega-1' | 'entrega-2' | 'entrega-3' | 'entrega-4';
  number: number;
  title: string;
  description: string;
  weightPercent: number;
  dateLabel: string;
  isoDate?: string;
  isDateConfigurable?: boolean;
  linkedLabId?: string;
}

export const COURSE_CONFIG = {
  appName: 'Kino Consulting Lab',
  appSubtitle: 'Laboratorio de Consultoría Organizacional',
  institution: 'Universidad Kino',
  program: 'Maestría en Desarrollo Humano y Organizacional',
  courseName: 'Nuevos Paradigmas y Modelos para la Competitividad',
  professor: 'MC Carlos Mauricio Velázquez Camargo',
  language: 'es-MX',
  evaluation: {
    labsTotalPercent: 35,
    labCount: 7,
    perLabPercent: 5,
    finalProjectPercent: 65,
  },
  // Modifica `entrega4DateLabel` cuando el calendario escolar confirme el viernes de presentación final.
  entrega4DateLabel: 'Viernes de presentación final en clase (fecha por confirmar)',
} as const;

export const PROJECT_DELIVERIES: ProjectDeliveryConfig[] = [
  {
    id: 'entrega-1',
    number: 1,
    title: 'Entrega 1: Presentación de la propuesta',
    description:
      'Definición de la organización cliente, posicionamiento competitivo preliminar, problema priorizado, indicadores iniciales y planteamiento ejecutivo del diagnóstico.',
    weightPercent: 15,
    dateLabel: '7 de enero de 2027',
    isoDate: '2027-01-07',
    linkedLabId: 'lab-01',
  },
  {
    id: 'entrega-2',
    number: 2,
    title: 'Entrega 2: Diagnóstico, alternativas, costo-beneficio y ROI',
    description:
      'Diagnóstico organizacional fundamentado con evidencia, diseño de alternativas de intervención, análisis costo-beneficio y cálculo del retorno sobre la inversión (ROI) de cada alternativa.',
    weightPercent: 15,
    dateLabel: '21 de enero de 2027',
    isoDate: '2027-01-21',
  },
  {
    id: 'entrega-3',
    number: 3,
    title: 'Entrega 3: Implementación de la intervención',
    description:
      'Ejecución documentada del plan de intervención, gestión del cambio organizacional, seguimiento de hitos y registro de avances en indicadores.',
    weightPercent: 15,
    dateLabel: '4 de febrero de 2027',
    isoDate: '2027-02-04',
  },
  {
    id: 'entrega-4',
    number: 4,
    title: 'Entrega 4: Documento final y presentación oral de resultados',
    description:
      'Informe ejecutivo integral de consultoría, evaluación de resultados obtenidos frente a línea base y exposición oral ante sínodo académico.',
    weightPercent: 20,
    dateLabel: COURSE_CONFIG.entrega4DateLabel,
    isDateConfigurable: true,
  },
];
