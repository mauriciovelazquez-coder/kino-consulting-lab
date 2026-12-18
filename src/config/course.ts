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
  linkedLabIds?: string[];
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
  // Fecha confirmada conforme al calendario oficial MDHyO 2025-2027.
  entrega4DateLabel: '19 de febrero de 2027 (18:30 a 21:00 h)',
} as const;

export const PROJECT_DELIVERIES: ProjectDeliveryConfig[] = [
  {
    id: 'entrega-1',
    number: 1,
    title: 'Entrega 1: Presentación de la propuesta',
    description:
      'Presentación de la propuesta de consultoría basada en valor: organización cliente, posicionamiento competitivo, reto priorizado, paradigmas limitantes, valor potencial estimado e indicadores preliminares (vinculada a los Laboratorios 01 y 02).',
    weightPercent: 15,
    dateLabel: '7 de enero de 2027',
    isoDate: '2027-01-07',
    linkedLabId: 'lab-01',
    linkedLabIds: ['lab-01', 'lab-02'],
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
    title: 'Entrega 3: Diseño de la intervención y evaluación de resultados',
    description:
      'Diseño detallado del plan de intervención (actividades, responsables, recursos y plazos), gestión del cambio organizacional, línea base, metas y método de evaluación de resultados.',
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
    isoDate: '2027-02-19',
    isDateConfigurable: false,
  },
];
