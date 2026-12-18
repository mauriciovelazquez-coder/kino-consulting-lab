import type {
  DossierRecord,
  ExposureLevel,
  IndicatorGapResult,
  Lab01Data,
  OrganizationProfile,
  PositioningAnswer,
  PositioningCalculated,
  PositioningCriteriaState,
  PreliminaryIndicator,
  PrioritizationCalculated,
  PrioritizedProblemResult,
  PrioritizationScores,
  QuadrantName,
  TrendCalculatedItem,
  TrendId,
  TrendInputItem,
  TrendsCalculated,
} from '../types/dossier';
import { countWords } from '../utils/formatters';
import { recalculateLab02 } from './lab02';

export const PRODUCTIVITY_CRITERIA = [
  { key: 'prod_resources', number: 1, label: 'Utilización eficiente de los recursos' },
  { key: 'prod_processes', number: 2, label: 'Estandarización de los procesos' },
  { key: 'prod_technology', number: 3, label: 'Aprovechamiento de la tecnología' },
  { key: 'prod_timeCost', number: 4, label: 'Cumplimiento de tiempos y costos' },
  { key: 'prod_errorReduction', number: 5, label: 'Reducción de errores y retrabajos' },
] as const;

export const COMPETITIVENESS_CRITERIA = [
  { key: 'comp_differentiation', number: 1, label: 'Diferenciación frente a los competidores' },
  { key: 'comp_attraction', number: 2, label: 'Capacidad para atraer nuevos clientes' },
  { key: 'comp_retention', number: 3, label: 'Retención y satisfacción de clientes' },
  { key: 'comp_adaptation', number: 4, label: 'Adaptación a los cambios del mercado' },
  { key: 'comp_innovation', number: 5, label: 'Capacidad de innovación organizacional' },
] as const;

export const DEFAULT_TRENDS: TrendInputItem[] = [
  {
    id: 'ia_automatizacion',
    name: 'Inteligencia artificial y automatización',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
  {
    id: 'cadenas_globales',
    name: 'Cadenas globales de valor',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
  {
    id: 'mercado_laboral',
    name: 'Transformación del mercado laboral',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
  {
    id: 'sostenibilidad',
    name: 'Sostenibilidad y economía circular',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
  {
    id: 'economia_datos',
    name: 'Economía de los datos',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
  {
    id: 'nuevo_consumidor',
    name: 'Nuevo consumidor',
    impact: null,
    probability: null,
    classification: null,
    comment: '',
  },
];

export const PRIORITIZATION_CRITERIA = [
  { key: 'competitiveness', label: 'Impacto en la competitividad', weight: 0.30, weightPercent: 30 },
  { key: 'economic', label: 'Impacto económico', weight: 0.25, weightPercent: 25 },
  { key: 'urgency', label: 'Urgencia de atención', weight: 0.15, weightPercent: 15 },
  {
    key: 'feasibility',
    label: 'Viabilidad de intervención',
    weight: 0.15,
    weightPercent: 15,
    helper: 'Una puntuación alta (4 o 5) indica mayor facilidad técnica, operativa y organizacional para intervenir.',
  },
  { key: 'information', label: 'Disponibilidad de información', weight: 0.15, weightPercent: 15 },
] as const;

export const PEDAGOGICAL_CUTOFF = 3.5;

function extractNumericRatings(answers: PositioningAnswer[]): number[] {
  return answers.filter((v): v is 1 | 2 | 3 | 4 | 5 => typeof v === 'number' && v >= 1 && v <= 5);
}

export function classifyQuadrant(productivityAvg: number, competitivenessAvg: number): QuadrantName {
  // No redondear antes de clasificar; >= 3.5 pertenece al rango alto.
  const highProductivity = productivityAvg >= PEDAGOGICAL_CUTOFF;
  const highCompetitiveness = competitivenessAvg >= PEDAGOGICAL_CUTOFF;

  if (!highProductivity && highCompetitiveness) {
    return 'Diferenciación con ineficiencias';
  }
  if (highProductivity && highCompetitiveness) {
    return 'Excelencia competitiva';
  }
  if (!highProductivity && !highCompetitiveness) {
    return 'Vulnerabilidad organizacional';
  }
  return 'Eficiencia sin diferenciación';
}

export function getQuadrantGuidance(quadrant: QuadrantName): {
  interpretation: string;
  preliminaryRecommendation: string;
} {
  switch (quadrant) {
    case 'Excelencia competitiva':
      return {
        interpretation:
          'La organización combina una alta eficiencia operativa interna con una sólida posición diferenciadora y capacidad de respuesta en el mercado.',
        preliminaryRecommendation:
          'Priorizar retos orientados a sostener ventajas competitivas, escalar capacidades digitales o blindar procesos clave frente a tendencias emergentes.',
      };
    case 'Diferenciación con ineficiencias':
      return {
        interpretation:
          'El mercado reconoce valor, diferenciación o satisfacción, pero la operación interna presenta fricciones en recursos, procesos, tecnología, costos o retrabajos.',
        preliminaryRecommendation:
          'Enfocar el diagnóstico en eliminar cuellos de botella, estandarizar procesos críticos y reducir errores operativos antes de perder margen o calidad percibida.',
      };
    case 'Eficiencia sin diferenciación':
      return {
        interpretation:
          'La organización opera con disciplina interna en costos, tiempos y procesos, pero enfrenta debilidad en diferenciación, atracción o innovación comercial.',
        preliminaryRecommendation:
          'Orientar la consultoría a fortalecer la propuesta de valor, experiencia del cliente e innovación para evitar competir únicamente por precio.',
      };
    case 'Vulnerabilidad organizacional':
      return {
        interpretation:
          'Existen brechas simultáneas en la eficiencia productiva interna y en la capacidad competitiva frente al mercado y sus rivales.',
        preliminaryRecommendation:
          'Estabilizar primero los procesos operativos esenciales con mayor impacto económico y de servicio para recuperar capacidad de respuesta.',
      };
  }
}

export function calculatePositioning(criteria: PositioningCriteriaState): PositioningCalculated {
  const prodAnswers: PositioningAnswer[] = [
    criteria.prod_resources,
    criteria.prod_processes,
    criteria.prod_technology,
    criteria.prod_timeCost,
    criteria.prod_errorReduction,
  ];
  const compAnswers: PositioningAnswer[] = [
    criteria.comp_differentiation,
    criteria.comp_attraction,
    criteria.comp_retention,
    criteria.comp_adaptation,
    criteria.comp_innovation,
  ];

  const numericProd = extractNumericRatings(prodAnswers);
  const numericComp = extractNumericRatings(compAnswers);

  const productivityAverage =
    numericProd.length > 0
      ? numericProd.reduce((acc, n) => acc + n, 0) / numericProd.length
      : null;

  const competitivenessAverage =
    numericComp.length > 0
      ? numericComp.reduce((acc, n) => acc + n, 0) / numericComp.length
      : null;

  const isValidForClassification =
    numericProd.length >= 3 &&
    numericComp.length >= 3 &&
    productivityAverage !== null &&
    competitivenessAverage !== null;

  if (!isValidForClassification || productivityAverage === null || competitivenessAverage === null) {
    return {
      productivityEvaluatedCount: numericProd.length,
      competitivenessEvaluatedCount: numericComp.length,
      productivityAverage,
      competitivenessAverage,
      isValidForClassification: false,
      quadrant: null,
      interpretation:
        'Se requieren al menos tres criterios numéricos evaluados en Productividad y tres en Competitividad para determinar el cuadrante preliminar.',
      preliminaryRecommendation:
        'Completa la autoevaluación seleccionando la puntuación que mejor refleje el desempeño actual o "Sin información suficiente" cuando no exista evidencia.',
    };
  }

  const quadrant = classifyQuadrant(productivityAverage, competitivenessAverage);
  const guidance = getQuadrantGuidance(quadrant);

  return {
    productivityEvaluatedCount: numericProd.length,
    competitivenessEvaluatedCount: numericComp.length,
    productivityAverage,
    competitivenessAverage,
    isValidForClassification: true,
    quadrant,
    interpretation: guidance.interpretation,
    preliminaryRecommendation: guidance.preliminaryRecommendation,
  };
}

export function classifyExposure(exposure: number): ExposureLevel {
  if (exposure <= 5) return 'Baja';
  if (exposure <= 10) return 'Moderada';
  if (exposure <= 15) return 'Alta';
  return 'Muy alta';
}

export function calculateTrendsAnalysis(trends: TrendInputItem[]): TrendsCalculated {
  const items: TrendCalculatedItem[] = trends.map((t) => {
    if (t.impact !== null && t.probability !== null) {
      const exposure = t.impact * t.probability;
      return {
        ...t,
        exposure,
        exposureLevel: classifyExposure(exposure),
      };
    }
    return {
      ...t,
      exposure: null,
      exposureLevel: null,
    };
  });

  // Orden descendente conservando empates y orden estable original
  const sortedItems = [...items].sort((a, b) => {
    const expA = a.exposure ?? -1;
    const expB = b.exposure ?? -1;
    return expB - expA;
  });

  const threatCandidates = items.filter(
    (item) =>
      item.exposure !== null &&
      (item.classification === 'amenaza' || item.classification === 'ambas')
  );
  const maxThreatExposure =
    threatCandidates.length > 0
      ? Math.max(...threatCandidates.map((item) => item.exposure ?? 0))
      : null;
  const topThreatIds: TrendId[] =
    maxThreatExposure !== null
      ? threatCandidates
          .filter((item) => item.exposure === maxThreatExposure)
          .map((item) => item.id)
      : [];

  const opportunityCandidates = items.filter(
    (item) =>
      item.exposure !== null &&
      (item.classification === 'oportunidad' || item.classification === 'ambas')
  );
  const maxOpportunityExposure =
    opportunityCandidates.length > 0
      ? Math.max(...opportunityCandidates.map((item) => item.exposure ?? 0))
      : null;
  const topOpportunityIds: TrendId[] =
    maxOpportunityExposure !== null
      ? opportunityCandidates
          .filter((item) => item.exposure === maxOpportunityExposure)
          .map((item) => item.id)
      : [];

  return {
    items,
    sortedItems,
    topThreatIds,
    topOpportunityIds,
    maxThreatExposure,
    maxOpportunityExposure,
  };
}

export function calculateWeightedProblemScore(scores: PrioritizationScores): number | null {
  const { competitiveness, economic, urgency, feasibility, information } = scores;
  if (
    competitiveness === null ||
    economic === null ||
    urgency === null ||
    feasibility === null ||
    information === null
  ) {
    return null;
  }

  const raw =
    competitiveness * 0.30 +
    economic * 0.25 +
    urgency * 0.15 +
    feasibility * 0.15 +
    information * 0.15;

  return Math.round(raw * 10000) / 10000;
}

export function calculatePrioritization(
  problems: Lab01Data['stage04']['problems'],
  scoresByProblem: Lab01Data['stage05']['scoresByProblem']
): PrioritizationCalculated {
  const baseRows: PrioritizedProblemResult[] = problems.map((problem, index) => {
    const scores = scoresByProblem[problem.id];
    const weightedScore = calculateWeightedProblemScore(scores);
    return {
      problemId: problem.id,
      problemName: problem.name.trim() || `Problema ${index + 1}`,
      scores,
      isComplete: weightedScore !== null,
      weightedScore,
      rank: null,
      isRecommended: false,
      isTiedTop: false,
    };
  });

  const completeRows = baseRows
    .filter((r) => r.weightedScore !== null)
    .sort((a, b) => (b.weightedScore ?? 0) - (a.weightedScore ?? 0));

  let currentRank = 1;
  for (let i = 0; i < completeRows.length; i++) {
    const row = completeRows[i]!;
    if (i > 0 && completeRows[i - 1]!.weightedScore !== row.weightedScore) {
      currentRank = i + 1;
    }
    row.rank = currentRank;
  }

  const maxScore = completeRows.length > 0 ? completeRows[0]!.weightedScore : null;
  const recommendedIds =
    maxScore !== null
      ? completeRows.filter((r) => r.weightedScore === maxScore).map((r) => r.problemId)
      : [];
  const hasTieAtTop = recommendedIds.length > 1;

  const rankMap = new Map(completeRows.map((r) => [r.problemId, r.rank]));

  const rows = baseRows.map((r) => ({
    ...r,
    rank: rankMap.get(r.problemId) ?? null,
    isRecommended: recommendedIds.includes(r.problemId),
    isTiedTop: hasTieAtTop && recommendedIds.includes(r.problemId),
  }));

  return {
    rows,
    recommendedIds,
    hasTieAtTop,
  };
}

export function calculateIndicatorGap(indicator: PreliminaryIndicator): IndicatorGapResult {
  const unitSuffix = indicator.unit.trim() ? ` ${indicator.unit.trim()}` : '';

  if (indicator.isCurrentValuePending) {
    return {
      status: 'pending',
      absoluteDiff: null,
      percentage: null,
      label: 'Valor actual pendiente de determinar (sin línea base confirmada)',
      directionLabel:
        indicator.direction === 'disminuir'
          ? 'Disminuir'
          : indicator.direction === 'aumentar'
            ? 'Aumentar'
            : 'Mantener dentro de intervalo',
    };
  }

  if (indicator.currentValue === null || Number.isNaN(indicator.currentValue)) {
    return {
      status: 'incomplete',
      absoluteDiff: null,
      percentage: null,
      label: 'Falta capturar el valor actual o marcarlo como pendiente',
      directionLabel: 'Pendiente',
    };
  }

  const current = indicator.currentValue;

  if (indicator.direction === 'mantener_intervalo') {
    if (
      indicator.targetMin === null ||
      indicator.targetMax === null ||
      Number.isNaN(indicator.targetMin) ||
      Number.isNaN(indicator.targetMax)
    ) {
      return {
        status: 'incomplete',
        absoluteDiff: null,
        percentage: null,
        label: 'Define el límite inferior y superior del intervalo meta',
        directionLabel: 'Mantener dentro de intervalo',
      };
    }

    if (current >= indicator.targetMin && current <= indicator.targetMax) {
      return {
        status: 'within_range',
        absoluteDiff: 0,
        percentage: 0,
        label: `Dentro del intervalo meta (${indicator.targetMin} a ${indicator.targetMax}${unitSuffix})`,
        directionLabel: 'Mantener dentro de intervalo',
      };
    }

    if (current < indicator.targetMin) {
      const diff = Number((indicator.targetMin - current).toFixed(4));
      if (current === 0) {
        return {
          status: 'zero_baseline',
          absoluteDiff: diff,
          percentage: null,
          label: `Incremento requerido: +${diff}${unitSuffix} (línea base en cero; no aplica variación porcentual)`,
          directionLabel: 'Mantener dentro de intervalo',
        };
      }
      const pct = Number((((indicator.targetMin - current) / Math.abs(current)) * 100).toFixed(2));
      return {
        status: 'calculated',
        absoluteDiff: diff,
        percentage: pct,
        label: `Incremento requerido para entrar al rango: +${diff}${unitSuffix} (${pct.toFixed(2)}%)`,
        directionLabel: 'Mantener dentro de intervalo',
      };
    }

    const diff = Number((current - indicator.targetMax).toFixed(4));
    if (current === 0) {
      return {
        status: 'zero_baseline',
        absoluteDiff: diff,
        percentage: null,
        label: `Reducción requerida: -${diff}${unitSuffix} (línea base en cero; no aplica variación porcentual)`,
        directionLabel: 'Mantener dentro de intervalo',
      };
    }
    const pct = Number((((current - indicator.targetMax) / Math.abs(current)) * 100).toFixed(2));
    return {
      status: 'calculated',
      absoluteDiff: diff,
      percentage: pct,
      label: `Reducción requerida para entrar al rango: -${diff}${unitSuffix} (${pct.toFixed(2)}%)`,
      directionLabel: 'Mantener dentro de intervalo',
    };
  }

  if (indicator.targetValue === null || Number.isNaN(indicator.targetValue)) {
    return {
      status: 'incomplete',
      absoluteDiff: null,
      percentage: null,
      label: 'Falta capturar la meta preliminar',
      directionLabel: indicator.direction === 'disminuir' ? 'Disminuir' : 'Aumentar',
    };
  }

  const target = indicator.targetValue;

  if (indicator.direction === 'disminuir') {
    const diff = Number((current - target).toFixed(4));
    if (current === 0) {
      return {
        status: 'zero_baseline',
        absoluteDiff: diff,
        percentage: null,
        label: `Diferencia absoluta: ${diff}${unitSuffix} (valor inicial en cero; no se calcula porcentaje para evitar división entre cero)`,
        directionLabel: 'Disminuir',
      };
    }
    const pct = Number((((current - target) / Math.abs(current)) * 100).toFixed(2));
    if (diff <= 0) {
      return {
        status: 'calculated',
        absoluteDiff: diff,
        percentage: pct,
        label: `Meta alcanzada o superada (diferencia: ${diff}${unitSuffix})`,
        directionLabel: 'Disminuir',
      };
    }
    return {
      status: 'calculated',
      absoluteDiff: diff,
      percentage: pct,
      label: `Reducción requerida: ${diff}${unitSuffix} (${pct.toFixed(2)}%)`,
      directionLabel: 'Disminuir',
    };
  }

  // Aumentar
  const diff = Number((target - current).toFixed(4));
  if (current === 0) {
    return {
      status: 'zero_baseline',
      absoluteDiff: diff,
      percentage: null,
      label: `Diferencia absoluta requerida: +${diff}${unitSuffix} (valor inicial en cero; no se calcula porcentaje para evitar división entre cero)`,
      directionLabel: 'Aumentar',
    };
  }
  const pct = Number((((target - current) / Math.abs(current)) * 100).toFixed(2));
  if (diff <= 0) {
    return {
      status: 'calculated',
      absoluteDiff: diff,
      percentage: pct,
      label: `Meta alcanzada o superada (diferencia: ${diff}${unitSuffix})`,
      directionLabel: 'Aumentar',
    };
  }
  return {
    status: 'calculated',
    absoluteDiff: diff,
    percentage: pct,
    label: `Incremento requerido: +${diff}${unitSuffix} (${pct.toFixed(2)}%)`,
    directionLabel: 'Aumentar',
  };
}

export interface StageValidationChecklist {
  stage01Complete: boolean;
  stage02Complete: boolean;
  stage03Complete: boolean;
  stage04Complete: boolean;
  stage05Complete: boolean;
  stage06Complete: boolean;
  missingItems: Array<{ stage: 1 | 2 | 3 | 4 | 5 | 6; label: string; fieldId?: string }>;
}

export function validateLab01Completeness(
  profile: OrganizationProfile,
  lab01: Lab01Data
): StageValidationChecklist {
  const missingItems: StageValidationChecklist['missingItems'] = [];

  // Stage 1
  const valueWords = countWords(profile.valueProposal);
  if (!profile.studentName.trim()) missingItems.push({ stage: 1, label: 'Nombre completo del estudiante', fieldId: 'studentName' });
  if (!profile.organizationName.trim()) missingItems.push({ stage: 1, label: 'Nombre de la organización o seudónimo', fieldId: 'organizationName' });
  if (!profile.sector.trim()) missingItems.push({ stage: 1, label: 'Sector económico', fieldId: 'sector' });
  if (!profile.collaboratorsRange) missingItems.push({ stage: 1, label: 'Número aproximado de colaboradores', fieldId: 'collaboratorsRange' });
  if (!profile.productsServices.trim()) missingItems.push({ stage: 1, label: 'Principales productos o servicios', fieldId: 'productsServices' });
  if (!profile.customersUsers.trim()) missingItems.push({ stage: 1, label: 'Principales clientes o usuarios', fieldId: 'customersUsers' });
  if (!profile.competitors.trim()) missingItems.push({ stage: 1, label: 'Principales competidores', fieldId: 'competitors' });
  if (!profile.valueProposal.trim() || valueWords > 60) {
    missingItems.push({
      stage: 1,
      label: valueWords > 60 ? 'Propuesta de valor (excede 60 palabras)' : 'Propuesta de valor',
      fieldId: 'valueProposal',
    });
  }
  const stage01Complete = !missingItems.some((m) => m.stage === 1);

  // Stage 2
  const positioning = calculatePositioning(lab01.stage02.criteria);
  const allProdAnswered = Object.entries(lab01.stage02.criteria)
    .filter(([k]) => k.startsWith('prod_'))
    .every(([, v]) => v !== null);
  const allCompAnswered = Object.entries(lab01.stage02.criteria)
    .filter(([k]) => k.startsWith('comp_'))
    .every(([, v]) => v !== null);

  if (!allProdAnswered) missingItems.push({ stage: 2, label: 'Responder los 5 criterios de Productividad', fieldId: 'prod-table' });
  if (positioning.productivityEvaluatedCount < 3) {
    missingItems.push({ stage: 2, label: 'Evaluar al menos 3 criterios numéricos en Productividad', fieldId: 'prod-table' });
  }
  if (!lab01.stage02.productivityJustification.trim()) {
    missingItems.push({ stage: 2, label: 'Justificación breve de Productividad', fieldId: 'productivityJustification' });
  }
  if (!allCompAnswered) missingItems.push({ stage: 2, label: 'Responder los 5 criterios de Competitividad', fieldId: 'comp-table' });
  if (positioning.competitivenessEvaluatedCount < 3) {
    missingItems.push({ stage: 2, label: 'Evaluar al menos 3 criterios numéricos en Competitividad', fieldId: 'comp-table' });
  }
  if (!lab01.stage02.competitivenessJustification.trim()) {
    missingItems.push({ stage: 2, label: 'Justificación breve de Competitividad', fieldId: 'competitivenessJustification' });
  }
  const stage02Complete = !missingItems.some((m) => m.stage === 2);

  // Stage 3
  const incompleteTrends = lab01.stage03.trends.filter(
    (t) => t.impact === null || t.probability === null || t.classification === null
  );
  if (incompleteTrends.length > 0) {
    missingItems.push({
      stage: 3,
      label: `Completar impacto, probabilidad y clasificación en ${incompleteTrends.length} tendencia(s)`,
      fieldId: 'trends-table',
    });
  }
  if (!lab01.stage03.selectedMainThreat) {
    missingItems.push({ stage: 3, label: 'Seleccionar la principal amenaza (o indicar que no hay)', fieldId: 'selectedMainThreat' });
  }
  if (!lab01.stage03.selectedMainOpportunity) {
    missingItems.push({ stage: 3, label: 'Seleccionar la principal oportunidad (o indicar que no hay)', fieldId: 'selectedMainOpportunity' });
  }
  if (!lab01.stage03.impactExplanation.trim()) {
    missingItems.push({ stage: 3, label: 'Explicar cómo podrían afectar a la organización', fieldId: 'impactExplanation' });
  }
  const stage03Complete = !missingItems.some((m) => m.stage === 3);

  // Stage 4
  lab01.stage04.problems.forEach((p, idx) => {
    const labelPrefix = `Problema ${idx + 1}`;
    if (!p.name.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: nombre`, fieldId: `problem-${idx + 1}-name` });
    if (!p.area.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: área organizacional`, fieldId: `problem-${idx + 1}-area` });
    if (!p.description.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: descripción`, fieldId: `problem-${idx + 1}-description` });
    if (!p.symptom.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: síntoma observable`, fieldId: `problem-${idx + 1}-symptom` });
    if (!p.possibleCause.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: posible causa`, fieldId: `problem-${idx + 1}-cause` });
    if (!p.consequence.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: consecuencia`, fieldId: `problem-${idx + 1}-consequence` });
    if (!p.evidence.trim()) missingItems.push({ stage: 4, label: `${labelPrefix}: evidencia disponible o pendiente`, fieldId: `problem-${idx + 1}-evidence` });
  });
  const stage04Complete = !missingItems.some((m) => m.stage === 4);

  // Stage 5
  const prio = calculatePrioritization(lab01.stage04.problems, lab01.stage05.scoresByProblem);
  const incompletePrio = prio.rows.filter((r) => !r.isComplete);
  if (incompletePrio.length > 0) {
    missingItems.push({
      stage: 5,
      label: `Completar todas las calificaciones de priorización (${incompletePrio.length} problema(s) incompleto(s))`,
      fieldId: 'prioritization-matrix',
    });
  }
  if (!lab01.stage05.selectedProblemId) {
    missingItems.push({ stage: 5, label: 'Seleccionar el problema prioritario para intervenir', fieldId: 'selectedProblemId' });
  }
  if (!lab01.stage05.selectionJustification.trim()) {
    missingItems.push({ stage: 5, label: 'Justificar la elección del problema prioritario', fieldId: 'selectionJustification' });
  }
  const stage05Complete = !missingItems.some((m) => m.stage === 5);

  // Stage 6
  lab01.stage06.indicators.forEach((ind, idx) => {
    const prefix = `Indicador ${idx + 1}`;
    if (!ind.name.trim()) missingItems.push({ stage: 6, label: `${prefix}: nombre`, fieldId: `ind-${idx + 1}-name` });
    if (!ind.definition.trim()) missingItems.push({ stage: 6, label: `${prefix}: definición`, fieldId: `ind-${idx + 1}-definition` });
    if (!ind.formula.trim()) missingItems.push({ stage: 6, label: `${prefix}: fórmula de cálculo`, fieldId: `ind-${idx + 1}-formula` });
    if (!ind.unit.trim()) missingItems.push({ stage: 6, label: `${prefix}: unidad de medida`, fieldId: `ind-${idx + 1}-unit` });
    if (ind.isCurrentValuePending) {
      if (!ind.howToObtain.trim()) {
        missingItems.push({ stage: 6, label: `${prefix}: cómo se obtendrá el valor actual`, fieldId: `ind-${idx + 1}-howToObtain` });
      }
    } else if (ind.currentValue === null || Number.isNaN(ind.currentValue)) {
      missingItems.push({ stage: 6, label: `${prefix}: valor actual (o marcar pendiente)`, fieldId: `ind-${idx + 1}-currentValue` });
    }
    if (ind.direction === 'mantener_intervalo') {
      if (ind.targetMin === null || ind.targetMax === null || ind.targetMin > ind.targetMax) {
        missingItems.push({ stage: 6, label: `${prefix}: intervalo meta válido (mínimo <= máximo)`, fieldId: `ind-${idx + 1}-targetRange` });
      }
    } else if (ind.targetValue === null || Number.isNaN(ind.targetValue)) {
      missingItems.push({ stage: 6, label: `${prefix}: meta preliminar`, fieldId: `ind-${idx + 1}-targetValue` });
    }
    if (!ind.source.trim()) missingItems.push({ stage: 6, label: `${prefix}: fuente de información`, fieldId: `ind-${idx + 1}-source` });
    if (!ind.frequency.trim()) missingItems.push({ stage: 6, label: `${prefix}: frecuencia de medición`, fieldId: `ind-${idx + 1}-frequency` });
    if (!ind.responsible.trim()) missingItems.push({ stage: 6, label: `${prefix}: responsable de obtener los datos`, fieldId: `ind-${idx + 1}-responsible` });
  });

  const statementWords = countWords(lab01.stage06.executiveStatement);
  if (!lab01.stage06.executiveStatement.trim() || statementWords > 150) {
    missingItems.push({
      stage: 6,
      label: statementWords > 150 ? 'Planteamiento ejecutivo (excede 150 palabras)' : 'Planteamiento ejecutivo',
      fieldId: 'executiveStatement',
    });
  }
  if (!lab01.stage06.reflectionLearning.trim()) {
    missingItems.push({ stage: 6, label: 'Reflexión: aprendizaje sobre competitividad', fieldId: 'reflectionLearning' });
  }
  if (!lab01.stage06.reflectionPendingInfo.trim()) {
    missingItems.push({ stage: 6, label: 'Reflexión: información necesaria antes de intervenir', fieldId: 'reflectionPendingInfo' });
  }
  const stage06Complete = !missingItems.some((m) => m.stage === 6);

  return {
    stage01Complete,
    stage02Complete,
    stage03Complete,
    stage04Complete,
    stage05Complete,
    stage06Complete,
    missingItems,
  };
}

export function recalculateDossier(dossier: DossierRecord): DossierRecord {
  const lab01 = dossier.labs.lab01;
  const positioning = calculatePositioning(lab01.stage02.criteria);
  const trends = calculateTrendsAnalysis(lab01.stage03.trends);
  const prioritization = calculatePrioritization(lab01.stage04.problems, lab01.stage05.scoresByProblem);
  const indicatorGaps: [IndicatorGapResult, IndicatorGapResult, IndicatorGapResult] = [
    calculateIndicatorGap(lab01.stage06.indicators[0]),
    calculateIndicatorGap(lab01.stage06.indicators[1]),
    calculateIndicatorGap(lab01.stage06.indicators[2]),
  ];

  const checklist = validateLab01Completeness(dossier.organizationProfile, lab01);
  const completedStages = [
    checklist.stage01Complete,
    checklist.stage02Complete,
    checklist.stage03Complete,
    checklist.stage04Complete,
    checklist.stage05Complete,
    checklist.stage06Complete,
  ].filter(Boolean).length;

  const progressPercent = Math.round((completedStages / 6) * 100);

  const lab02 = recalculateLab02(
    dossier.organizationProfile,
    dossier.labs.additionalLabs?.['lab-02']
  );

  const completedLabIds = new Set(dossier.completedLabIds);
  if (lab01.completed) {
    completedLabIds.add('lab-01');
  } else {
    completedLabIds.delete('lab-01');
  }
  if (lab02.completed) {
    completedLabIds.add('lab-02');
  } else {
    completedLabIds.delete('lab-02');
  }

  return {
    ...dossier,
    completedLabIds: Array.from(completedLabIds),
    labs: {
      ...dossier.labs,
      lab01: {
        ...lab01,
        calculated: {
          positioning,
          trends,
          prioritization,
          indicatorGaps,
          progressPercent,
        },
      },
      additionalLabs: {
        ...(dossier.labs.additionalLabs ?? {}),
        'lab-02': lab02,
      },
    },
  };
}
