import type {
  CompetitiveAttribute,
  DossierRecord,
  EconomicBenefitType,
  EconomicValueCalculation,
  Lab02Data,
  OrganizationProfile,
  Unit2PerspectiveId,
} from '../types/dossier';
import { formatCurrencyMxn } from '../utils/formatters';
import type { RuleFeedbackItem } from './feedback';

export const COMPETITIVE_ATTRIBUTES: CompetitiveAttribute[] = [
  'Calidad',
  'Precio',
  'Rapidez',
  'Confiabilidad',
  'Innovación',
  'Servicio',
  'Flexibilidad',
  'Personalización',
];

export const PARADIGM_GUIDING_QUESTIONS = [
  '¿Qué se hace de determinada manera simplemente por costumbre?',
  '¿Qué supuestos no se han cuestionado?',
  '¿Qué cambios del entorno no se han considerado?',
  '¿Qué evidencia podría demostrar que el paradigma actual ha perdido vigencia?',
] as const;

export interface Unit2PerspectiveMeta {
  id: Unit2PerspectiveId;
  number: number;
  title: string;
  officialDefinition: string;
  reflectionQuestion: string;
  subDefinitions?: Array<{ label: string; text: string }>;
  connectionNote?: string;
}

export const UNIT2_PERSPECTIVES: Unit2PerspectiveMeta[] = [
  {
    id: 'calidad',
    number: 1,
    title: 'Movimientos de la calidad',
    officialDefinition:
      'TQM, Lean y Six Sigma con enfoque en factores humanos, ergonomía y seguridad psicológica para prevenir errores, eliminar desperdicios y mejorar continuamente.',
    reflectionQuestion: '¿Cómo mejorar la calidad y reducir errores?',
  },
  {
    id: 'reingenieria',
    number: 2,
    title: 'Reingeniería',
    officialDefinition:
      'BPR: rediseño radical de procesos de extremo a extremo frente a la mejora incremental (Hammer y Champy; Milani y Lashkevich, 2025).',
    reflectionQuestion: '¿Qué sucedería si rediseñáramos el proceso desde cero?',
  },
  {
    id: 'geo_sui',
    number: 3,
    title: 'Paradigmas GEO y SUI',
    officialDefinition:
      'Transformación dual de cómo la organización estructura su información verificable y cómo los usuarios consultan, exploran y visualizan respuestas.',
    reflectionQuestion: '¿Qué oportunidades permite identificar este enfoque?',
    subDefinitions: [
      {
        label: 'GEO (Generative Engine Optimization)',
        text: 'Evolución del SEO que optimiza la información y contenidos verificables de la organización (estructura semántica clara, datos concretos y fuentes autorizadas) para ser comprendidos, seleccionados y citados por motores de búsqueda generativos e IA (ChatGPT, Gemini, Perplexity, AI Overviews).',
      },
      {
        label: 'SUI (Search User Interface — Interfaz de Usuario de Búsqueda)',
        text: 'Evolución de cajas de búsqueda rígidas hacia interfaces conversacionales e híbridas basadas en intenciones, exploración no lineal y respuestas visuales dinámicas que reducen la carga cognitiva del usuario.',
      },
    ],
    connectionNote:
      'SUI transforma cómo consulta y visualiza el cliente; GEO transforma cómo la organización estructura su información detrás de escena.',
  },
  {
    id: 'bioinformacion',
    number: 4,
    title: 'Bioinformación y bioinformática',
    officialDefinition:
      'Análisis computacional de datos biológicos/científicos e IA como paradigma tecnológico de frontera, diferenciando hallazgos medidos de expectativas comerciales.',
    reflectionQuestion:
      '¿Cómo podrían los avances científicos, tecnológicos y de información transformar este negocio?',
  },
];

export const ECONOMIC_BENEFIT_OPTIONS: Array<{
  value: Exclude<EconomicBenefitType, ''>;
  label: string;
  helper: string;
}> = [
  {
    value: 'reduccion_costos',
    label: 'Reducción de costos',
    helper: 'Ahorro directo en reprocesos, insumos, desperdicios o penalizaciones.',
  },
  {
    value: 'liberacion_tiempo',
    label: 'Liberación de tiempo operativo',
    helper: 'Horas recuperadas que pueden reasignarse a actividades de mayor valor.',
  },
  {
    value: 'incremento_ingresos',
    label: 'Incremento de ingresos',
    helper: 'Mayor conversión, retención, frecuencia de compra o ventas adicionales.',
  },
];

export function getEconomicBenefitLabel(type: EconomicBenefitType): string {
  return ECONOMIC_BENEFIT_OPTIONS.find((o) => o.value === type)?.label ?? 'Sin especificar';
}

export function getPerspectiveTitle(id: Unit2PerspectiveId | ''): string {
  if (!id) return 'Sin especificar';
  return UNIT2_PERSPECTIVES.find((p) => p.id === id)?.title ?? 'Sin especificar';
}

export function createEmptyLab02(): Lab02Data {
  return {
    currentStage: 1,
    completed: false,
    completedAt: null,
    timerSecondsElapsed: 0,
    stage01: {
      syncedFromLab01: false,
      companyName: '',
      interventionArea: '',
      identifiedNeed: '',
      affectedCustomers: '',
      competitiveAttributes: [],
      associatedIndicatorId: '',
      associatedIndicatorName: '',
      problemImpactOnCustomerValue: '',
    },
    stage02: {
      paradigms: [
        {
          id: 'paradigm-1',
          currentParadigm: '',
          whyItExists: '',
          competitiveConsequence: '',
          evidenceClassification: 'supuesto_pendiente',
          availableEvidence: '',
          howToVerify: '',
        },
        {
          id: 'paradigm-2',
          currentParadigm: '',
          whyItExists: '',
          competitiveConsequence: '',
          evidenceClassification: 'supuesto_pendiente',
          availableEvidence: '',
          howToVerify: '',
        },
      ],
    },
    stage03: {
      perspectives: [
        { id: 'calidad', opportunity: '', notApplicable: false, notApplicableJustification: '' },
        { id: 'reingenieria', opportunity: '', notApplicable: false, notApplicableJustification: '' },
        { id: 'geo_sui', opportunity: '', notApplicable: false, notApplicableJustification: '' },
        {
          id: 'bioinformacion',
          opportunity: '',
          notApplicable: false,
          notApplicableJustification: '',
        },
      ],
      priorityAlternatives: [
        {
          id: 'alt-1',
          sourcePerspectiveId: '',
          alternative: '',
          paradigmTransformed: '',
          competitiveAttribute: '',
          potentialBenefit: '',
        },
        {
          id: 'alt-2',
          sourcePerspectiveId: '',
          alternative: '',
          paradigmTransformed: '',
          competitiveAttribute: '',
          potentialBenefit: '',
        },
      ],
    },
    stage04: {
      customerValue: '',
      competitiveValue: '',
      economicValueDescription: '',
      indicatorName: '',
      indicatorUnit: '',
      isBaselinePending: false,
      baselinePendingPlan: '',
      currentSituation: null,
      proposedTarget: null,
      direction: 'disminuir',
      targetDate: '',
      benefitType: '',
      unitEconomicValue: null,
      unitEconomicLabel: '',
      periodCount: 6,
      periodUnit: 'meses',
      pendingAssumptions: '',
    },
    stage05: {
      executiveOpportunityStatement: '',
      infoToValidateWithClient: '',
      aspectsForProposal: '',
      professionalResponsibility: '',
    },
    calculated: {
      economicValue: {
        status: 'incomplete',
        estimatedImprovementPerPeriod: null,
        valuePerPeriod: null,
        totalPotentialValue: null,
        summaryLabel: 'Completa situación actual, meta, valor unitario y periodo para calcular.',
      },
      progressPercent: 0,
    },
  };
}

export function normalizeLab02Data(raw: unknown): Lab02Data {
  const base = createEmptyLab02();
  if (!raw || typeof raw !== 'object') {
    return base;
  }
  const obj = raw as Partial<Lab02Data>;

  const rawStage01: Partial<Lab02Data['stage01']> = obj.stage01 ?? {};
  const rawParadigms = Array.isArray(obj.stage02?.paradigms) ? obj.stage02!.paradigms : [];
  const rawPerspectives = Array.isArray(obj.stage03?.perspectives)
    ? obj.stage03!.perspectives
    : [];
  const rawAlternatives = Array.isArray(obj.stage03?.priorityAlternatives)
    ? obj.stage03!.priorityAlternatives
    : [];
  const rawStage04: Partial<Lab02Data['stage04']> = obj.stage04 ?? {};
  const rawStage05 = obj.stage05 ?? {};

  const mergeParadigm = (idx: 0 | 1) => ({
    ...base.stage02.paradigms[idx],
    ...(rawParadigms[idx] ?? {}),
    id: idx === 0 ? ('paradigm-1' as const) : ('paradigm-2' as const),
    evidenceClassification:
      rawParadigms[idx]?.evidenceClassification === 'hecho_comprobado'
        ? ('hecho_comprobado' as const)
        : ('supuesto_pendiente' as const),
  });

  const perspectiveOrder: Unit2PerspectiveId[] = [
    'calidad',
    'reingenieria',
    'geo_sui',
    'bioinformacion',
  ];
  const mergePerspective = (idx: 0 | 1 | 2 | 3) => {
    const id = perspectiveOrder[idx]!;
    const found = rawPerspectives.find((p) => p?.id === id) ?? rawPerspectives[idx];
    return {
      ...base.stage03.perspectives[idx],
      ...(found ?? {}),
      id,
      notApplicable: Boolean(found?.notApplicable),
    };
  };

  const mergeAlternative = (idx: 0 | 1) => ({
    ...base.stage03.priorityAlternatives[idx],
    ...(rawAlternatives[idx] ?? {}),
    id: idx === 0 ? ('alt-1' as const) : ('alt-2' as const),
  });

  const validStage =
    typeof obj.currentStage === 'number' && obj.currentStage >= 1 && obj.currentStage <= 6
      ? (Math.floor(obj.currentStage) as 1 | 2 | 3 | 4 | 5 | 6)
      : 1;

  return {
    currentStage: validStage,
    completed: Boolean(obj.completed),
    completedAt: typeof obj.completedAt === 'string' ? obj.completedAt : null,
    timerSecondsElapsed:
      typeof obj.timerSecondsElapsed === 'number' && Number.isFinite(obj.timerSecondsElapsed)
        ? Math.max(0, obj.timerSecondsElapsed)
        : 0,
    stage01: {
      ...base.stage01,
      ...rawStage01,
      competitiveAttributes: Array.isArray(rawStage01.competitiveAttributes)
        ? rawStage01.competitiveAttributes.filter((a: unknown): a is CompetitiveAttribute =>
            COMPETITIVE_ATTRIBUTES.includes(a as CompetitiveAttribute)
          )
        : [],
    },
    stage02: {
      paradigms: [mergeParadigm(0), mergeParadigm(1)],
    },
    stage03: {
      perspectives: [
        mergePerspective(0),
        mergePerspective(1),
        mergePerspective(2),
        mergePerspective(3),
      ],
      priorityAlternatives: [mergeAlternative(0), mergeAlternative(1)],
    },
    stage04: {
      ...base.stage04,
      ...rawStage04,
      direction: rawStage04.direction === 'aumentar' ? 'aumentar' : 'disminuir',
      isBaselinePending: Boolean(rawStage04.isBaselinePending),
    },
    stage05: {
      ...base.stage05,
      ...rawStage05,
    },
    calculated: base.calculated,
  };
}

export function getLab02FromDossier(dossier: DossierRecord): Lab02Data {
  return recalculateLab02(dossier.organizationProfile, dossier.labs.additionalLabs?.['lab-02']);
}

export function calculateLab02EconomicValue(
  stage04: Lab02Data['stage04']
): EconomicValueCalculation {
  if (stage04.isBaselinePending) {
    return {
      status: 'pending_baseline',
      estimatedImprovementPerPeriod: null,
      valuePerPeriod: null,
      totalPotentialValue: null,
      summaryLabel:
        'Línea base pendiente de validación: el cálculo monetario se completará al recopilar datos verificables con el cliente.',
    };
  }

  const {
    currentSituation,
    proposedTarget,
    direction,
    unitEconomicValue,
    periodCount,
    periodUnit,
  } = stage04;

  if (
    currentSituation === null ||
    proposedTarget === null ||
    unitEconomicValue === null ||
    periodCount === null ||
    !Number.isFinite(currentSituation) ||
    !Number.isFinite(proposedTarget) ||
    !Number.isFinite(unitEconomicValue) ||
    !Number.isFinite(periodCount)
  ) {
    return {
      status: 'incomplete',
      estimatedImprovementPerPeriod: null,
      valuePerPeriod: null,
      totalPotentialValue: null,
      summaryLabel: 'Completa situación actual, meta propuesta, valor unitario y periodo para calcular.',
    };
  }

  if (unitEconomicValue < 0 || periodCount < 0) {
    return {
      status: 'invalid_direction',
      estimatedImprovementPerPeriod: null,
      valuePerPeriod: null,
      totalPotentialValue: null,
      summaryLabel: 'El valor económico unitario y el periodo deben ser mayores o iguales a cero.',
    };
  }

  const rawImprovement =
    direction === 'disminuir'
      ? currentSituation - proposedTarget
      : proposedTarget - currentSituation;

  if (rawImprovement < 0) {
    return {
      status: 'invalid_direction',
      estimatedImprovementPerPeriod: null,
      valuePerPeriod: null,
      totalPotentialValue: null,
      summaryLabel:
        direction === 'disminuir'
          ? 'Para disminuir, la meta propuesta debe ser menor o igual que la situación actual.'
          : 'Para aumentar, la meta propuesta debe ser mayor o igual que la situación actual.',
    };
  }

  const estimatedImprovementPerPeriod = Number(rawImprovement.toFixed(4));
  const valuePerPeriod = Number((estimatedImprovementPerPeriod * unitEconomicValue).toFixed(2));
  const totalPotentialValue = Number((valuePerPeriod * periodCount).toFixed(2));
  const unitLabel = periodUnit.trim() || 'periodos';

  return {
    status: 'calculated',
    estimatedImprovementPerPeriod,
    valuePerPeriod,
    totalPotentialValue,
    summaryLabel: `Mejora estimada: ${estimatedImprovementPerPeriod} × ${formatCurrencyMxn(unitEconomicValue)} = ${formatCurrencyMxn(valuePerPeriod)} por periodo → ${formatCurrencyMxn(totalPotentialValue)} en ${periodCount} ${unitLabel}.`,
  };
}

export interface Lab02ValidationChecklist {
  stage01Complete: boolean;
  stage02Complete: boolean;
  stage03Complete: boolean;
  stage04Complete: boolean;
  stage05Complete: boolean;
  missingItems: Array<{ stage: 1 | 2 | 3 | 4 | 5; label: string; fieldId?: string }>;
}

export function validateLab02Completeness(
  profile: OrganizationProfile,
  lab02: Lab02Data
): Lab02ValidationChecklist {
  const missingItems: Lab02ValidationChecklist['missingItems'] = [];

  // Stage 1
  if (!profile.studentName.trim()) {
    missingItems.push({
      stage: 1,
      label: 'Nombre completo del estudiante',
      fieldId: 'lab02-studentName',
    });
  }
  if (!lab02.stage01.companyName.trim()) {
    missingItems.push({ stage: 1, label: 'Empresa u organización', fieldId: 'lab02-companyName' });
  }
  if (!lab02.stage01.interventionArea.trim()) {
    missingItems.push({
      stage: 1,
      label: 'Área de intervención',
      fieldId: 'lab02-interventionArea',
    });
  }
  if (!lab02.stage01.identifiedNeed.trim()) {
    missingItems.push({ stage: 1, label: 'Necesidad identificada', fieldId: 'lab02-identifiedNeed' });
  }
  if (!lab02.stage01.affectedCustomers.trim()) {
    missingItems.push({
      stage: 1,
      label: 'Clientes internos o externos afectados',
      fieldId: 'lab02-affectedCustomers',
    });
  }
  if (lab02.stage01.competitiveAttributes.length === 0) {
    missingItems.push({
      stage: 1,
      label: 'Seleccionar al menos un atributo competitivo a fortalecer',
      fieldId: 'lab02-attributes',
    });
  }
  if (!lab02.stage01.associatedIndicatorName.trim()) {
    missingItems.push({
      stage: 1,
      label: 'Indicador asociado con la necesidad',
      fieldId: 'lab02-associatedIndicatorName',
    });
  }
  if (!lab02.stage01.problemImpactOnCustomerValue.trim()) {
    missingItems.push({
      stage: 1,
      label: 'Respuesta a cómo afecta el problema lo que valoran los clientes',
      fieldId: 'lab02-problemImpact',
    });
  }
  const stage01Complete = !missingItems.some((m) => m.stage === 1);

  // Stage 2
  lab02.stage02.paradigms.forEach((p, idx) => {
    const label = `Paradigma ${idx + 1}`;
    const prefix = `lab02-p${idx + 1}`;
    if (!p.currentParadigm.trim()) {
      missingItems.push({ stage: 2, label: `${label}: paradigma actual`, fieldId: `${prefix}-current` });
    }
    if (!p.whyItExists.trim()) {
      missingItems.push({ stage: 2, label: `${label}: ¿por qué existe?`, fieldId: `${prefix}-why` });
    }
    if (!p.competitiveConsequence.trim()) {
      missingItems.push({
        stage: 2,
        label: `${label}: consecuencia competitiva`,
        fieldId: `${prefix}-consequence`,
      });
    }
    if (!p.availableEvidence.trim()) {
      missingItems.push({
        stage: 2,
        label: `${label}: evidencia disponible`,
        fieldId: `${prefix}-evidence`,
      });
    }
    if (!p.howToVerify.trim()) {
      missingItems.push({
        stage: 2,
        label: `${label}: ¿cómo comprobarlo?`,
        fieldId: `${prefix}-verify`,
      });
    }
  });
  const stage02Complete = !missingItems.some((m) => m.stage === 2);

  // Stage 3
  lab02.stage03.perspectives.forEach((persp) => {
    const title = getPerspectiveTitle(persp.id);
    if (persp.notApplicable) {
      if (!persp.notApplicableJustification.trim()) {
        missingItems.push({
          stage: 3,
          label: `${title}: justificación de "No resulta aplicable"`,
          fieldId: `lab02-persp-${persp.id}-justification`,
        });
      }
    } else if (!persp.opportunity.trim()) {
      missingItems.push({
        stage: 3,
        label: `${title}: registrar oportunidad o marcar "No resulta aplicable"`,
        fieldId: `lab02-persp-${persp.id}-opportunity`,
      });
    }
  });

  lab02.stage03.priorityAlternatives.forEach((alt, idx) => {
    const prefix = `Alternativa ${idx + 1}`;
    const idPrefix = `lab02-alt${idx + 1}`;
    if (!alt.alternative.trim()) {
      missingItems.push({ stage: 3, label: `${prefix}: descripción`, fieldId: `${idPrefix}-name` });
    }
    if (!alt.paradigmTransformed.trim()) {
      missingItems.push({
        stage: 3,
        label: `${prefix}: paradigma que transforma`,
        fieldId: `${idPrefix}-paradigm`,
      });
    }
    if (!alt.competitiveAttribute) {
      missingItems.push({
        stage: 3,
        label: `${prefix}: atributo competitivo que fortalece`,
        fieldId: `${idPrefix}-attribute`,
      });
    }
    if (!alt.potentialBenefit.trim()) {
      missingItems.push({
        stage: 3,
        label: `${prefix}: beneficio potencial`,
        fieldId: `${idPrefix}-benefit`,
      });
    }
  });
  const stage03Complete = !missingItems.some((m) => m.stage === 3);

  // Stage 4
  if (!lab02.stage04.customerValue.trim()) {
    missingItems.push({ stage: 4, label: 'Valor para el cliente', fieldId: 'lab02-customerValue' });
  }
  if (!lab02.stage04.competitiveValue.trim()) {
    missingItems.push({ stage: 4, label: 'Valor competitivo', fieldId: 'lab02-competitiveValue' });
  }
  if (!lab02.stage04.economicValueDescription.trim()) {
    missingItems.push({
      stage: 4,
      label: 'Descripción del valor económico',
      fieldId: 'lab02-economicValueDescription',
    });
  }
  if (!lab02.stage04.indicatorName.trim()) {
    missingItems.push({ stage: 4, label: 'Indicador principal de valor', fieldId: 'lab02-indicatorName' });
  }
  if (!lab02.stage04.benefitType) {
    missingItems.push({ stage: 4, label: 'Tipo de beneficio económico', fieldId: 'lab02-benefitType' });
  }
  if (!lab02.stage04.targetDate.trim()) {
    missingItems.push({
      stage: 4,
      label: 'Fecha estimada de cumplimiento',
      fieldId: 'lab02-targetDate',
    });
  }

  const econCalc = calculateLab02EconomicValue(lab02.stage04);
  if (lab02.stage04.isBaselinePending) {
    if (!lab02.stage04.baselinePendingPlan.trim()) {
      missingItems.push({
        stage: 4,
        label: 'Plan para obtener la línea base pendiente',
        fieldId: 'lab02-baselinePendingPlan',
      });
    }
  } else if (econCalc.status !== 'calculated') {
    missingItems.push({
      stage: 4,
      label: 'Completar calculadora de valor económico con valores válidos (o marcar línea base pendiente)',
      fieldId: 'lab02-currentSituation',
    });
  }

  if (!lab02.stage04.periodUnit.trim()) {
    missingItems.push({ stage: 4, label: 'Unidad del periodo de cálculo', fieldId: 'lab02-periodUnit' });
  }
  if (!lab02.stage04.pendingAssumptions.trim()) {
    missingItems.push({
      stage: 4,
      label: 'Supuestos pendientes de validación',
      fieldId: 'lab02-pendingAssumptions',
    });
  }
  const stage04Complete = !missingItems.some((m) => m.stage === 4);

  // Stage 5
  if (!lab02.stage05.executiveOpportunityStatement.trim()) {
    missingItems.push({
      stage: 5,
      label: 'Declaración ejecutiva de la oportunidad de consultoría',
      fieldId: 'lab02-executiveOpportunityStatement',
    });
  }
  if (!lab02.stage05.infoToValidateWithClient.trim()) {
    missingItems.push({
      stage: 5,
      label: '¿Qué información necesito validar con el cliente?',
      fieldId: 'lab02-infoToValidate',
    });
  }
  if (!lab02.stage05.aspectsForProposal.trim()) {
    missingItems.push({
      stage: 5,
      label: '¿Qué aspectos deben incluirse en mi propuesta de consultoría?',
      fieldId: 'lab02-aspectsForProposal',
    });
  }
  if (!lab02.stage05.professionalResponsibility.trim()) {
    missingItems.push({
      stage: 5,
      label: '¿Cuál es mi responsabilidad profesional frente a los resultados esperados?',
      fieldId: 'lab02-professionalResponsibility',
    });
  }
  const stage05Complete = !missingItems.some((m) => m.stage === 5);

  return {
    stage01Complete,
    stage02Complete,
    stage03Complete,
    stage04Complete,
    stage05Complete,
    missingItems,
  };
}

export function recalculateLab02(profile: OrganizationProfile, rawLab02: unknown): Lab02Data {
  const lab02 = normalizeLab02Data(rawLab02);
  const economicValue = calculateLab02EconomicValue(lab02.stage04);
  const checklist = validateLab02Completeness(profile, lab02);
  const completedStages = [
    checklist.stage01Complete,
    checklist.stage02Complete,
    checklist.stage03Complete,
    checklist.stage04Complete,
    checklist.stage05Complete,
  ].filter(Boolean).length;
  const progressPercent = Math.round((completedStages / 5) * 100);

  return {
    ...lab02,
    calculated: {
      economicValue,
      progressPercent,
    },
  };
}

export function isLab02MeaningfullyPopulated(lab02: Lab02Data): boolean {
  return Boolean(
    lab02.completed ||
      lab02.currentStage > 1 ||
      lab02.calculated.progressPercent > 0 ||
      lab02.stage01.companyName.trim() ||
      lab02.stage01.identifiedNeed.trim() ||
      lab02.stage02.paradigms.some((p) => p.currentParadigm.trim()) ||
      lab02.stage03.perspectives.some((p) => p.opportunity.trim() || p.notApplicable) ||
      lab02.stage04.customerValue.trim() ||
      lab02.stage05.executiveOpportunityStatement.trim()
  );
}

export function buildPrefilledOpportunityStatement(lab02: Lab02Data): string {
  const company = lab02.stage01.companyName.trim() || '[empresa]';
  const attrs =
    lab02.stage01.competitiveAttributes.length > 0
      ? lab02.stage01.competitiveAttributes.join(' y ').toLowerCase()
      : '[atributo diferenciador]';
  const paradigm = lab02.stage02.paradigms[0].currentParadigm.trim() || '[paradigma actual]';

  const unit = lab02.stage04.indicatorUnit.trim();
  const ind = lab02.stage04.indicatorName.trim() || 'el indicador clave';
  const meta =
    !lab02.stage04.isBaselinePending && lab02.stage04.proposedTarget !== null
      ? `${lab02.stage04.proposedTarget}${unit ? ` ${unit}` : ''} en ${ind}`
      : lab02.stage04.isBaselinePending
        ? `una meta verificable en ${ind} (línea base pendiente)`
        : '[meta medible]';

  const fecha = lab02.stage04.targetDate.trim() || '[fecha]';

  const econ = calculateLab02EconomicValue(lab02.stage04);
  const periodLabel = `${lab02.stage04.periodCount ?? ''} ${lab02.stage04.periodUnit.trim() || 'meses'}`.trim();
  const econText =
    econ.status === 'calculated' && econ.totalPotentialValue !== null
      ? `${formatCurrencyMxn(econ.totalPotentialValue)} en ${periodLabel}`
      : lab02.stage04.isBaselinePending
        ? 'por cuantificar tras validar la línea base'
        : '[cantidad y periodo]';

  return `Ayudar a ${company} a fortalecer su competitividad mediante ${attrs}, cuestionando "${paradigm}" y buscando alcanzar ${meta} para ${fecha}, con un valor económico potencial de ${econText}.`;
}

/* ==================== RETROALIMENTACIÓN AUTOMÁTICA ==================== */

const TOOL_ONLY_PATTERNS = [
  /\b(implementar|instalar|comprar|desarrollar|adquirir|poner|crear)\s+(un|una|el|la|los|las)?\s*(software|sistema|erp|crm|app|aplicaci[oó]n|plataforma|herramienta|chatbot|ia|inteligencia\s+artificial|tecnolog[ií]a)\b/i,
];

const CUSTOMER_VALUE_PATTERNS = [
  /\b(cliente|clientes|usuario|usuarios|paciente|estudiante|alumno|competitividad|valor|rapidez|calidad|servicio|confiabilidad|flexibilidad|personalizaci[oó]n|satisfacci[oó]n|preferencia|lealtad|tiempo\s+de\s+respuesta|atenci[oó]n)\b/i,
];

export function getLab02Stage01Feedback(lab02: Lab02Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  if (lab02.stage01.competitiveAttributes.length === 0) {
    items.push({
      level: 'info',
      title: 'Selecciona atributos competitivos',
      message:
        'Elige una o más características que los clientes valoran (Calidad, Precio, Rapidez, Confiabilidad, Innovación, Servicio, Flexibilidad o Personalización).',
    });
  } else {
    items.push({
      level: 'success',
      title: `${lab02.stage01.competitiveAttributes.length} atributo(s) competitivo(s) priorizado(s)`,
      message: `Has conectado el reto con: ${lab02.stage01.competitiveAttributes.join(', ')}. Mantén estos atributos como eje al explorar nuevos paradigmas.`,
    });
  }

  if (lab02.stage01.syncedFromLab01) {
    items.push({
      level: 'success',
      title: 'Trazabilidad activa con Laboratorio 01',
      message:
        'Los datos base fueron recuperados del Laboratorio 01 para dar continuidad directa a tu propuesta de Entrega 1.',
    });
  }
  return items;
}

export function getLab02Stage02Feedback(lab02: Lab02Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const factsCount = lab02.stage02.paradigms.filter(
    (p) => p.evidenceClassification === 'hecho_comprobado'
  ).length;
  const assumptionsCount = 2 - factsCount;

  items.push({
    level: factsCount > 0 ? 'success' : 'info',
    title: `Clasificación epistemológica: ${factsCount} hecho(s) comprobado(s) y ${assumptionsCount} supuesto(s) pendiente(s)`,
    message:
      factsCount > 0
        ? 'Distinguir hechos verificables de supuestos fortalece el rigor científico del diagnóstico.'
        : 'Es válido iniciar con supuestos por validar. Define con precisión cómo comprobarás cada paradigma con evidencia en la empresa.',
  });
  return items;
}

export function getLab02Stage03Feedback(lab02: Lab02Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const naCount = lab02.stage03.perspectives.filter((p) => p.notApplicable).length;
  const naWithoutJust = lab02.stage03.perspectives.filter(
    (p) => p.notApplicable && !p.notApplicableJustification.trim()
  ).length;

  if (naWithoutJust > 0) {
    items.push({
      level: 'warning',
      title: `${naWithoutJust} perspectiva(s) marcada(s) como no aplicable sin justificación`,
      message:
        'Para marcar "No resulta aplicable" es obligatorio explicar brevemente por qué ese enfoque no aporta valor al reto actual.',
    });
  } else if (naCount > 0) {
    items.push({
      level: 'info',
      title: `${naCount} perspectiva(s) descartada(s) con justificación`,
      message:
        'Descartar enfoques no pertinentes con argumentos demuestra criterio profesional frente a soluciones genéricas.',
    });
  }

  const filledAlts = lab02.stage03.priorityAlternatives.filter((a) => a.alternative.trim()).length;
  if (filledAlts === 2) {
    items.push({
      level: 'success',
      title: 'Dos alternativas prioritarias registradas',
      message:
        'Recuerda que esta etapa es exploratoria: en el diagnóstico formal se evaluará su factibilidad, costo-beneficio y ROI antes de elegir la definitiva.',
    });
  }
  return items;
}

export function getLab02Stage04Feedback(lab02: Lab02Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const calc = calculateLab02EconomicValue(lab02.stage04);

  if (calc.status === 'pending_baseline') {
    items.push({
      level: 'info',
      title: 'Línea base pendiente (rigor metodológico)',
      message:
        'Es preferible declarar la línea base como pendiente que inventar cifras. Detalla cómo obtendrás el dato real con el cliente.',
    });
  } else if (calc.status === 'invalid_direction') {
    items.push({
      level: 'warning',
      title: 'Revisa el sentido de la meta',
      message: calc.summaryLabel,
    });
  } else if (calc.status === 'calculated') {
    items.push({
      level: 'success',
      title: `Estimación ex ante lista: ${formatCurrencyMxn(calc.totalPotentialValue)}`,
      message:
        'Verifica no sumar dos veces beneficios superpuestos (costos, tiempo operativo e ingresos) y presenta la cifra siempre como potencial sujeto a validación.',
    });
  }

  return items;
}

export function getLab02Stage05Feedback(lab02: Lab02Data): RuleFeedbackItem[] {
  const items: RuleFeedbackItem[] = [];
  const text = lab02.stage05.executiveOpportunityStatement.trim();

  if (!text) {
    items.push({
      level: 'info',
      title: 'Declaración ejecutiva pendiente',
      message:
        'Usa el botón de prellenado o redacta tu oportunidad enfocándote en el valor al cliente, el paradigma cuestionado, la meta y el impacto potencial.',
    });
    return items;
  }

  const mentionsTool = TOOL_ONLY_PATTERNS.some((re) => re.test(text));
  const mentionsCustomerValue = CUSTOMER_VALUE_PATTERNS.some((re) => re.test(text));
  const mentionsNumberOrDate = /\d+/.test(text);

  if (mentionsTool && (!mentionsCustomerValue || !mentionsNumberOrDate)) {
    items.push({
      level: 'warning',
      title: 'Enfoque centrado en herramienta/tecnología sin valor ni meta',
      message:
        'Tu declaración parece enfocarse en implementar software o herramientas. Reformúlala en lenguaje comercial orientado al beneficio que percibirá el cliente y una meta medible con fecha.',
    });
  } else if (mentionsTool && mentionsCustomerValue) {
    items.push({
      level: 'info',
      title: 'Revisa que la tecnología no eclipse el valor comercial',
      message:
        'Se detectó mención de una herramienta junto con beneficios al cliente. Confirma que la propuesta priorice el problema de competitividad y el resultado esperado.',
    });
  }

  if (!mentionsNumberOrDate) {
    items.push({
      level: 'warning',
      title: 'Falta meta numérica o referencia de tiempo',
      message:
        'Incluye una meta cuantitativa, una fecha estimada de cumplimiento o la indicación explícita de línea base pendiente.',
    });
  }

  if (mentionsCustomerValue && mentionsNumberOrDate && !mentionsTool) {
    items.push({
      level: 'success',
      title: 'Declaración orientada a valor competitivo',
      message:
        'La redacción conecta valor para el cliente y parámetros medibles, adecuada para presentar la oportunidad de consultoría en la Entrega 1.',
    });
  }

  return items;
}
