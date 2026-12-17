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
});
