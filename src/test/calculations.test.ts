import { describe, expect, it } from 'vitest';
import {
  calculateIndicatorGap,
  calculatePositioning,
  calculatePrioritization,
  calculateTrendsAnalysis,
  classifyExposure,
  classifyQuadrant,
  DEFAULT_TRENDS,
} from '../domain/calculations';
import { createEmptyLab01 } from '../domain/migrations';
import type { PreliminaryIndicator } from '../types/dossier';
import { buildPdfFileName, countWords } from '../utils/formatters';

describe('Pruebas obligatorias de cálculo — Kino Consulting Lab', () => {
  it('CASO DE PRUEBA 1: Productividad 2.8, Competitividad 4.2 -> Diferenciación con ineficiencias', () => {
    const result = calculatePositioning({
      prod_resources: 2,
      prod_processes: 3,
      prod_technology: 3,
      prod_timeCost: 2,
      prod_errorReduction: 4,
      comp_differentiation: 4,
      comp_attraction: 5,
      comp_retention: 4,
      comp_adaptation: 4,
      comp_innovation: 4,
    });

    expect(result.productivityEvaluatedCount).toBe(5);
    expect(result.competitivenessEvaluatedCount).toBe(5);
    expect(result.productivityAverage).toBeCloseTo(2.8, 5);
    expect(result.competitivenessAverage).toBeCloseTo(4.2, 5);
    expect(result.isValidForClassification).toBe(true);
    expect(result.quadrant).toBe('Diferenciación con ineficiencias');
  });

  it('CASO DE PRUEBA 2: Impacto 5 × Probabilidad 4 = 20 -> Muy alta', () => {
    const trends = DEFAULT_TRENDS.map((t, idx) =>
      idx === 0
        ? { ...t, impact: 5 as const, probability: 4 as const, classification: 'amenaza' as const }
        : { ...t, impact: 1 as const, probability: 2 as const, classification: 'oportunidad' as const }
    );
    const calc = calculateTrendsAnalysis(trends);
    expect(calc.items[0]?.exposure).toBe(20);
    expect(calc.items[0]?.exposureLevel).toBe('Muy alta');
    expect(calc.topThreatIds).toEqual(['ia_automatizacion']);
  });

  it('CASO DE PRUEBA 3: Priorización ponderada (4.60, 3.75, 3.10) y ranking A > B > C', () => {
    const lab = createEmptyLab01();
    lab.stage04.problems[0].name = 'Problema A';
    lab.stage04.problems[1].name = 'Problema B';
    lab.stage04.problems[2].name = 'Problema C';

    const prio = calculatePrioritization(lab.stage04.problems, {
      'problem-1': { competitiveness: 5, economic: 4, urgency: 5, feasibility: 4, information: 5 },
      'problem-2': { competitiveness: 4, economic: 3, urgency: 3, feasibility: 5, information: 4 },
      'problem-3': { competitiveness: 3, economic: 4, urgency: 3, feasibility: 2, information: 3 },
    });

    expect(prio.rows[0]?.weightedScore).toBeCloseTo(4.60, 2);
    expect(prio.rows[0]?.rank).toBe(1);
    expect(prio.rows[1]?.weightedScore).toBeCloseTo(3.75, 2);
    expect(prio.rows[1]?.rank).toBe(2);
    expect(prio.rows[2]?.weightedScore).toBeCloseTo(3.10, 2);
    expect(prio.rows[2]?.rank).toBe(3);
    expect(prio.recommendedIds).toEqual(['problem-1']);
    expect(prio.hasTieAtTop).toBe(false);
  });

  it('CASO DE PRUEBA 4: Valor actual 4.5 días, Meta 2 días -> Reducción esperada 55.56%', () => {
    const ind: PreliminaryIndicator = {
      id: 'ind-1',
      name: 'Tiempo promedio de inscripción',
      definition: 'Días hábiles promedio',
      formula: 'Suma días / total',
      unit: 'días hábiles',
      isCurrentValuePending: false,
      currentValue: 4.5,
      howToObtain: '',
      direction: 'disminuir',
      targetValue: 2,
      targetMin: null,
      targetMax: null,
      source: 'Sistema',
      frequency: 'Semanal',
      responsible: 'Control Escolar',
    };

    const gap = calculateIndicatorGap(ind);
    expect(gap.status).toBe('calculated');
    expect(gap.absoluteDiff).toBeCloseTo(2.5, 2);
    expect(gap.percentage).toBeCloseTo(55.56, 2);
  });
});

describe('Casos borde y reglas metodológicas adicionales', () => {
  it('Excluye "Sin información suficiente" y exige mínimo 3 respuestas numéricas por dimensión', () => {
    const incomplete = calculatePositioning({
      prod_resources: 4,
      prod_processes: 4,
      prod_technology: 'insufficient',
      prod_timeCost: 'insufficient',
      prod_errorReduction: 'insufficient',
      comp_differentiation: 4,
      comp_attraction: 5,
      comp_retention: 4,
      comp_adaptation: 'insufficient',
      comp_innovation: 'insufficient',
    });

    expect(incomplete.productivityEvaluatedCount).toBe(2);
    expect(incomplete.productivityAverage).toBe(4);
    expect(incomplete.isValidForClassification).toBe(false);
    expect(incomplete.quadrant).toBeNull();

    const validWithInsufficient = calculatePositioning({
      prod_resources: 4,
      prod_processes: 4,
      prod_technology: 4,
      prod_timeCost: 'insufficient',
      prod_errorReduction: 'insufficient',
      comp_differentiation: 3,
      comp_attraction: 3,
      comp_retention: 3,
      comp_adaptation: 'insufficient',
      comp_innovation: 'insufficient',
    });

    expect(validWithInsufficient.productivityEvaluatedCount).toBe(3);
    expect(validWithInsufficient.productivityAverage).toBe(4);
    expect(validWithInsufficient.competitivenessAverage).toBe(3);
    expect(validWithInsufficient.isValidForClassification).toBe(true);
    expect(validWithInsufficient.quadrant).toBe('Eficiencia sin diferenciación');
  });

  it('Respeta límites exactos de clasificación (3.5 sin redondear y rangos 1-5, 6-10, 11-15, 16-25)', () => {
    expect(classifyQuadrant(3.49, 3.5)).toBe('Diferenciación con ineficiencias');
    expect(classifyQuadrant(3.5, 3.5)).toBe('Excelencia competitiva');
    expect(classifyQuadrant(3.49, 3.49)).toBe('Vulnerabilidad organizacional');
    expect(classifyQuadrant(3.5, 3.49)).toBe('Eficiencia sin diferenciación');

    expect(classifyExposure(1)).toBe('Baja');
    expect(classifyExposure(5)).toBe('Baja');
    expect(classifyExposure(6)).toBe('Moderada');
    expect(classifyExposure(10)).toBe('Moderada');
    expect(classifyExposure(11)).toBe('Alta');
    expect(classifyExposure(15)).toBe('Alta');
    expect(classifyExposure(16)).toBe('Muy alta');
    expect(classifyExposure(25)).toBe('Muy alta');
  });

  it('Conserva empates en tendencias y en matriz de priorización', () => {
    const trends = DEFAULT_TRENDS.map((t, i) => ({
      ...t,
      impact: i < 2 ? (4 as const) : (2 as const),
      probability: i < 2 ? (4 as const) : (2 as const),
      classification: 'amenaza' as const,
    }));
    const trendsCalc = calculateTrendsAnalysis(trends);
    expect(trendsCalc.maxThreatExposure).toBe(16);
    expect(trendsCalc.topThreatIds).toHaveLength(2);

    const lab = createEmptyLab01();
    const prioTie = calculatePrioritization(lab.stage04.problems, {
      'problem-1': { competitiveness: 4, economic: 4, urgency: 4, feasibility: 4, information: 4 },
      'problem-2': { competitiveness: 4, economic: 4, urgency: 4, feasibility: 4, information: 4 },
      'problem-3': { competitiveness: 2, economic: 2, urgency: 2, feasibility: 2, information: 2 },
    });
    expect(prioTie.hasTieAtTop).toBe(true);
    expect(prioTie.recommendedIds).toEqual(['problem-1', 'problem-2']);
    expect(prioTie.rows[0]?.rank).toBe(1);
    expect(prioTie.rows[1]?.rank).toBe(1);
    expect(prioTie.rows[2]?.rank).toBe(3);
  });

  it('Evita división entre cero en indicadores con valor inicial 0 y soporta valor pendiente', () => {
    const zeroIndicator: PreliminaryIndicator = {
      id: 'ind-2',
      name: 'Quejas formales',
      definition: 'Número de quejas mensuales',
      formula: 'Conteo mensual',
      unit: 'quejas',
      isCurrentValuePending: false,
      currentValue: 0,
      howToObtain: '',
      direction: 'aumentar',
      targetValue: 5,
      targetMin: null,
      targetMax: null,
      source: 'CRM',
      frequency: 'Mensual',
      responsible: 'Servicio',
    };
    const zeroGap = calculateIndicatorGap(zeroIndicator);
    expect(zeroGap.status).toBe('zero_baseline');
    expect(zeroGap.absoluteDiff).toBe(5);
    expect(zeroGap.percentage).toBeNull();

    const pendingIndicator: PreliminaryIndicator = {
      ...zeroIndicator,
      isCurrentValuePending: true,
      currentValue: null,
      howToObtain: 'Auditoría de bitácora',
    };
    expect(calculateIndicatorGap(pendingIndicator).status).toBe('pending');
  });

  it('Cuenta palabras y sanitiza nombres de archivo PDF con acentos', () => {
    expect(countWords('   ')).toBe(0);
    expect(countWords('Una   universidad\nprivada   regional.')).toBe(4);
    expect(buildPdfFileName('María José Peña Núñez')).toBe('Laboratorio_01_Maria_Jose_Pena_Nunez.pdf');
  });
});
