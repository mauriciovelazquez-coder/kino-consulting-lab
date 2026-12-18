import type { DossierRecord, ExportedDossierFile, Lab01Data, OrganizationProfile } from '../types/dossier';
import { DEFAULT_TRENDS, recalculateDossier } from './calculations';
import { createEmptyLab02, normalizeLab02Data } from './lab02';
import { ExportedDossierFileSchema } from './schemas';

export const CURRENT_SCHEMA_VERSION = 1;

export function createEmptyOrganizationProfile(): OrganizationProfile {
  return {
    studentName: '',
    organizationName: '',
    sector: '',
    organizationType: '',
    city: '',
    state: '',
    collaboratorsRange: '',
    productsServices: '',
    customersUsers: '',
    competitors: '',
    valueProposal: '',
    generalDescription: '',
  };
}

export function createEmptyLab01(): Lab01Data {
  return {
    currentStage: 1,
    completed: false,
    completedAt: null,
    timerSecondsElapsed: 0,
    stage01: {
      confirmed: false,
    },
    stage02: {
      criteria: {
        prod_resources: null,
        prod_processes: null,
        prod_technology: null,
        prod_timeCost: null,
        prod_errorReduction: null,
        comp_differentiation: null,
        comp_attraction: null,
        comp_retention: null,
        comp_adaptation: null,
        comp_innovation: null,
      },
      productivityJustification: '',
      competitivenessJustification: '',
    },
    stage03: {
      trends: DEFAULT_TRENDS.map((t) => ({ ...t })),
      selectedMainThreat: '',
      selectedMainOpportunity: '',
      impactExplanation: '',
    },
    stage04: {
      problems: [
        {
          id: 'problem-1',
          name: '',
          area: '',
          description: '',
          symptom: '',
          possibleCause: '',
          consequence: '',
          evidence: '',
          evidenceStatus: 'pendiente',
          relatedTrendId: 'ninguna',
        },
        {
          id: 'problem-2',
          name: '',
          area: '',
          description: '',
          symptom: '',
          possibleCause: '',
          consequence: '',
          evidence: '',
          evidenceStatus: 'pendiente',
          relatedTrendId: 'ninguna',
        },
        {
          id: 'problem-3',
          name: '',
          area: '',
          description: '',
          symptom: '',
          possibleCause: '',
          consequence: '',
          evidence: '',
          evidenceStatus: 'pendiente',
          relatedTrendId: 'ninguna',
        },
      ],
    },
    stage05: {
      scoresByProblem: {
        'problem-1': {
          competitiveness: null,
          economic: null,
          urgency: null,
          feasibility: null,
          information: null,
        },
        'problem-2': {
          competitiveness: null,
          economic: null,
          urgency: null,
          feasibility: null,
          information: null,
        },
        'problem-3': {
          competitiveness: null,
          economic: null,
          urgency: null,
          feasibility: null,
          information: null,
        },
      },
      selectedProblemId: '',
      selectionJustification: '',
    },
    stage06: {
      indicators: [
        {
          id: 'ind-1',
          name: '',
          definition: '',
          formula: '',
          unit: '',
          isCurrentValuePending: false,
          currentValue: null,
          howToObtain: '',
          direction: 'disminuir',
          targetValue: null,
          targetMin: null,
          targetMax: null,
          source: '',
          frequency: '',
          responsible: '',
        },
        {
          id: 'ind-2',
          name: '',
          definition: '',
          formula: '',
          unit: '',
          isCurrentValuePending: false,
          currentValue: null,
          howToObtain: '',
          direction: 'aumentar',
          targetValue: null,
          targetMin: null,
          targetMax: null,
          source: '',
          frequency: '',
          responsible: '',
        },
        {
          id: 'ind-3',
          name: '',
          definition: '',
          formula: '',
          unit: '',
          isCurrentValuePending: false,
          currentValue: null,
          howToObtain: '',
          direction: 'disminuir',
          targetValue: null,
          targetMin: null,
          targetMax: null,
          source: '',
          frequency: '',
          responsible: '',
        },
      ],
      executiveStatement: '',
      reflectionLearning: '',
      reflectionPendingInfo: '',
    },
    calculated: {
      positioning: {
        productivityEvaluatedCount: 0,
        competitivenessEvaluatedCount: 0,
        productivityAverage: null,
        competitivenessAverage: null,
        isValidForClassification: false,
        quadrant: null,
        interpretation: '',
        preliminaryRecommendation: '',
      },
      trends: {
        items: [],
        sortedItems: [],
        topThreatIds: [],
        topOpportunityIds: [],
        maxThreatExposure: null,
        maxOpportunityExposure: null,
      },
      prioritization: {
        rows: [],
        recommendedIds: [],
        hasTieAtTop: false,
      },
      indicatorGaps: [
        { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
        { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
        { status: 'incomplete', absoluteDiff: null, percentage: null, label: '', directionLabel: '' },
      ],
      progressPercent: 0,
    },
  };
}

export function createEmptyDossier(id: 'primary' | 'demo' = 'primary'): DossierRecord {
  const now = new Date().toISOString();
  return recalculateDossier({
    id,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    projectTitle: 'Proyecto de Consultoría Organizacional',
    createdAt: now,
    updatedAt: now,
    completedLabIds: [],
    organizationProfile: createEmptyOrganizationProfile(),
    labs: {
      lab01: createEmptyLab01(),
      additionalLabs: {
        'lab-02': createEmptyLab02(),
      },
    },
  });
}

/**
 * Migra un registro proveniente de IndexedDB o de una versión anterior del esquema.
 * Para futuras versiones (v2, v3...) añadir pasos incrementales aquí conservando datos previos.
 */
export function migrateStoredDossier(raw: DossierRecord): DossierRecord {
  const base = createEmptyDossier(raw.id === 'demo' ? 'demo' : 'primary');
  const merged: DossierRecord = {
    ...base,
    ...raw,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    organizationProfile: {
      ...base.organizationProfile,
      ...(raw.organizationProfile ?? {}),
    },
    labs: {
      lab01: {
        ...base.labs.lab01,
        ...(raw.labs?.lab01 ?? {}),
      },
      additionalLabs: {
        ...(raw.labs?.additionalLabs ?? {}),
        'lab-02': normalizeLab02Data(raw.labs?.additionalLabs?.['lab-02']),
      },
    },
  };

  return recalculateDossier(merged);
}

/**
 * Valida un objeto JSON importado mediante Zod, ejecuta migración si aplica
 * y recalcula todos los resultados derivados a partir de las respuestas puras.
 */
export function parseAndMigrateImportedJson(
  rawJson: unknown,
  targetId: 'primary' | 'demo' = 'primary'
): { ok: true; dossier: DossierRecord } | { ok: false; error: string } {
  if (!rawJson || typeof rawJson !== 'object') {
    return { ok: false, error: 'El archivo seleccionado no contiene un objeto JSON válido.' };
  }

  const candidate = rawJson as Record<string, unknown>;
  if (
    typeof candidate.schemaVersion === 'number' &&
    candidate.schemaVersion > CURRENT_SCHEMA_VERSION
  ) {
    return {
      ok: false,
      error: `El expediente pertenece a una versión de esquema más reciente (v${candidate.schemaVersion}) no soportada por esta versión (v${CURRENT_SCHEMA_VERSION}).`,
    };
  }

  const parsed = ExportedDossierFileSchema.safeParse(rawJson);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    const pathLabel = firstIssue?.path?.length ? ` en "${firstIssue.path.join('.')}"` : '';
    return {
      ok: false,
      error: `Estructura de expediente inválida${pathLabel}: ${firstIssue?.message ?? 'formato incompatible.'}`,
    };
  }

  const fileData = parsed.data;
  const base = createEmptyDossier(targetId);

  const normalized: DossierRecord = {
    ...base,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    projectTitle: fileData.projectTitle,
    createdAt: fileData.createdAt,
    updatedAt: new Date().toISOString(),
    completedLabIds: fileData.completedLabIds,
    organizationProfile: fileData.organizationProfile,
    labs: {
      lab01: {
        ...base.labs.lab01,
        ...fileData.labs.lab01,
      },
      additionalLabs: {
        ...(fileData.labs.additionalLabs ?? {}),
        'lab-02': normalizeLab02Data(fileData.labs.additionalLabs?.['lab-02']),
      },
    },
  };

  return {
    ok: true,
    dossier: recalculateDossier(normalized),
  };
}

export function buildExportableJson(dossier: DossierRecord): ExportedDossierFile {
  return {
    app: 'kino-consulting-lab',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    projectTitle: dossier.projectTitle,
    createdAt: dossier.createdAt,
    updatedAt: dossier.updatedAt,
    completedLabIds: dossier.completedLabIds,
    organizationProfile: dossier.organizationProfile,
    labs: {
      lab01: dossier.labs.lab01,
      additionalLabs: dossier.labs.additionalLabs,
    },
  };
}
