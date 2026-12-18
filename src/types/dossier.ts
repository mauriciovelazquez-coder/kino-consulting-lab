export type OrganizationType =
  | 'Empresa privada'
  | 'Institución educativa'
  | 'Organización gubernamental'
  | 'Organización de la sociedad civil'
  | 'Empresa familiar'
  | 'Otro'
  | '';

export type CollaboratorRange =
  | '1 a 10'
  | '11 a 50'
  | '51 a 250'
  | '251 a 500'
  | 'Más de 500'
  | 'Sin información disponible'
  | '';

export interface OrganizationProfile {
  studentName: string;
  organizationName: string;
  sector: string;
  organizationType: OrganizationType;
  city: string;
  state: string;
  collaboratorsRange: CollaboratorRange;
  productsServices: string;
  customersUsers: string;
  competitors: string;
  valueProposal: string;
  generalDescription: string;
}

export type LabStatus = 'disponible' | 'en_progreso' | 'completado' | 'proximamente';

export type RatingValue = 1 | 2 | 3 | 4 | 5;
export type PositioningAnswer = RatingValue | 'insufficient' | null;

export interface PositioningCriteriaState {
  prod_resources: PositioningAnswer;
  prod_processes: PositioningAnswer;
  prod_technology: PositioningAnswer;
  prod_timeCost: PositioningAnswer;
  prod_errorReduction: PositioningAnswer;
  comp_differentiation: PositioningAnswer;
  comp_attraction: PositioningAnswer;
  comp_retention: PositioningAnswer;
  comp_adaptation: PositioningAnswer;
  comp_innovation: PositioningAnswer;
}

export type QuadrantName =
  | 'Diferenciación con ineficiencias'
  | 'Excelencia competitiva'
  | 'Vulnerabilidad organizacional'
  | 'Eficiencia sin diferenciación';

export interface PositioningCalculated {
  productivityEvaluatedCount: number;
  competitivenessEvaluatedCount: number;
  productivityAverage: number | null;
  competitivenessAverage: number | null;
  isValidForClassification: boolean;
  quadrant: QuadrantName | null;
  interpretation: string;
  preliminaryRecommendation: string;
}

export type TrendId =
  | 'ia_automatizacion'
  | 'cadenas_globales'
  | 'mercado_laboral'
  | 'sostenibilidad'
  | 'economia_datos'
  | 'nuevo_consumidor';

export type TrendClassification = 'oportunidad' | 'amenaza' | 'ambas' | null;

export interface TrendInputItem {
  id: TrendId;
  name: string;
  impact: RatingValue | null;
  probability: RatingValue | null;
  classification: TrendClassification;
  comment: string;
}

export type ExposureLevel = 'Baja' | 'Moderada' | 'Alta' | 'Muy alta';

export interface TrendCalculatedItem extends TrendInputItem {
  exposure: number | null;
  exposureLevel: ExposureLevel | null;
}

export interface TrendsCalculated {
  items: TrendCalculatedItem[];
  sortedItems: TrendCalculatedItem[];
  topThreatIds: TrendId[];
  topOpportunityIds: TrendId[];
  maxThreatExposure: number | null;
  maxOpportunityExposure: number | null;
}

export type ProblemEvidenceStatus = 'disponible' | 'pendiente';

export interface OrganizationalProblem {
  id: 'problem-1' | 'problem-2' | 'problem-3';
  name: string;
  area: string;
  description: string;
  symptom: string;
  possibleCause: string;
  consequence: string;
  evidence: string;
  evidenceStatus: ProblemEvidenceStatus;
  relatedTrendId: TrendId | 'ninguna';
}

export interface PrioritizationScores {
  competitiveness: RatingValue | null;
  economic: RatingValue | null;
  urgency: RatingValue | null;
  feasibility: RatingValue | null;
  information: RatingValue | null;
}

export interface PrioritizedProblemResult {
  problemId: 'problem-1' | 'problem-2' | 'problem-3';
  problemName: string;
  scores: PrioritizationScores;
  isComplete: boolean;
  weightedScore: number | null;
  rank: number | null;
  isRecommended: boolean;
  isTiedTop: boolean;
}

export interface PrioritizationCalculated {
  rows: PrioritizedProblemResult[];
  recommendedIds: Array<'problem-1' | 'problem-2' | 'problem-3'>;
  hasTieAtTop: boolean;
}

export type ImprovementDirection = 'aumentar' | 'disminuir' | 'mantener_intervalo';

export interface PreliminaryIndicator {
  id: 'ind-1' | 'ind-2' | 'ind-3';
  name: string;
  definition: string;
  formula: string;
  unit: string;
  isCurrentValuePending: boolean;
  currentValue: number | null;
  howToObtain: string;
  direction: ImprovementDirection;
  targetValue: number | null;
  targetMin: number | null;
  targetMax: number | null;
  source: string;
  frequency: string;
  responsible: string;
}

export interface IndicatorGapResult {
  status: 'calculated' | 'pending' | 'zero_baseline' | 'within_range' | 'incomplete';
  absoluteDiff: number | null;
  percentage: number | null;
  label: string;
  directionLabel: string;
}

export interface Lab01Data {
  currentStage: 1 | 2 | 3 | 4 | 5 | 6 | 7; // 7 representa la pantalla final de resumen y evidencia
  completed: boolean;
  completedAt: string | null;
  timerSecondsElapsed: number;
  stage01: {
    confirmed: boolean;
  };
  stage02: {
    criteria: PositioningCriteriaState;
    productivityJustification: string;
    competitivenessJustification: string;
  };
  stage03: {
    trends: TrendInputItem[];
    selectedMainThreat: TrendId | 'NONE' | '';
    selectedMainOpportunity: TrendId | 'NONE' | '';
    impactExplanation: string;
  };
  stage04: {
    problems: [OrganizationalProblem, OrganizationalProblem, OrganizationalProblem];
  };
  stage05: {
    scoresByProblem: {
      'problem-1': PrioritizationScores;
      'problem-2': PrioritizationScores;
      'problem-3': PrioritizationScores;
    };
    selectedProblemId: 'problem-1' | 'problem-2' | 'problem-3' | '';
    selectionJustification: string;
  };
  stage06: {
    indicators: [PreliminaryIndicator, PreliminaryIndicator, PreliminaryIndicator];
    executiveStatement: string;
    reflectionLearning: string;
    reflectionPendingInfo: string;
  };
  calculated: {
    positioning: PositioningCalculated;
    trends: TrendsCalculated;
    prioritization: PrioritizationCalculated;
    indicatorGaps: [IndicatorGapResult, IndicatorGapResult, IndicatorGapResult];
    progressPercent: number;
  };
}

export interface DossierRecord {
  id: 'primary' | 'demo';
  schemaVersion: number;
  projectTitle: string;
  createdAt: string;
  updatedAt: string;
  completedLabIds: string[];
  organizationProfile: OrganizationProfile;
  labs: {
    lab01: Lab01Data;
    additionalLabs: Record<string, unknown>;
  };
}

export interface ExportedDossierFile {
  app: 'kino-consulting-lab';
  schemaVersion: number;
  exportedAt: string;
  projectTitle: string;
  createdAt: string;
  updatedAt: string;
  completedLabIds: string[];
  organizationProfile: OrganizationProfile;
  labs: {
    lab01: Lab01Data;
    additionalLabs: Record<string, unknown>;
  };
}

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

/* ==================== LABORATORIO 02 ==================== */

export type CompetitiveAttribute =
  | 'Calidad'
  | 'Precio'
  | 'Rapidez'
  | 'Confiabilidad'
  | 'Innovación'
  | 'Servicio'
  | 'Flexibilidad'
  | 'Personalización';

export type EvidenceClassification = 'hecho_comprobado' | 'supuesto_pendiente';

export interface ParadigmRow {
  id: 'paradigm-1' | 'paradigm-2';
  currentParadigm: string;
  whyItExists: string;
  competitiveConsequence: string;
  evidenceClassification: EvidenceClassification;
  availableEvidence: string;
  howToVerify: string;
}

export type Unit2PerspectiveId = 'calidad' | 'reingenieria' | 'geo_sui' | 'bioinformacion';

export interface PerspectiveExplorationItem {
  id: Unit2PerspectiveId;
  opportunity: string;
  notApplicable: boolean;
  notApplicableJustification: string;
}

export interface PriorityAlternativeRow {
  id: 'alt-1' | 'alt-2';
  sourcePerspectiveId: Unit2PerspectiveId | '';
  alternative: string;
  paradigmTransformed: string;
  competitiveAttribute: CompetitiveAttribute | '';
  potentialBenefit: string;
}

export type EconomicBenefitType =
  | 'reduccion_costos'
  | 'liberacion_tiempo'
  | 'incremento_ingresos'
  | '';

export type ValueImprovementDirection = 'disminuir' | 'aumentar';

export interface EconomicValueCalculation {
  status: 'calculated' | 'pending_baseline' | 'incomplete' | 'invalid_direction';
  estimatedImprovementPerPeriod: number | null;
  valuePerPeriod: number | null;
  totalPotentialValue: number | null;
  summaryLabel: string;
}

export interface Lab02Data {
  currentStage: 1 | 2 | 3 | 4 | 5 | 6; // 6 representa la pantalla final de resumen y evidencia
  completed: boolean;
  completedAt: string | null;
  timerSecondsElapsed: number;
  stage01: {
    syncedFromLab01: boolean;
    companyName: string;
    interventionArea: string;
    identifiedNeed: string;
    affectedCustomers: string;
    competitiveAttributes: CompetitiveAttribute[];
    associatedIndicatorId: 'ind-1' | 'ind-2' | 'ind-3' | 'manual' | '';
    associatedIndicatorName: string;
    problemImpactOnCustomerValue: string;
  };
  stage02: {
    paradigms: [ParadigmRow, ParadigmRow];
  };
  stage03: {
    perspectives: [
      PerspectiveExplorationItem,
      PerspectiveExplorationItem,
      PerspectiveExplorationItem,
      PerspectiveExplorationItem,
    ];
    priorityAlternatives: [PriorityAlternativeRow, PriorityAlternativeRow];
  };
  stage04: {
    customerValue: string;
    competitiveValue: string;
    economicValueDescription: string;
    indicatorName: string;
    indicatorUnit: string;
    isBaselinePending: boolean;
    baselinePendingPlan: string;
    currentSituation: number | null;
    proposedTarget: number | null;
    direction: ValueImprovementDirection;
    targetDate: string;
    benefitType: EconomicBenefitType;
    unitEconomicValue: number | null;
    unitEconomicLabel: string;
    periodCount: number | null;
    periodUnit: string;
    pendingAssumptions: string;
  };
  stage05: {
    executiveOpportunityStatement: string;
    infoToValidateWithClient: string;
    aspectsForProposal: string;
    professionalResponsibility: string;
  };
  calculated: {
    economicValue: EconomicValueCalculation;
    progressPercent: number;
  };
}
