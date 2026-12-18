import Dexie, { type Table } from 'dexie';
import type { GoogleIntegrationConfig } from '../config/google';
import type { CloudAuthSession } from '../types/cloud';
import type { DossierRecord } from '../types/dossier';
import { createDemoDossier } from '../domain/demoData';
import { buildExportableJson, createEmptyDossier, migrateStoredDossier } from '../domain/migrations';

export interface AppSettingsRow {
  key: string;
  value: string;
}

export interface StoredCloudMetadata {
  primaryOwnerGoogleSub: string | null;
  primaryOwnerEmail: string | null;
  lastCloudSyncedAt: string | null;
  lastSyncedFingerprint: string | null;
  pendingCloudSync: boolean;
  lab01CloudDelivery: {
    deliveredAt: string;
    pdfUrl: string;
    jsonUrl: string;
    studentFolderName: string;
  } | null;
  lab02CloudDelivery: {
    deliveredAt: string;
    pdfUrl: string;
    jsonUrl: string;
    studentFolderName: string;
  } | null;
}

export const DEFAULT_CLOUD_METADATA: StoredCloudMetadata = {
  primaryOwnerGoogleSub: null,
  primaryOwnerEmail: null,
  lastCloudSyncedAt: null,
  lastSyncedFingerprint: null,
  pendingCloudSync: false,
  lab01CloudDelivery: null,
  lab02CloudDelivery: null,
};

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

export async function saveDossierRecord(
  record: DossierRecord,
  options?: { preserveUpdatedAt?: boolean }
): Promise<DossierRecord> {
  const updated: DossierRecord = {
    ...record,
    updatedAt: options?.preserveUpdatedAt ? record.updatedAt : new Date().toISOString(),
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

export async function getStoredCloudSession(): Promise<CloudAuthSession | null> {
  const row = await db.settings.get('cloudAuthSession');
  if (!row?.value) return null;
  try {
    return JSON.parse(row.value) as CloudAuthSession;
  } catch {
    return null;
  }
}

export async function setStoredCloudSession(session: CloudAuthSession | null): Promise<void> {
  if (!session) {
    await db.settings.delete('cloudAuthSession');
    return;
  }
  await db.settings.put({
    key: 'cloudAuthSession',
    value: JSON.stringify(session),
  });
}

export async function getStoredCloudMetadata(): Promise<StoredCloudMetadata> {
  const row = await db.settings.get('cloudSyncMetadata');
  if (!row?.value) return { ...DEFAULT_CLOUD_METADATA };
  try {
    const parsed = JSON.parse(row.value) as Partial<StoredCloudMetadata>;
    return {
      ...DEFAULT_CLOUD_METADATA,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_CLOUD_METADATA };
  }
}

export async function setStoredCloudMetadata(meta: StoredCloudMetadata): Promise<void> {
  await db.settings.put({
    key: 'cloudSyncMetadata',
    value: JSON.stringify(meta),
  });
}

export async function saveLocalConflictBackupSnapshot(
  dossierToBackup: DossierRecord,
  reason: string
): Promise<string> {
  const backedUpAt = new Date().toISOString();
  const payload = {
    backedUpAt,
    reason,
    dossier: buildExportableJson(dossierToBackup),
  };
  const serialized = JSON.stringify(payload);
  await db.settings.put({ key: 'lastConflictBackup', value: serialized });
  await db.settings.put({ key: `conflictBackup_${backedUpAt}`, value: serialized });
  return backedUpAt;
}

export async function getStoredGoogleConfigOverride(): Promise<Partial<GoogleIntegrationConfig> | null> {
  const row = await db.settings.get('googleConfigOverride');
  if (!row?.value) return null;
  try {
    return JSON.parse(row.value) as Partial<GoogleIntegrationConfig>;
  } catch {
    return null;
  }
}

export async function setStoredGoogleConfigOverride(
  override: Partial<GoogleIntegrationConfig> | null
): Promise<void> {
  if (!override) {
    await db.settings.delete('googleConfigOverride');
    return;
  }
  await db.settings.put({
    key: 'googleConfigOverride',
    value: JSON.stringify(override),
  });
}
