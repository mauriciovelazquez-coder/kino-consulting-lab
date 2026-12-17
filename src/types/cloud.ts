import type { DossierRecord, ExportedDossierFile } from './dossier';

export type UserRole = 'ESTUDIANTE' | 'PROFESOR';
export type AuthorizationStatus = 'ACTIVO' | 'PENDIENTE' | 'REVOCADO';
export type AuthPolicyMode = 'ALLOWLIST' | 'OPEN_AUTHENTICATED';

export interface AuthenticatedGoogleUser {
  sub: string;
  email: string;
  name: string;
  picture: string;
  role: UserRole;
}

export interface CloudAuthSession {
  user: AuthenticatedGoogleUser;
  authorized: boolean;
  authorizationStatus: AuthorizationStatus;
  sessionToken: string | null;
  sessionExpiresAt: string | null;
  idToken?: string;
  privacyConsentAcceptedAt: string;
}

export type CloudSyncStatus =
  | 'local_only'
  | 'syncing'
  | 'synced'
  | 'offline_pending'
  | 'reauth_required'
  | 'unauthorized_student'
  | 'sync_error';

export type SyncTriggerReason =
  | 'login_initial'
  | 'stage_complete'
  | 'interval_60s'
  | 'save_and_exit'
  | 'reconnect'
  | 'conflict_resolved'
  | 'manual_retry';

export interface CloudPdfEvidenceMeta {
  labId: string;
  labNumber: string;
  fileName: string;
  fileId: string;
  url: string;
  updatedAt: string;
  sizeBytes: number;
}

export interface CloudVersionHistoryItem {
  fileId: string;
  fileName: string;
  mimeType: string;
  updatedAt: string;
  sizeBytes: number;
  url: string;
}

export interface CloudConflictState {
  localDossier: DossierRecord;
  cloudDossier: DossierRecord;
  localUpdatedAt: string;
  cloudUpdatedAt: string;
  recommendedWinner: 'local' | 'cloud';
  cloudJsonUrl?: string;
}

export interface CloudFinalizeResult {
  evidenceDelivered: boolean;
  professorAccessConfirmed: boolean;
  completedAt: string;
  syncedAt: string;
  labId: string;
  pdfFileName: string;
  pdfFileId: string;
  pdfUrl: string;
  jsonFileId: string;
  jsonUrl: string;
  studentFolderName: string;
}

export interface TeacherDashboardMetrics {
  registeredStudents: number;
  labsStarted: number;
  labsCompleted: number;
  evidencesReceived: number;
  averageProgressPercent: number;
  pendingActivities: number;
}

export interface TeacherStudentLabRow {
  studentId: string;
  studentName: string;
  email: string;
  organizationName: string;
  labNumber: string;
  labName: string;
  status: string;
  progressPercent: number;
  currentStage: string;
  startedAt: string;
  updatedAt: string;
  completedAt: string;
  pdfUrl: string;
  jsonUrl: string;
}

export interface TeacherAuthorizationEntry {
  email: string;
  status: AuthorizationStatus;
  name: string;
  googleSub: string;
  registeredAt: string;
  authorizedBy: string;
}

export interface TeacherDashboardData {
  metrics: TeacherDashboardMetrics;
  rows: TeacherStudentLabRow[];
  authorizations: TeacherAuthorizationEntry[];
  authPolicyMode: AuthPolicyMode;
  links: {
    spreadsheetUrl: string;
    rootFolderUrl: string;
    dossiersFolderUrl: string;
  };
}

export interface TeacherStudentDetailData {
  studentId: string;
  studentFolderUrl: string;
  jsonUrl: string;
  dossier: (ExportedDossierFile & {
    owner?: {
      googleSub?: string;
      email?: string;
      googleName?: string;
    };
  }) | null;
  evidences: CloudPdfEvidenceMeta[];
  previousDeliveries: CloudVersionHistoryItem[];
}

export interface CloudApiSuccessResponse<T> {
  ok: true;
  data: T;
  refreshedSessionToken?: string;
  refreshedSessionExpiresAt?: string;
  serverTime: string;
}

export interface CloudApiErrorResponse {
  ok: false;
  errorCode: string;
  error: string;
  serverTime?: string;
}

export type CloudApiResponse<T> = CloudApiSuccessResponse<T> | CloudApiErrorResponse;
