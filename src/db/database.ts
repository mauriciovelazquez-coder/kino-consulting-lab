import Dexie, { type Table } from 'dexie';
import type { DossierRecord } from '../types/dossier';
import { createDemoDossier } from '../domain/demoData';
import { createEmptyDossier, migrateStoredDossier } from '../domain/migrations';

export interface AppSettingsRow {
  key: string;
  value: string;
}

class KinoConsultingLabDatabase extends Dexie {
  dossiers!: Table<DossierRecord, 'primary' | 'demo'>;
  settings!: Table<AppSettingsRow, string>;

  constructor() {
    super('KinoConsultingLabDB');
    this.version(1).stores({
      dossiers: 'id, updatedAt, schemaVersion',
      settings: 'key',
    });
  }
}

export const db = new KinoConsultingLabDatabase();

export async function loadOrCreateDossier(mode: 'primary' | 'demo'): Promise<DossierRecord> {
  const existing = await db.dossiers.get(mode);
  if (existing) {
    return migrateStoredDossier(existing);
  }

  const initial = mode === 'demo' ? createDemoDossier() : createEmptyDossier('primary');
  await db.dossiers.put(initial);
  return initial;
}

export async function saveDossierRecord(record: DossierRecord): Promise<DossierRecord> {
  const updated: DossierRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };
  await db.dossiers.put(updated);
  return updated;
}

export async function resetPrimaryDossier(): Promise<DossierRecord> {
  await db.dossiers.delete('primary');
  const fresh = createEmptyDossier('primary');
  await db.dossiers.put(fresh);
  return fresh;
}

export async function resetDemoDossier(): Promise<DossierRecord> {
  const freshDemo = createDemoDossier();
  await db.dossiers.put(freshDemo);
  return freshDemo;
}

export async function getActiveMode(): Promise<'primary' | 'demo'> {
  const row = await db.settings.get('activeMode');
  return row?.value === 'demo' ? 'demo' : 'primary';
}

export async function setActiveMode(mode: 'primary' | 'demo'): Promise<void> {
  await db.settings.put({ key: 'activeMode', value: mode });
}
