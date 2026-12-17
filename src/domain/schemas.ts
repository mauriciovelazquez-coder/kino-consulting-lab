import { z } from 'zod';
import { countWords } from '../utils/formatters';

export const OrganizationTypeSchema = z.enum([
  'Empresa privada',
  'Institución educativa',
  'Organización gubernamental',
  'Organización de la sociedad civil',
  'Empresa familiar',
  'Otro',
  '',
]);

export const CollaboratorRangeSchema = z.enum([
  '1 a 10',
  '11 a 50',
  '51 a 250',
  '251 a 500',
  'Más de 500',
  'Sin información disponible',
  '',
]);

export const OrganizationProfileSchema = z.object({
  studentName: z.string(),
  organizationName: z.string(),
  sector: z.string(),
  organizationType: OrganizationTypeSchema,
  city: z.string(),
  state: z.string(),
  collaboratorsRange: CollaboratorRangeSchema,
  productsServices: z.string(),
  customersUsers: z.string(),
  competitors: z.string(),
  valueProposal: z.string().refine((val) => countWords(val) <= 60, {
    message: 'La propuesta de valor no debe exceder 60 palabras.',
  }),
  generalDescription: z.string(),
});

export const RatingValueSchema = z.union([
  z.literal(1),
  z.literal(2),
  z.literal(3),
  z.literal(4),
  z.literal(5),
]);

export const PositioningAnswerSchema = z.union([
  RatingValueSchema,
  z.literal('insufficient'),
  z.null(),
]);

export const PositioningCriteriaSchema = z.object({
  prod_resources: PositioningAnswerSchema,
  prod_processes: PositioningAnswerSchema,
  prod_technology: PositioningAnswerSchema,
  prod_timeCost: PositioningAnswerSchema,
  prod_errorReduction: PositioningAnswerSchema,
  comp_differentiation: PositioningAnswerSchema,
  comp_attraction: PositioningAnswerSchema,
  comp_retention: PositioningAnswerSchema,
  comp_adaptation: PositioningAnswerSchema,
  comp_innovation: PositioningAnswerSchema,
});

export const TrendIdSchema = z.enum([
  'ia_automatizacion',
  'cadenas_globales',
  'mercado_laboral',
  'sostenibilidad',
  'economia_datos',
  'nuevo_consumidor',
]);

export const TrendClassificationSchema = z.union([
  z.enum(['oportunidad', 'amenaza', 'ambas']),
  z.null(),
]);

export const TrendInputItemSchema = z.object({
  id: TrendIdSchema,
  name: z.string(),
  impact: z.union([RatingValueSchema, z.null()]),
  probability: z.union([RatingValueSchema, z.null()]),
  classification: TrendClassificationSchema,
  comment: z.string(),
});

export const OrganizationalProblemSchema = z.object({
  id: z.enum(['problem-1', 'problem-2', 'problem-3']),
  name: z.string(),
  area: z.string(),
  description: z.string(),
  symptom: z.string(),
  possibleCause: z.string(),
  consequence: z.string(),
  evidence: z.string(),
  evidenceStatus: z.enum(['disponible', 'pendiente']),
  relatedTrendId: z.union([TrendIdSchema, z.literal('ninguna')]),
});

export const PrioritizationScoresSchema = z.object({
  competitiveness: z.union([RatingValueSchema, z.null()]),
  economic: z.union([RatingValueSchema, z.null()]),
  urgency: z.union([RatingValueSchema, z.null()]),
  feasibility: z.union([RatingValueSchema, z.null()]),
  information: z.union([RatingValueSchema, z.null()]),
});

export const PreliminaryIndicatorSchema = z.object({
  id: z.enum(['ind-1', 'ind-2', 'ind-3']),
  name: z.string(),
  definition: z.string(),
  formula: z.string(),
  unit: z.string(),
  isCurrentValuePending: z.boolean(),
  currentValue: z.union([z.number().finite(), z.null()]),
  howToObtain: z.string(),
  direction: z.enum(['aumentar', 'disminuir', 'mantener_intervalo']),
  targetValue: z.union([z.number().finite(), z.null()]),
  targetMin: z.union([z.number().finite(), z.null()]),
  targetMax: z.union([z.number().finite(), z.null()]),
  source: z.string(),
  frequency: z.string(),
  responsible: z.string(),
});

export const Lab01DataSchema = z.object({
  currentStage: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
  ]),
  completed: z.boolean(),
  completedAt: z.union([z.string(), z.null()]),
  timerSecondsElapsed: z.number().nonnegative(),
  stage01: z.object({
    confirmed: z.boolean(),
  }),
  stage02: z.object({
    criteria: PositioningCriteriaSchema,
    productivityJustification: z.string(),
    competitivenessJustification: z.string(),
  }),
  stage03: z.object({
    trends: z.array(TrendInputItemSchema).length(6),
    selectedMainThreat: z.union([TrendIdSchema, z.literal('NONE'), z.literal('')]),
    selectedMainOpportunity: z.union([TrendIdSchema, z.literal('NONE'), z.literal('')]),
    impactExplanation: z.string(),
  }),
  stage04: z.object({
    problems: z.tuple([
      OrganizationalProblemSchema,
      OrganizationalProblemSchema,
      OrganizationalProblemSchema,
    ]),
  }),
  stage05: z.object({
    scoresByProblem: z.object({
      'problem-1': PrioritizationScoresSchema,
      'problem-2': PrioritizationScoresSchema,
      'problem-3': PrioritizationScoresSchema,
    }),
    selectedProblemId: z.enum(['problem-1', 'problem-2', 'problem-3', '']),
    selectionJustification: z.string(),
  }),
  stage06: z.object({
    indicators: z.tuple([
      PreliminaryIndicatorSchema,
      PreliminaryIndicatorSchema,
      PreliminaryIndicatorSchema,
    ]),
    executiveStatement: z.string().refine((val) => countWords(val) <= 150, {
      message: 'El planteamiento ejecutivo no debe exceder 150 palabras.',
    }),
    reflectionLearning: z.string(),
    reflectionPendingInfo: z.string(),
  }),
  calculated: z.any().optional(),
});

export const ExportedDossierFileSchema = z.object({
  app: z.literal('kino-consulting-lab'),
  schemaVersion: z.number().int().min(1),
  exportedAt: z.string(),
  projectTitle: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  completedLabIds: z.array(z.string()),
  organizationProfile: OrganizationProfileSchema,
  labs: z.object({
    lab01: Lab01DataSchema,
    additionalLabs: z.record(z.string(), z.unknown()).default({}),
  }),
});
