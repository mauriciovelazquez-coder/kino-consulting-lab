import { describe, expect, it } from 'vitest';
import { createEmptyOrganizationProfile } from '../domain/migrations';
import {
  buildPrefilledOpportunityStatement,
  calculateLab02EconomicValue,
  createEmptyLab02,
  getLab02Stage05Feedback,
  validateLab02Completeness,
} from '../domain/lab02';
import { createDemoDossier } from '../domain/demoData';
import { getLab02FromDossier } from '../domain/lab02';

describe('Laboratorio 02 — Cálculos económicos, validación y retroalimentación', () => {
  it('Calcula exactamente el caso ejemplo: 400 → 200 × $300 × 6 meses = $360,000', () => {
    const lab02 = createEmptyLab02();
    lab02.stage04.direction = 'disminuir';
    lab02.stage04.currentSituation = 400;
    lab02.stage04.proposedTarget = 200;
    lab02.stage04.unitEconomicValue = 300;
    lab02.stage04.periodCount = 6;
    lab02.stage04.periodUnit = 'meses';

    const calc = calculateLab02EconomicValue(lab02.stage04);
    expect(calc.status).toBe('calculated');
    expect(calc.estimatedImprovementPerPeriod).toBe(200);
    expect(calc.valuePerPeriod).toBe(60000);
    expect(calc.totalPotentialValue).toBe(360000);
  });

  it('Calcula correctamente mejoras en sentido aumentar y valores en cero sin NaN', () => {
    const lab02 = createEmptyLab02();
    lab02.stage04.direction = 'aumentar';
    lab02.stage04.currentSituation = 0;
    lab02.stage04.proposedTarget = 50;
    lab02.stage04.unitEconomicValue = 100;
    lab02.stage04.periodCount = 4;
    lab02.stage04.periodUnit = 'meses';

    const calcInc = calculateLab02EconomicValue(lab02.stage04);
    expect(calcInc.status).toBe('calculated');
    expect(calcInc.estimatedImprovementPerPeriod).toBe(50);
    expect(calcInc.valuePerPeriod).toBe(5000);
    expect(calcInc.totalPotentialValue).toBe(20000);

    // Valor unitario en 0
    lab02.stage04.unitEconomicValue = 0;
    const calcZero = calculateLab02EconomicValue(lab02.stage04);
    expect(calcZero.status).toBe('calculated');
    expect(calcZero.totalPotentialValue).toBe(0);
    expect(Number.isNaN(calcZero.totalPotentialValue)).toBe(false);
  });

  it('Rechaza metas con sentido inválido evitando valores negativos', () => {
    const lab02 = createEmptyLab02();
    lab02.stage04.direction = 'disminuir';
    lab02.stage04.currentSituation = 100;
    lab02.stage04.proposedTarget = 150;
    lab02.stage04.unitEconomicValue = 200;
    lab02.stage04.periodCount = 6;

    const calc = calculateLab02EconomicValue(lab02.stage04);
    expect(calc.status).toBe('invalid_direction');
    expect(calc.totalPotentialValue).toBeNull();
  });

  it('Maneja línea base pendiente sin inventar valores ni producir NaN', () => {
    const lab02 = createEmptyLab02();
    lab02.stage04.isBaselinePending = true;
    lab02.stage04.currentSituation = null;
    lab02.stage04.proposedTarget = null;
    const calc = calculateLab02EconomicValue(lab02.stage04);
    expect(calc.status).toBe('pending_baseline');
    expect(calc.estimatedImprovementPerPeriod).toBeNull();
    expect(calc.valuePerPeriod).toBeNull();
    expect(calc.totalPotentialValue).toBeNull();
  });

  it('Valida "No resulta aplicable" exigiendo justificación en Etapa 3', () => {
    const demo = createDemoDossier();
    const lab02 = getLab02FromDossier(demo);
    // Demo tiene bioinformacion como notApplicable con justificación => completo
    const okCheck = validateLab02Completeness(demo.organizationProfile, lab02);
    expect(okCheck.stage03Complete).toBe(true);
    expect(okCheck.missingItems).toHaveLength(0);

    // Quitar justificación => debe marcar incompleta la etapa 3
    lab02.stage03.perspectives[3].notApplicable = true;
    lab02.stage03.perspectives[3].notApplicableJustification = '   ';
    const failCheck = validateLab02Completeness(demo.organizationProfile, lab02);
    expect(failCheck.stage03Complete).toBe(false);
    expect(
      failCheck.missingItems.some((m) => m.stage === 3 && m.label.includes('No resulta aplicable'))
    ).toBe(true);
  });

  it('Detecta declaraciones enfocadas únicamente en implementar software sin valor ni meta', () => {
    const lab02 = createEmptyLab02();
    lab02.stage05.executiveOpportunityStatement = 'Implementar un software nuevo en la empresa.';
    const warnings = getLab02Stage05Feedback(lab02);
    expect(warnings.some((w) => w.level === 'warning')).toBe(true);

    const profile = createEmptyOrganizationProfile();
    profile.studentName = 'Ana';
    const demo = createDemoDossier();
    const prefilled = buildPrefilledOpportunityStatement(getLab02FromDossier(demo));
    expect(prefilled).toContain('Ayudar a Instituto Tecnológico del Desierto, A.C.');
    expect(prefilled).toContain('valor económico potencial de $120,000 en 6 meses');
  });
});
