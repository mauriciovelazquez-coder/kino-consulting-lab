import type { LabStatus } from '../types/dossier';

export interface LabDefinition {
  id: string;
  number: number;
  code: string;
  shortTitle: string;
  title: string;
  isProvisionalTitle: boolean;
  enabled: boolean;
  defaultStatus: LabStatus;
  durationMinutes: number;
  weightPercent: number;
  modality: string;
  deliverable: string;
  objective: string;
  route: string;
  linkedDeliveryId?: string;
}

/**
 * Configuración central de los siete laboratorios de la materia.
 * Los nombres del 02 al 07 son provisionales y pueden editarse directamente aquí
 * sin alterar la estructura de expedientes existentes.
 */
export const LABS_CONFIG: LabDefinition[] = [
  {
    id: 'lab-01',
    number: 1,
    code: '01',
    shortTitle: 'Competencia, productividad y competitividad',
    title: 'Identificación de un reto de competitividad organizacional',
    isProvisionalTitle: false,
    enabled: true,
    defaultStatus: 'disponible',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Reporte ejecutivo de consultoría en PDF',
    objective:
      'Identificar y priorizar un reto de competitividad de una organización real, mediante el análisis de su entorno, sus capacidades productivas y su propuesta de valor, estableciendo indicadores preliminares para su diagnóstico.',
    route: '/laboratorios/lab-01',
    linkedDeliveryId: 'entrega-1',
  },
  {
    id: 'lab-02',
    number: 2,
    code: '02',
    shortTitle: 'Transformación de paradigmas y valor competitivo',
    title: 'Transformación de paradigmas y generación de valor competitivo',
    isProvisionalTitle: false,
    enabled: true,
    defaultStatus: 'disponible',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Reporte ejecutivo de consultoría en PDF (entrega completa = 5%)',
    objective:
      'Identificar los paradigmas que limitan la competitividad de una organización, explorar alternativas para cuestionarlos y estimar el valor potencial que una intervención de consultoría podría generar para la empresa y sus clientes.',
    route: '/laboratorios/lab-02',
    linkedDeliveryId: 'entrega-1',
  },
  {
    id: 'lab-03',
    number: 3,
    code: '03',
    shortTitle: 'Nuevos conceptos del trabajo',
    title: 'Nuevos conceptos del trabajo (provisional)',
    isProvisionalTitle: true,
    enabled: false,
    defaultStatus: 'proximamente',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Diagnóstico de diseño del trabajo y talento',
    objective:
      'Módulo reservado para la Sesión 03. Se habilitará en una actualización posterior manteniendo intacto tu expediente.',
    route: '/laboratorios',
  },
  {
    id: 'lab-04',
    number: 4,
    code: '04',
    shortTitle: 'Procesos de negocio',
    title: 'Procesos de negocio (provisional)',
    isProvisionalTitle: true,
    enabled: false,
    defaultStatus: 'proximamente',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Mapeo y análisis de proceso crítico',
    objective:
      'Módulo reservado para la Sesión 04. Se habilitará en una actualización posterior manteniendo intacto tu expediente.',
    route: '/laboratorios',
  },
  {
    id: 'lab-05',
    number: 5,
    code: '05',
    shortTitle: 'Consultoría y cambio organizacional',
    title: 'Consultoría y cambio organizacional (provisional)',
    isProvisionalTitle: true,
    enabled: false,
    defaultStatus: 'proximamente',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Estrategia de gestión del cambio e intervención',
    objective:
      'Módulo reservado para la Sesión 05. Se habilitará en una actualización posterior manteniendo intacto tu expediente.',
    route: '/laboratorios',
  },
  {
    id: 'lab-06',
    number: 6,
    code: '06',
    shortTitle: 'Posicionamiento y aprendizaje continuo',
    title: 'Posicionamiento y aprendizaje continuo (provisional)',
    isProvisionalTitle: true,
    enabled: false,
    defaultStatus: 'proximamente',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Comparativa de propuesta de valor y plan de aprendizaje continuo',
    objective:
      'Módulo reservado para la Sesión 06. Se habilitará en una actualización posterior manteniendo intacto tu expediente.',
    route: '/laboratorios',
  },
  {
    id: 'lab-07',
    number: 7,
    code: '07',
    shortTitle: 'Evaluación de resultados de la intervención',
    title: 'Evaluación de resultados de la intervención (provisional)',
    isProvisionalTitle: true,
    enabled: false,
    defaultStatus: 'proximamente',
    durationMinutes: 35,
    weightPercent: 5,
    modality: 'Individual, práctica guiada',
    deliverable: 'Informe comparativo de resultados frente a línea base',
    objective:
      'Módulo reservado para la Sesión 07. Se habilitará en una actualización posterior manteniendo intacto tu expediente.',
    route: '/laboratorios',
  },
];

export interface LabStageConfig {
  stageNumber: 1 | 2 | 3 | 4 | 5 | 6;
  shortName: string;
  title: string;
  recommendedMinutes: number;
  detonatingQuestion: string;
}

export const LAB01_STAGES: LabStageConfig[] = [
  {
    stageNumber: 1,
    shortName: 'Conoce tu organización',
    title: 'Etapa 01 — Conoce tu organización',
    recommendedMinutes: 4,
    detonatingQuestion: '¿Cómo genera valor tu organización?',
  },
  {
    stageNumber: 2,
    shortName: 'Posición competitiva',
    title: 'Etapa 02 — Posición competitiva',
    recommendedMinutes: 6,
    detonatingQuestion: '¿Qué tan productiva y competitiva es tu organización?',
  },
  {
    stageNumber: 3,
    shortName: 'Tendencias del entorno',
    title: 'Etapa 03 — Tendencias del entorno',
    recommendedMinutes: 5,
    detonatingQuestion: '¿Qué está cambiando fuera de tu organización?',
  },
  {
    stageNumber: 4,
    shortName: 'Identificación de problemas',
    title: 'Etapa 04 — Identificación de problemas',
    recommendedMinutes: 6,
    detonatingQuestion: '¿Qué está impidiendo que tu organización genere mayor valor?',
  },
  {
    stageNumber: 5,
    shortName: 'Priorización del reto',
    title: 'Etapa 05 — Priorización del reto',
    recommendedMinutes: 6,
    detonatingQuestion: '¿Qué problema merece una intervención de consultoría?',
  },
  {
    stageNumber: 6,
    shortName: 'Reto de consultoría',
    title: 'Etapa 06 — Reto de consultoría',
    recommendedMinutes: 8,
    detonatingQuestion: '¿Cómo demostrarías que existe el problema y que posteriormente ha mejorado?',
  },
];

export const COMPETITIVENESS_OFFICIAL_DEFINITION =
  'La capacidad de una empresa de ofrecer características diferenciadoras y valoradas por sus clientes, que hacen que la elijan frente a otras alternativas.';

export interface Lab02StageConfig {
  stageNumber: 1 | 2 | 3 | 4 | 5;
  shortName: string;
  title: string;
  recommendedMinutes: number;
  detonatingQuestion: string;
}

export const LAB02_STAGES: Lab02StageConfig[] = [
  {
    stageNumber: 1,
    shortName: 'Reto competitivo',
    title: 'Etapa 01 — El reto competitivo de la empresa',
    recommendedMinutes: 5,
    detonatingQuestion:
      '¿Cómo afecta el problema identificado a las características que los clientes valoran de la empresa?',
  },
  {
    stageNumber: 2,
    shortName: 'Paradigmas actuales',
    title: 'Etapa 02 — Identificación de los paradigmas',
    recommendedMinutes: 7,
    detonatingQuestion:
      '¿Qué supuestos o formas tradicionales de trabajar limitan hoy la competitividad?',
  },
  {
    stageNumber: 3,
    shortName: 'Nuevos paradigmas',
    title: 'Etapa 03 — Exploración de nuevos paradigmas',
    recommendedMinutes: 10,
    detonatingQuestion:
      '¿Qué oportunidades abren los enfoques de la Unidad 2 para transformar estos paradigmas?',
  },
  {
    stageNumber: 4,
    shortName: 'Valor potencial',
    title: 'Etapa 04 — Estimación del valor potencial',
    recommendedMinutes: 8,
    detonatingQuestion:
      '¿Qué valor para el cliente, competitivo y económico podría generar la transformación?',
  },
  {
    stageNumber: 5,
    shortName: 'Oportunidad de consultoría',
    title: 'Etapa 05 — Formulación de la oportunidad de consultoría',
    recommendedMinutes: 5,
    detonatingQuestion:
      '¿Cómo comunicar la oportunidad de consultoría en lenguaje de valor y responsabilidad profesional?',
  },
];
