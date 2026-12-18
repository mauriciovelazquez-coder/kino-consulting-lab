import type { DossierRecord, ExportedDossierFile } from '../types/dossier';
import type {
  AuthenticatedGoogleUser,
  AuthorizationStatus,
  AuthPolicyMode,
  CloudApiResponse,
  CloudFinalizeResult,
  CloudPdfEvidenceMeta,
  SyncTriggerReason,
  TeacherDashboardData,
  TeacherStudentDetailData,
} from '../types/cloud';
import { buildExportableJson } from '../domain/migrations';
import { getLab02FromDossier, isLab02MeaningfullyPopulated } from '../domain/lab02';

export class CloudServiceError extends Error {
  public readonly errorCode: string;

  constructor(errorCode: string, message: string) {
    super(message);
    this.name = 'CloudServiceError';
    this.errorCode = errorCode;
  }
}

export interface AuthCredentials {
  sessionToken?: string | null;
  idToken?: string | null;
}

export interface LoginResponseData {
  user: AuthenticatedGoogleUser;
  authorized: boolean;
  authorizationStatus: AuthorizationStatus;
  sessionToken: string | null;
  sessionExpiresAt: string | null;
}

export interface CloudGetDossierResponseData {
  exists: boolean;
  dossier: (ExportedDossierFile & {
    cloudSyncedAt?: string;
    owner?: { googleSub?: string; email?: string; googleName?: string };
  }) | null;
  cloudUpdatedAt: string | null;
  jsonUrl?: string;
  evidences: CloudPdfEvidenceMeta[];
  versionsCount: number;
}

export interface CloudSyncResponseData {
  synced: boolean;
  syncedAt: string;
  studentFolderName: string;
  jsonFileId: string;
  jsonUrl: string;
  pdfUrl: string;
}

/**
 * Convierte un Blob binario (ej. PDF generado por @react-pdf/renderer) a Base64 sin desbordar la pila.
 */
export async function blobToBase64(blob: Blob): Promise<string> {
  const buffer = await blob.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const slice = bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

/**
 * Genera una huella determinista del contenido académico de un expediente (ignorando marcas de exportación)
 * para evitar solicitudes de red innecesarias y detectar conflictos reales entre versiones.
 */
export function computeDossierContentFingerprint(dossier: DossierRecord): string {
  const lab02 = getLab02FromDossier(dossier);
  const normalizedAdditional: Record<string, unknown> = {
    ...(dossier.labs.additionalLabs ?? {}),
    'lab-02': {
      currentStage: lab02.currentStage,
      completed: lab02.completed,
      stage01: lab02.stage01,
      stage02: lab02.stage02,
      stage03: lab02.stage03,
      stage04: lab02.stage04,
      stage05: lab02.stage05,
    },
  };
  const normalized = {
    projectTitle: dossier.projectTitle,
    completedLabIds: [...dossier.completedLabIds].sort(),
    organizationProfile: dossier.organizationProfile,
    lab01: {
      currentStage: dossier.labs.lab01.currentStage,
      completed: dossier.labs.lab01.completed,
      stage01: dossier.labs.lab01.stage01,
      stage02: dossier.labs.lab01.stage02,
      stage03: dossier.labs.lab01.stage03,
      stage04: dossier.labs.lab01.stage04,
      stage05: dossier.labs.lab01.stage05,
      stage06: dossier.labs.lab01.stage06,
    },
    additionalLabs: normalizedAdditional,
  };
  return JSON.stringify(normalized);
}

/**
 * Determina si un expediente local contiene capturas reales del estudiante (para distinguir un navegador limpio de un conflicto).
 */
export function isDossierMeaningfullyPopulated(dossier: DossierRecord): boolean {
  const org = dossier.organizationProfile;
  const hasOrgData = Boolean(
    org.studentName.trim() ||
      org.organizationName.trim() ||
      org.sector.trim() ||
      org.productsServices.trim() ||
      org.valueProposal.trim()
  );
  const lab01 = dossier.labs.lab01;
  const lab02 = getLab02FromDossier(dossier);
  const hasLabProgress =
    lab01.completed ||
    lab01.calculated.progressPercent > 0 ||
    lab01.currentStage > 1 ||
    isLab02MeaningfullyPopulated(lab02) ||
    dossier.completedLabIds.length > 0;
  return hasOrgData || hasLabProgress;
}

/**
 * Envía una petición POST compatible con GitHub Pages y Google Apps Script (`Content-Type: text/plain;charset=utf-8`
 * evita preflight OPTIONS en script.google.com y sigue la redirección 302 con CORS habilitado).
 */
async function postToAppsScript<T>(
  appsScriptUrl: string,
  action: string,
  credentials: AuthCredentials,
  payload: Record<string, unknown> = {},
  timeoutMs = 45000
): Promise<{ data: T; refreshedSessionToken?: string; refreshedSessionExpiresAt?: string }> {
  const trimmedUrl = appsScriptUrl.trim();
  if (!trimmedUrl) {
    throw new CloudServiceError(
      'BACKEND_NOT_CONFIGURED',
      'La URL del servicio Google Apps Script aún no está configurada.'
    );
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const requestBody = JSON.stringify({
      action,
      sessionToken: credentials.sessionToken ?? undefined,
      idToken: credentials.idToken ?? undefined,
      payload,
    });

    const response = await fetch(trimmedUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      redirect: 'follow',
      body: requestBody,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new CloudServiceError(
        'NETWORK_HTTP_ERROR',
        `El servidor respondió con estado HTTP ${response.status}.`
      );
    }

    const rawText = await response.text();
    let parsed: CloudApiResponse<T>;
    try {
      parsed = JSON.parse(rawText) as CloudApiResponse<T>;
    } catch {
      throw new CloudServiceError(
        'INVALID_SERVER_RESPONSE',
        'El servicio de Google Apps Script devolvió una respuesta no válida. Verifica que el despliegue Web App tenga acceso habilitado.'
      );
    }

    if (!parsed.ok) {
      throw new CloudServiceError(parsed.errorCode || 'SERVER_ERROR', parsed.error);
    }

    return {
      data: parsed.data,
      refreshedSessionToken: parsed.refreshedSessionToken,
      refreshedSessionExpiresAt: parsed.refreshedSessionExpiresAt,
    };
  } catch (err) {
    if (err instanceof CloudServiceError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new CloudServiceError(
        'NETWORK_TIMEOUT',
        'Tiempo de espera agotado al conectar con Google Drive.'
      );
    }
    throw new CloudServiceError(
      'NETWORK_OFFLINE',
      'No fue posible conectar con Google Drive. Tus cambios siguen resguardados en este dispositivo.'
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function loginWithGoogleIdToken(
  appsScriptUrl: string,
  idToken: string
): Promise<LoginResponseData> {
  const res = await postToAppsScript<LoginResponseData>(
    appsScriptUrl,
    'auth.login',
    { idToken },
    {}
  );
  return res.data;
}

export async function fetchStudentCloudDossier(
  appsScriptUrl: string,
  credentials: AuthCredentials
): Promise<CloudGetDossierResponseData> {
  const res = await postToAppsScript<CloudGetDossierResponseData>(
    appsScriptUrl,
    'dossier.get',
    credentials,
    {}
  );
  return res.data;
}

export async function syncStudentCloudDossier(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  dossier: DossierRecord,
  reason: SyncTriggerReason
): Promise<CloudSyncResponseData> {
  if (dossier.id === 'demo') {
    throw new CloudServiceError(
      'DEMO_SYNC_FORBIDDEN',
      'El expediente de demostración está aislado y nunca se sincroniza con Google Drive.'
    );
  }

  const exportPayload = buildExportableJson(dossier);
  const res = await postToAppsScript<CloudSyncResponseData>(
    appsScriptUrl,
    'dossier.sync',
    credentials,
    {
      isDemo: false,
      reason,
      dossier: exportPayload,
    }
  );
  return res.data;
}

export async function saveCloudConflictBackup(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  dossierToBackup: DossierRecord,
  backupReason: string
): Promise<{ backedUp: boolean; backedUpAt: string }> {
  if (dossierToBackup.id === 'demo') {
    throw new CloudServiceError('DEMO_SYNC_FORBIDDEN', 'No se sincronizan datos demo.');
  }
  const exportPayload = buildExportableJson(dossierToBackup);
  const res = await postToAppsScript<{ backedUp: boolean; backedUpAt: string }>(
    appsScriptUrl,
    'dossier.conflictBackup',
    credentials,
    {
      isDemo: false,
      backupReason,
      dossier: exportPayload,
    }
  );
  return res.data;
}

export async function finalizeStudentLabInCloud(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  dossier: DossierRecord,
  labId: string,
  pdfBlob: Blob
): Promise<CloudFinalizeResult> {
  if (dossier.id === 'demo') {
    throw new CloudServiceError(
      'DEMO_SYNC_FORBIDDEN',
      'El modo demostración no envía evidencias al expediente académico real.'
    );
  }

  const pdfBase64 = await blobToBase64(pdfBlob);
  const exportPayload = buildExportableJson(dossier);

  const res = await postToAppsScript<CloudFinalizeResult>(
    appsScriptUrl,
    'lab.finalize',
    credentials,
    {
      isDemo: false,
      labId,
      pdfBase64,
      dossier: exportPayload,
    },
    60000
  );
  return res.data;
}

export async function fetchTeacherDashboard(
  appsScriptUrl: string,
  credentials: AuthCredentials
): Promise<TeacherDashboardData> {
  const res = await postToAppsScript<TeacherDashboardData>(
    appsScriptUrl,
    'teacher.dashboard',
    credentials,
    {}
  );
  return res.data;
}

export async function fetchTeacherStudentDetail(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  studentId: string
): Promise<TeacherStudentDetailData> {
  const res = await postToAppsScript<TeacherStudentDetailData>(
    appsScriptUrl,
    'teacher.studentDetail',
    credentials,
    { studentId }
  );
  return res.data;
}

export async function manageTeacherAuthorizations(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  emails: string[],
  status: 'ACTIVO' | 'REVOCADO'
): Promise<{ updatedCount: number; status: string }> {
  const res = await postToAppsScript<{ updatedCount: number; status: string }>(
    appsScriptUrl,
    'teacher.authorizeEmails',
    credentials,
    { emails, status }
  );
  return res.data;
}

export async function updateTeacherAuthPolicy(
  appsScriptUrl: string,
  credentials: AuthCredentials,
  mode: AuthPolicyMode
): Promise<{ authPolicyMode: AuthPolicyMode }> {
  const res = await postToAppsScript<{ authPolicyMode: AuthPolicyMode }>(
    appsScriptUrl,
    'teacher.setAuthPolicy',
    credentials,
    { mode }
  );
  return res.data;
}
