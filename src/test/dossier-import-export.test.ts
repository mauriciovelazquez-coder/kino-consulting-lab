import { describe, expect, it } from 'vitest';
import { db, loadOrCreateDossier, resetPrimaryDossier, saveDossierRecord } from '../db/database';
import { createDemoDossier } from '../domain/demoData';
import { buildExportableJson, parseAndMigrateImportedJson } from '../domain/migrations';

describe('Persistencia IndexedDB (Dexie) e Importación/Exportación JSON con Zod', () => {
  it('Mantiene separados el expediente real y el modo demostración en IndexedDB', async () => {
    await db.dossiers.clear();
    const primary = await loadOrCreateDossier('primary');
    const demo = await loadOrCreateDossier('demo');

    expect(primary.id).toBe('primary');
    expect(demo.id).toBe('demo');
    expect(primary.organizationProfile.organizationName).toBe('');
    expect(demo.organizationProfile.organizationName).toContain('Instituto Tecnológico del Desierto');

    primary.organizationProfile.studentName = 'Carlos Prueba';
    await saveDossierRecord(primary);

    const reloadedPrimary = await loadOrCreateDossier('primary');
    const reloadedDemo = await loadOrCreateDossier('demo');
    expect(reloadedPrimary.organizationProfile.studentName).toBe('Carlos Prueba');
    expect(reloadedDemo.organizationProfile.studentName).toContain('Demo');

    await resetPrimaryDossier();
    const wipedPrimary = await loadOrCreateDossier('primary');
    expect(wipedPrimary.organizationProfile.studentName).toBe('');
  });

  it('Exporta, importa, valida y recalcula resultados desde las respuestas puras', () => {
    const demo = createDemoDossier();
    const exported = buildExportableJson(demo);
    // Alterar intencionalmente un valor calculado antes de importar para comprobar recálculo
    const tampered = JSON.parse(JSON.stringify(exported)) as Record<string, unknown>;
    const labs = tampered.labs as Record<string, unknown>;
    const lab01 = labs.lab01 as Record<string, unknown>;
    lab01.calculated = { positioning: { productivityAverage: 999 } };

    const result = parseAndMigrateImportedJson(tampered, 'primary');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.dossier.id).toBe('primary');
      expect(result.dossier.labs.lab01.calculated.positioning.productivityAverage).toBeCloseTo(2.4, 2);
      expect(result.dossier.labs.lab01.calculated.positioning.competitivenessAverage).toBeCloseTo(4.0, 2);
    }
  });

  it('Rechaza archivos JSON inválidos o con versión futura no soportada', () => {
    expect(parseAndMigrateImportedJson(null).ok).toBe(false);
    expect(parseAndMigrateImportedJson({ app: 'otro-sistema' }).ok).toBe(false);

    const demo = createDemoDossier();
    const future = { ...buildExportableJson(demo), schemaVersion: 99 };
    const res = parseAndMigrateImportedJson(future);
    expect(res.ok).toBe(false);
  });

  it('Mantiene retrocompatibilidad al importar JSON v1 sin Laboratorio 02 y recalcula Lab 02 cuando existe', () => {
    const demo = createDemoDossier();
    const exported = buildExportableJson(demo);

    // 1. Simular expediente v1 antiguo únicamente con Lab 01 (additionalLabs vacío)
    const legacyV1 = JSON.parse(JSON.stringify(exported)) as Record<string, unknown>;
    (legacyV1.labs as Record<string, unknown>).additionalLabs = {};
    legacyV1.completedLabIds = ['lab-01'];

    const legacyRes = parseAndMigrateImportedJson(legacyV1, 'primary');
    expect(legacyRes.ok).toBe(true);
    if (legacyRes.ok) {
      expect(legacyRes.dossier.labs.lab01.completed).toBe(true);
      expect(legacyRes.dossier.completedLabIds).toEqual(['lab-01']);
      const lab02 = legacyRes.dossier.labs.additionalLabs['lab-02'] as {
        completed: boolean;
        calculated: { progressPercent: number };
      };
      expect(lab02.completed).toBe(false);
      expect(lab02.calculated.progressPercent).toBe(0);
    }

    // 2. Alterar el cálculo derivado de Lab 02 antes de importar para verificar recálculo determinista
    const tamperedLab02 = JSON.parse(JSON.stringify(exported)) as Record<string, unknown>;
    const labsObj = tamperedLab02.labs as Record<string, unknown>;
    const addLabs = labsObj.additionalLabs as Record<string, Record<string, unknown>>;
    addLabs['lab-02']!.calculated = {
      economicValue: { status: 'calculated', totalPotentialValue: 9999999 },
      progressPercent: 1,
    };
    const recalcRes = parseAndMigrateImportedJson(tamperedLab02, 'primary');
    expect(recalcRes.ok).toBe(true);
    if (recalcRes.ok) {
      const lab02 = recalcRes.dossier.labs.additionalLabs['lab-02'] as {
        calculated: {
          economicValue: { totalPotentialValue: number };
          progressPercent: number;
        };
      };
      expect(lab02.calculated.economicValue.totalPotentialValue).toBe(120000);
      expect(lab02.calculated.progressPercent).toBe(100);
    }
  });
});
