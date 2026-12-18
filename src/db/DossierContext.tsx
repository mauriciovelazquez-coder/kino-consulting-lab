import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  isGoogleBackendConfigured,
  loadRuntimeGoogleConfig,
  STATIC_GOOGLE_CONFIG,
  type GoogleIntegrationConfig,
} from '../config/google';
import type {
  CloudAuthSession,
  CloudConflictState,
  CloudFinalizeResult,
  CloudSyncStatus,
  SyncTriggerReason,
} from '../types/cloud';
import type {
  DossierRecord,
  Lab01Data,
  Lab02Data,
  OrganizationProfile,
  SaveStatus,
} from '../types/dossier';
import { recalculateDossier, validateLab01Completeness } from '../domain/calculations';
import {
  getLab02FromDossier,
  recalculateLab02,
  validateLab02Completeness,
} from '../domain/lab02';
import {
  buildExportableJson,
  createEmptyDossier,
  parseAndMigrateImportedJson,
} from '../domain/migrations';
import { generateLab01PdfBlob } from '../pdf/generateLab01Pdf';
import { generateLab02PdfBlob } from '../pdf/generateLab02Pdf';
import {
  CloudServiceError,
  computeDossierContentFingerprint,
  fetchStudentCloudDossier,
  finalizeStudentLabInCloud,
  isDossierMeaningfullyPopulated,
  loginWithGoogleIdToken,
  saveCloudConflictBackup,
  syncStudentCloudDossier,
} from '../services/googleCloudClient';
import { buildDossierJsonFileName } from '../utils/formatters';
import {
  DEFAULT_CLOUD_METADATA,
  getActiveMode,
  getStoredCloudMetadata,
  getStoredCloudSession,
  getStoredGoogleConfigOverride,
  loadOrCreateDossier,
  resetDemoDossier,
  resetPrimaryDossier,
  saveDossierRecord,
  saveLocalConflictBackupSnapshot,
  setActiveMode,
  setStoredCloudMetadata,
  setStoredCloudSession,
  setStoredGoogleConfigOverride,
  type StoredCloudMetadata,
} from '../db/database';

export interface FinalizeLabOutcome {
  ok: boolean;
  mode: 'cloud' | 'local';
  cloudResult?: CloudFinalizeResult;
  error?: string;
}

interface DossierContextValue {
  dossier: DossierRecord;
  mode: 'primary' | 'demo';
  isDemoMode: boolean;
  isLoading: boolean;
  saveStatus: SaveStatus;
  saveStatusMessage: string;
  lastSavedAt: string | null;
  // Configuración y sesión de Google
  googleConfig: GoogleIntegrationConfig;
  isGoogleConfigured: boolean;
  updateGoogleConfigOverride: (override: Partial<GoogleIntegrationConfig> | null) => Promise<void>;
  authSession: CloudAuthSession | null;
  isProfessor: boolean;
  isStudentAuthorized: boolean;
  cloudSyncStatus: CloudSyncStatus;
  cloudMetadata: StoredCloudMetadata;
  lastCloudSyncedAt: string | null;
  hasPendingCloudChanges: boolean;
  cloudErrorMessage: string | null;
  conflictState: CloudConflictState | null;
  accessModalOpen: boolean;
  openAccessModal: () => void;
  closeAccessModal: () => void;
  // Acciones de autenticación y sincronización
  signInWithGoogleCredential: (
    idToken: string,
    privacyConsentAccepted: boolean
  ) => Promise<{ ok: boolean; error?: string; role?: 'ESTUDIANTE' | 'PROFESOR' }>;
  signOutGoogle: (options?: { clearLocalPrimary?: boolean }) => Promise<void>;
  syncCloudNow: (reason: SyncTriggerReason) => Promise<boolean>;
  resolveCloudConflict: (choice: 'keep_local' | 'keep_cloud') => Promise<void>;
  finalizeLab01WithEvidence: () => Promise<FinalizeLabOutcome>;
  finalizeLab02WithEvidence: () => Promise<FinalizeLabOutcome>;
  exportSpecificDossierJson: (targetDossier: DossierRecord, suffixLabel?: string) => void;
  // Acciones existentes conservadas al 100%
  updateOrganizationProfile: (patch: Partial<OrganizationProfile>) => void;
  updateProjectTitle: (title: string) => void;
  updateLab01: (updater: (prev: Lab01Data) => Lab01Data) => void;
  updateLab02: (updater: (prev: Lab02Data) => Lab02Data) => void;
  flushSave: () => Promise<void>;
  switchMode: (targetMode: 'primary' | 'demo') => Promise<void>;
  resetDemo: () => Promise<void>;
  deletePrimaryDossier: () => Promise<void>;
  replacePrimaryWithImported: (imported: DossierRecord) => Promise<void>;
  exportCurrentDossierJson: () => void;
}

const DossierContext = createContext<DossierContextValue | null>(null);

export const DossierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<'primary' | 'demo'>('primary');
  const [dossier, setDossier] = useState<DossierRecord>(() => createEmptyDossier('primary'));
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Estado de integración Google Drive / Apps Script
  const [baseGoogleConfig, setBaseGoogleConfig] =
    useState<GoogleIntegrationConfig>(STATIC_GOOGLE_CONFIG);
  const [configOverride, setConfigOverride] =
    useState<Partial<GoogleIntegrationConfig> | null>(null);
  const [authSession, setAuthSession] = useState<CloudAuthSession | null>(null);
  const [cloudMetadata, setCloudMetadata] =
    useState<StoredCloudMetadata>(DEFAULT_CLOUD_METADATA);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('local_only');
  const [cloudErrorMessage, setCloudErrorMessage] = useState<string | null>(null);
  const [conflictState, setConflictState] = useState<CloudConflictState | null>(null);
  const [accessModalOpen, setAccessModalOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const googleConfig: GoogleIntegrationConfig = {
    googleClientId:
      configOverride?.googleClientId?.trim() || baseGoogleConfig.googleClientId,
    appsScriptUrl:
      configOverride?.appsScriptUrl?.trim() || baseGoogleConfig.appsScriptUrl,
    professorEmail: baseGoogleConfig.professorEmail,
    courseDriveFolderId: baseGoogleConfig.courseDriveFolderId,
  };
  const isGoogleConfigured = isGoogleBackendConfigured(googleConfig);

  const pendingTimerRef = useRef<number | null>(null);
  const latestDossierRef = useRef<DossierRecord>(dossier);
  const latestModeRef = useRef<'primary' | 'demo'>(mode);
  const authSessionRef = useRef<CloudAuthSession | null>(authSession);
  const cloudMetadataRef = useRef<StoredCloudMetadata>(cloudMetadata);
  const conflictRef = useRef<CloudConflictState | null>(conflictState);
  const googleConfigRef = useRef<GoogleIntegrationConfig>(googleConfig);
  const syncInFlightRef = useRef<Promise<boolean> | null>(null);

  useEffect(() => {
    latestDossierRef.current = dossier;
  }, [dossier]);

  useEffect(() => {
    latestModeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    authSessionRef.current = authSession;
  }, [authSession]);

  useEffect(() => {
    cloudMetadataRef.current = cloudMetadata;
  }, [cloudMetadata]);

  useEffect(() => {
    conflictRef.current = conflictState;
  }, [conflictState]);

  useEffect(() => {
    googleConfigRef.current = googleConfig;
  });

  const persistCloudMetadata = useCallback(
    async (updater: (prev: StoredCloudMetadata) => StoredCloudMetadata) => {
      const next = updater(cloudMetadataRef.current);
      cloudMetadataRef.current = next;
      setCloudMetadata(next);
      await setStoredCloudMetadata(next);
      return next;
    },
    []
  );

  const isSessionExpired = useCallback((session: CloudAuthSession | null): boolean => {
    if (!session) return true;
    if (!session.sessionExpiresAt) return false;
    return new Date(session.sessionExpiresAt).getTime() <= Date.now();
  }, []);

  // Inicialización de IndexedDB + Configuración Google + Sesión persistida
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const [
          storedMode,
          runtimeCfg,
          storedOverride,
          storedSession,
          storedCloudMeta,
        ] = await Promise.all([
          getActiveMode(),
          loadRuntimeGoogleConfig(),
          getStoredGoogleConfigOverride(),
          getStoredCloudSession(),
          getStoredCloudMetadata(),
        ]);
        const loaded = await loadOrCreateDossier(storedMode);

        if (!cancelled) {
          setBaseGoogleConfig(runtimeCfg);
          setConfigOverride(storedOverride);
          setMode(storedMode);
          latestModeRef.current = storedMode;
          setDossier(loaded);
          latestDossierRef.current = loaded;
          setLastSavedAt(loaded.updatedAt);
          setSaveStatus('saved');
          setCloudMetadata(storedCloudMeta);
          cloudMetadataRef.current = storedCloudMeta;

          if (storedSession) {
            setAuthSession(storedSession);
            authSessionRef.current = storedSession;
            if (isSessionExpired(storedSession)) {
              setCloudSyncStatus('reauth_required');
            } else if (!storedSession.authorized) {
              setCloudSyncStatus('unauthorized_student');
            } else if (!navigator.onLine && storedCloudMeta.pendingCloudSync) {
              setCloudSyncStatus('offline_pending');
            } else if (storedCloudMeta.lastCloudSyncedAt && !storedCloudMeta.pendingCloudSync) {
              setCloudSyncStatus('synced');
            }
          }
        }
      } catch (err) {
        console.error('Error al inicializar IndexedDB:', err);
        if (!cancelled) {
          setSaveStatus('error');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
    };
  }, [isSessionExpired]);

  const persistNow = useCallback(
    async (recordToSave: DossierRecord, options?: { preserveUpdatedAt?: boolean }) => {
      setSaveStatus('saving');
      try {
        const saved = await saveDossierRecord(recordToSave, options);
        latestDossierRef.current = saved;
        setLastSavedAt(saved.updatedAt);
        setSaveStatus('saved');

        // Nivel 2: marcar cambios pendientes si el expediente primario cambió respecto a la última huella sincronizada
        if (saved.id === 'primary') {
          const currentFp = computeDossierContentFingerprint(saved);
          const syncedFp = cloudMetadataRef.current.lastSyncedFingerprint;
          const isDirty = currentFp !== syncedFp;
          if (isDirty !== cloudMetadataRef.current.pendingCloudSync) {
            await persistCloudMetadata((prev) => ({
              ...prev,
              pendingCloudSync: isDirty,
            }));
          }
          if (isDirty && authSessionRef.current?.authorized && !navigator.onLine) {
            setCloudSyncStatus('offline_pending');
          }
        }
      } catch (err) {
        console.error('Error al guardar en IndexedDB:', err);
        setSaveStatus('error');
      }
    },
    [persistCloudMetadata]
  );

  const scheduleSave = useCallback(
    (nextRecord: DossierRecord) => {
      latestDossierRef.current = nextRecord;
      setSaveStatus('saving');
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
      pendingTimerRef.current = window.setTimeout(() => {
        pendingTimerRef.current = null;
        void persistNow(latestDossierRef.current);
      }, 300);
    },
    [persistNow]
  );

  const flushSave = useCallback(async () => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    await persistNow(latestDossierRef.current);
  }, [persistNow]);

  /**
   * Sincronización Nivel 2 con Google Drive (con deduplicación de huella y control de vuelo único).
   */
  const syncCloudNow = useCallback(
    async (reason: SyncTriggerReason): Promise<boolean> => {
      // Nunca sincronizar el modo demostración
      if (latestModeRef.current === 'demo' || latestDossierRef.current.id === 'demo') {
        return false;
      }

      // Nunca sobrescribir si hay un conflicto pendiente de decisión del usuario
      if (conflictRef.current !== null) {
        return false;
      }

      const session = authSessionRef.current;
      const cfg = googleConfigRef.current;
      if (!session || !isGoogleBackendConfigured(cfg)) {
        return false;
      }

      if (!session.authorized) {
        setCloudSyncStatus('unauthorized_student');
        return false;
      }

      if (isSessionExpired(session)) {
        setCloudSyncStatus('reauth_required');
        return false;
      }

      // Asegurar que cualquier cambio pendiente en memoria haya bajado primero a IndexedDB
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
        await persistNow(latestDossierRef.current);
      }

      const currentDossier = latestDossierRef.current;
      const currentFp = computeDossierContentFingerprint(currentDossier);

      // Deduplicación: si la huella exacta ya fue confirmada por el servidor, evitar solicitud innecesaria
      if (
        reason !== 'login_initial' &&
        reason !== 'conflict_resolved' &&
        reason !== 'manual_retry' &&
        cloudMetadataRef.current.lastSyncedFingerprint === currentFp &&
        !cloudMetadataRef.current.pendingCloudSync
      ) {
        setCloudSyncStatus('synced');
        return true;
      }

      if (!navigator.onLine) {
        await persistCloudMetadata((prev) => ({ ...prev, pendingCloudSync: true }));
        setCloudSyncStatus('offline_pending');
        return false;
      }

      if (syncInFlightRef.current) {
        return syncInFlightRef.current;
      }

      const task = (async (): Promise<boolean> => {
        setCloudSyncStatus('syncing');
        setCloudErrorMessage(null);
        try {
          const response = await syncStudentCloudDossier(
            cfg.appsScriptUrl,
            {
              sessionToken: session.sessionToken,
              idToken: session.idToken,
            },
            currentDossier,
            reason
          );

          const latestFpAfterCall = computeDossierContentFingerprint(latestDossierRef.current);
          const stillDirty = latestFpAfterCall !== currentFp;

          await persistCloudMetadata((prev) => ({
            ...prev,
            primaryOwnerGoogleSub: session.user.sub,
            primaryOwnerEmail: session.user.email,
            lastCloudSyncedAt: response.syncedAt,
            lastSyncedFingerprint: currentFp,
            pendingCloudSync: stillDirty,
          }));

          setCloudSyncStatus(stillDirty ? 'syncing' : 'synced');
          if (stillDirty) {
            // Si el estudiante escribió mientras la petición viajaba, quedará pendiente para el siguiente ciclo
            setCloudSyncStatus('synced');
          }
          return true;
        } catch (err) {
          if (err instanceof CloudServiceError) {
            if (
              err.errorCode === 'AUTH_EXPIRED' ||
              err.errorCode === 'AUTH_REQUIRED'
            ) {
              setCloudSyncStatus('reauth_required');
              setCloudErrorMessage('Es necesario volver a iniciar sesión con Google.');
              return false;
            }
            if (err.errorCode === 'STUDENT_NOT_AUTHORIZED') {
              setCloudSyncStatus('unauthorized_student');
              setCloudErrorMessage(err.message);
              return false;
            }
            if (
              err.errorCode === 'NETWORK_OFFLINE' ||
              err.errorCode === 'NETWORK_TIMEOUT'
            ) {
              await persistCloudMetadata((prev) => ({ ...prev, pendingCloudSync: true }));
              setCloudSyncStatus('offline_pending');
              setCloudErrorMessage(err.message);
              return false;
            }
            setCloudSyncStatus('sync_error');
            setCloudErrorMessage(err.message);
            return false;
          }
          setCloudSyncStatus('offline_pending');
          return false;
        } finally {
          syncInFlightRef.current = null;
        }
      })();

      syncInFlightRef.current = task;
      return task;
    },
    [isSessionExpired, persistCloudMetadata, persistNow]
  );

  /**
   * Recupera y reconcilia el expediente en la nube tras iniciar sesión con Google,
   * garantizando aislamiento entre estudiantes y prevención de sobrescritura de versiones más recientes.
   */
  const reconcileCloudDossierAfterLogin = useCallback(
    async (newSession: CloudAuthSession) => {
      if (!newSession.authorized) {
        setCloudSyncStatus('unauthorized_student');
        return;
      }

      // Si el usuario estaba en modo demostración al iniciar sesión, cambiar a su expediente primario real
      let activePrimary = latestDossierRef.current;
      if (latestModeRef.current === 'demo' || activePrimary.id === 'demo') {
        await setActiveMode('primary');
        setMode('primary');
        latestModeRef.current = 'primary';
        activePrimary = await loadOrCreateDossier('primary');
        setDossier(activePrimary);
        latestDossierRef.current = activePrimary;
      }

      // Aislamiento en computadoras compartidas: si el expediente local pertenecía a OTRO Google Sub autenticado,
      // respaldarlo localmente y limpiar el espacio primario antes de cargar la cuenta actual.
      const prevOwnerSub = cloudMetadataRef.current.primaryOwnerGoogleSub;
      if (prevOwnerSub && prevOwnerSub !== newSession.user.sub) {
        if (isDossierMeaningfullyPopulated(activePrimary)) {
          await saveLocalConflictBackupSnapshot(
            activePrimary,
            `isolation_previous_user_${prevOwnerSub}`
          );
        }
        activePrimary = await resetPrimaryDossier();
        setDossier(activePrimary);
        latestDossierRef.current = activePrimary;
        await persistCloudMetadata(() => ({
          ...DEFAULT_CLOUD_METADATA,
          primaryOwnerGoogleSub: newSession.user.sub,
          primaryOwnerEmail: newSession.user.email,
        }));
      }

      setCloudSyncStatus('syncing');
      const cfg = googleConfigRef.current;
      const cloudResponse = await fetchStudentCloudDossier(cfg.appsScriptUrl, {
        sessionToken: newSession.sessionToken,
        idToken: newSession.idToken,
      });

      const localHasData = isDossierMeaningfullyPopulated(activePrimary);

      // Caso 1: No existe expediente en la nube todavía -> inicializar con los datos locales (y prellenar nombre si estaba vacío)
      if (!cloudResponse.exists || !cloudResponse.dossier) {
        let initialRecord = activePrimary;
        if (!initialRecord.organizationProfile.studentName.trim() && newSession.user.name) {
          initialRecord = recalculateDossier({
            ...initialRecord,
            updatedAt: new Date().toISOString(),
            organizationProfile: {
              ...initialRecord.organizationProfile,
              studentName: newSession.user.name,
            },
          });
          setDossier(initialRecord);
          await persistNow(initialRecord);
        }

        // Si el profesor inicia sesión únicamente para consultar el Panel Docente y su expediente está vacío, no ensuciar la tabla de estudiantes a menos que él capture un expediente
        if (newSession.user.role === 'PROFESOR' && !localHasData) {
          setCloudSyncStatus('synced');
          return;
        }

        await syncCloudNow('login_initial');
        return;
      }

      // Parsear y recalcular el expediente proveniente de Google Drive
      const cloudParsed = parseAndMigrateImportedJson(cloudResponse.dossier, 'primary');
      if (!cloudParsed.ok) {
        setCloudSyncStatus('sync_error');
        setCloudErrorMessage(
          `El expediente almacenado en Google Drive presentó un error de validación: ${cloudParsed.error}`
        );
        return;
      }

      const cloudRecord: DossierRecord = {
        ...cloudParsed.dossier,
        updatedAt:
          cloudResponse.cloudUpdatedAt ||
          cloudResponse.dossier.updatedAt ||
          cloudParsed.dossier.updatedAt,
      };

      const lab01PdfMeta = cloudResponse.evidences.find((e) => e.labId === 'lab-01');
      const lab02PdfMeta = cloudResponse.evidences.find((e) => e.labId === 'lab-02');

      // Caso 2: Navegador limpio / otra computadora sin datos locales -> restaurar automáticamente desde Google Drive
      if (!localHasData) {
        const savedCloudCopy = await saveDossierRecord(cloudRecord, {
          preserveUpdatedAt: true,
        });
        setDossier(savedCloudCopy);
        latestDossierRef.current = savedCloudCopy;
        setLastSavedAt(savedCloudCopy.updatedAt);
        setSaveStatus('saved');

        const fp = computeDossierContentFingerprint(savedCloudCopy);
        await persistCloudMetadata((prev) => ({
          ...prev,
          primaryOwnerGoogleSub: newSession.user.sub,
          primaryOwnerEmail: newSession.user.email,
          lastCloudSyncedAt: cloudRecord.updatedAt,
          lastSyncedFingerprint: fp,
          pendingCloudSync: false,
          lab01CloudDelivery: lab01PdfMeta
            ? {
                deliveredAt: lab01PdfMeta.updatedAt,
                pdfUrl: lab01PdfMeta.url,
                jsonUrl: cloudResponse.jsonUrl ?? '',
                studentFolderName: savedCloudCopy.organizationProfile.studentName,
              }
            : prev.lab01CloudDelivery,
          lab02CloudDelivery: lab02PdfMeta
            ? {
                deliveredAt: lab02PdfMeta.updatedAt,
                pdfUrl: lab02PdfMeta.url,
                jsonUrl: cloudResponse.jsonUrl ?? '',
                studentFolderName: savedCloudCopy.organizationProfile.studentName,
              }
            : prev.lab02CloudDelivery,
        }));
        setCloudSyncStatus('synced');
        return;
      }

      // Caso 3: Existen datos tanto locales como en la nube -> comparar huellas de contenido
      const localFp = computeDossierContentFingerprint(activePrimary);
      const cloudFp = computeDossierContentFingerprint(cloudRecord);

      if (localFp === cloudFp) {
        await persistCloudMetadata((prev) => ({
          ...prev,
          primaryOwnerGoogleSub: newSession.user.sub,
          primaryOwnerEmail: newSession.user.email,
          lastCloudSyncedAt: cloudRecord.updatedAt,
          lastSyncedFingerprint: cloudFp,
          pendingCloudSync: false,
          lab01CloudDelivery: lab01PdfMeta
            ? {
                deliveredAt: lab01PdfMeta.updatedAt,
                pdfUrl: lab01PdfMeta.url,
                jsonUrl: cloudResponse.jsonUrl ?? '',
                studentFolderName: cloudRecord.organizationProfile.studentName,
              }
            : prev.lab01CloudDelivery,
          lab02CloudDelivery: lab02PdfMeta
            ? {
                deliveredAt: lab02PdfMeta.updatedAt,
                pdfUrl: lab02PdfMeta.url,
                jsonUrl: cloudResponse.jsonUrl ?? '',
                studentFolderName: cloudRecord.organizationProfile.studentName,
              }
            : prev.lab02CloudDelivery,
        }));
        setCloudSyncStatus('synced');
        return;
      }

      // Caso 4: Conflicto real entre versión local y versión en Google Drive -> detener sincronización y solicitar decisión informada
      const localTime = new Date(activePrimary.updatedAt).getTime();
      const cloudTime = new Date(cloudRecord.updatedAt).getTime();
      const recommendedWinner: 'local' | 'cloud' =
        localTime >= cloudTime ? 'local' : 'cloud';

      setConflictState({
        localDossier: activePrimary,
        cloudDossier: cloudRecord,
        localUpdatedAt: activePrimary.updatedAt,
        cloudUpdatedAt: cloudRecord.updatedAt,
        recommendedWinner,
        cloudJsonUrl: cloudResponse.jsonUrl,
      });
      setCloudSyncStatus('local_only');
    },
    [persistCloudMetadata, persistNow, syncCloudNow]
  );

  const signInWithGoogleCredential = useCallback(
    async (
      idToken: string,
      privacyConsentAccepted: boolean
    ): Promise<{ ok: boolean; error?: string; role?: 'ESTUDIANTE' | 'PROFESOR' }> => {
      if (!privacyConsentAccepted) {
        return {
          ok: false,
          error:
            'Debes aceptar el aviso de privacidad académica antes de activar la sincronización con Google Drive.',
        };
      }

      const cfg = googleConfigRef.current;
      if (!isGoogleBackendConfigured(cfg)) {
        return {
          ok: false,
          error:
            'El servicio backend de Google Apps Script aún no está configurado en esta instalación.',
        };
      }

      setCloudSyncStatus('syncing');
      setCloudErrorMessage(null);

      try {
        await flushSave();
        const loginData = await loginWithGoogleIdToken(cfg.appsScriptUrl, idToken);

        const nextSession: CloudAuthSession = {
          user: loginData.user,
          authorized: loginData.authorized,
          authorizationStatus: loginData.authorizationStatus,
          sessionToken: loginData.sessionToken,
          sessionExpiresAt: loginData.sessionExpiresAt,
          idToken,
          privacyConsentAcceptedAt: new Date().toISOString(),
        };

        setAuthSession(nextSession);
        authSessionRef.current = nextSession;
        await setStoredCloudSession(nextSession);

        if (!loginData.authorized) {
          setCloudSyncStatus('unauthorized_student');
          setCloudErrorMessage(
            `Tu cuenta (${loginData.user.email}) está registrada con estado "${loginData.authorizationStatus}". Solicita al profesor autorizar tu correo en el Panel Docente; mientras tanto puedes seguir trabajando en modo local.`
          );
          return {
            ok: true,
            role: loginData.user.role,
          };
        }

        await reconcileCloudDossierAfterLogin(nextSession);
        return {
          ok: true,
          role: loginData.user.role,
        };
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'No fue posible autenticar la sesión con Google.';
        setCloudSyncStatus('sync_error');
        setCloudErrorMessage(message);
        return { ok: false, error: message };
      }
    },
    [flushSave, reconcileCloudDossierAfterLogin]
  );

  /**
   * Resuelve un conflicto entre versión local y versión en Google Drive creando primero
   * respaldos automáticos (local y en Historial de versiones en la nube) de la versión descartada.
   */
  const resolveCloudConflict = useCallback(
    async (choice: 'keep_local' | 'keep_cloud') => {
      const currentConflict = conflictRef.current;
      const session = authSessionRef.current;
      const cfg = googleConfigRef.current;
      if (!currentConflict) return;

      const discarded =
        choice === 'keep_local'
          ? currentConflict.cloudDossier
          : currentConflict.localDossier;

      // 1. Respaldo local automático antes de reemplazar
      await saveLocalConflictBackupSnapshot(
        discarded,
        choice === 'keep_local' ? 'discarded_cloud_on_conflict' : 'discarded_local_on_conflict'
      );

      // 2. Respaldo en "Historial de versiones" en Google Drive antes de reemplazar
      if (session?.authorized && isGoogleBackendConfigured(cfg) && navigator.onLine) {
        try {
          await saveCloudConflictBackup(
            cfg.appsScriptUrl,
            { sessionToken: session.sessionToken, idToken: session.idToken },
            discarded,
            choice === 'keep_local'
              ? 'Respaldo_Nube_Antes_De_Conservar_Local'
              : 'Respaldo_Local_Antes_De_Conservar_Nube'
          );
        } catch (err) {
          console.warn('No se pudo enviar copia de conflicto a la nube, respaldo local conservado:', err);
        }
      }

      setConflictState(null);
      conflictRef.current = null;

      if (choice === 'keep_cloud') {
        const saved = await saveDossierRecord(currentConflict.cloudDossier, {
          preserveUpdatedAt: true,
        });
        setDossier(saved);
        latestDossierRef.current = saved;
        setLastSavedAt(saved.updatedAt);
        setSaveStatus('saved');

        const fp = computeDossierContentFingerprint(saved);
        await persistCloudMetadata((prev) => ({
          ...prev,
          primaryOwnerGoogleSub: session?.user.sub ?? prev.primaryOwnerGoogleSub,
          primaryOwnerEmail: session?.user.email ?? prev.primaryOwnerEmail,
          lastCloudSyncedAt: saved.updatedAt,
          lastSyncedFingerprint: fp,
          pendingCloudSync: false,
        }));
        setCloudSyncStatus('synced');
      } else {
        const saved = await saveDossierRecord(currentConflict.localDossier);
        setDossier(saved);
        latestDossierRef.current = saved;
        setLastSavedAt(saved.updatedAt);
        setSaveStatus('saved');
        await syncCloudNow('conflict_resolved');
      }
    },
    [persistCloudMetadata, syncCloudNow]
  );

  const signOutGoogle = useCallback(
    async (options?: { clearLocalPrimary?: boolean }) => {
      await flushSave();
      if (window.google?.accounts?.id) {
        window.google.accounts.id.disableAutoSelect();
      }
      setAuthSession(null);
      authSessionRef.current = null;
      setConflictState(null);
      conflictRef.current = null;
      setCloudErrorMessage(null);
      setCloudSyncStatus('local_only');
      await setStoredCloudSession(null);

      if (options?.clearLocalPrimary) {
        const fresh = await resetPrimaryDossier();
        await persistCloudMetadata(() => ({ ...DEFAULT_CLOUD_METADATA }));
        if (latestModeRef.current === 'primary') {
          setDossier(fresh);
          latestDossierRef.current = fresh;
          setLastSavedAt(fresh.updatedAt);
          setSaveStatus('saved');
        }
      }
    },
    [flushSave, persistCloudMetadata]
  );

  const updateGoogleConfigOverride = useCallback(
    async (override: Partial<GoogleIntegrationConfig> | null) => {
      setConfigOverride(override);
      await setStoredGoogleConfigOverride(override);
    },
    []
  );

  // Sincronización automática cada 60 segundos cuando existan cambios pendientes
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (
        latestModeRef.current === 'primary' &&
        authSessionRef.current?.authorized &&
        cloudMetadataRef.current.pendingCloudSync &&
        conflictRef.current === null &&
        navigator.onLine
      ) {
        void syncCloudNow('interval_60s');
      }
    }, 60_000);

    return () => window.clearInterval(intervalId);
  }, [syncCloudNow]);

  // Detección de desconexión y reconexión automática a internet
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (
        latestModeRef.current === 'primary' &&
        authSessionRef.current?.authorized &&
        cloudMetadataRef.current.pendingCloudSync &&
        conflictRef.current === null
      ) {
        void syncCloudNow('reconnect');
      } else if (authSessionRef.current?.authorized) {
        setCloudSyncStatus(
          cloudMetadataRef.current.lastCloudSyncedAt ? 'synced' : 'local_only'
        );
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      if (
        latestModeRef.current === 'primary' &&
        authSessionRef.current?.authorized &&
        cloudMetadataRef.current.pendingCloudSync
      ) {
        setCloudSyncStatus('offline_pending');
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncCloudNow]);

  /**
   * Finaliza el Laboratorio 01:
   * 1. Valida campos obligatorios
   * 2. Recalcula resultados
   * 3. Genera el reporte ejecutivo PDF
   * 4. Si hay sesión Google activa (y no es modo demo), sube PDF y JSON a Google Drive,
   *    actualiza Google Sheets y confirma acceso del profesor antes de marcar entrega confirmada.
   */
  const finalizeLab01WithEvidence = useCallback(async (): Promise<FinalizeLabOutcome> => {
    await flushSave();
    const current = latestDossierRef.current;
    const checklist = validateLab01Completeness(
      current.organizationProfile,
      current.labs.lab01
    );
    if (checklist.missingItems.length > 0) {
      return {
        ok: false,
        mode: 'local',
        error: 'Completa todos los campos obligatorios antes de finalizar el laboratorio.',
      };
    }

    const completedAt = new Date().toISOString();
    const completedRecord = recalculateDossier({
      ...current,
      updatedAt: completedAt,
      labs: {
        ...current.labs,
        lab01: {
          ...current.labs.lab01,
          completed: true,
          completedAt,
          currentStage: 7,
        },
      },
    });

    setDossier(completedRecord);
    latestDossierRef.current = completedRecord;
    await persistNow(completedRecord, { preserveUpdatedAt: true });

    // Generar el reporte PDF en el navegador (siempre verificamos generación vectorial real)
    let pdfBlob: Blob;
    try {
      pdfBlob = await generateLab01PdfBlob(completedRecord);
    } catch (err) {
      console.error('Error al generar PDF en finalización:', err);
      return {
        ok: false,
        mode: 'local',
        error: 'No fue posible generar el reporte ejecutivo PDF. Revisa tus respuestas e intenta nuevamente.',
      };
    }

    const session = authSessionRef.current;
    const cfg = googleConfigRef.current;
    const shouldSyncToCloud =
      latestModeRef.current === 'primary' &&
      completedRecord.id === 'primary' &&
      Boolean(session) &&
      isGoogleBackendConfigured(cfg);

    if (!shouldSyncToCloud || !session) {
      return {
        ok: true,
        mode: 'local',
      };
    }

    if (!session.authorized) {
      return {
        ok: false,
        mode: 'cloud',
        error:
          'Tu correo aún no está autorizado por el profesor para almacenar evidencias en Google Drive. Tus datos quedaron guardados localmente.',
      };
    }

    if (isSessionExpired(session)) {
      setCloudSyncStatus('reauth_required');
      return {
        ok: false,
        mode: 'cloud',
        error: 'Tu sesión con Google expiró. Inicia sesión nuevamente y presiona Reintentar envío.',
      };
    }

    if (!navigator.onLine) {
      await persistCloudMetadata((prev) => ({
        ...prev,
        pendingCloudSync: true,
        lab01CloudDelivery: null,
      lab02CloudDelivery: null,
      }));
      setCloudSyncStatus('offline_pending');
      return {
        ok: false,
        mode: 'cloud',
        error:
          'Sin conexión a internet. Tu laboratorio se guardó en este dispositivo, pero la evidencia PDF está pendiente de sincronizar con Google Drive.',
      };
    }

    setCloudSyncStatus('syncing');
    setCloudErrorMessage(null);

    try {
      const cloudResult = await finalizeStudentLabInCloud(
        cfg.appsScriptUrl,
        {
          sessionToken: session.sessionToken,
          idToken: session.idToken,
        },
        completedRecord,
        'lab-01',
        pdfBlob
      );

      if (!cloudResult.evidenceDelivered || !cloudResult.professorAccessConfirmed) {
        throw new CloudServiceError(
          'DELIVERY_NOT_CONFIRMED',
          'El servidor no pudo confirmar el almacenamiento de la evidencia en la carpeta del profesor.'
        );
      }

      const fp = computeDossierContentFingerprint(completedRecord);
      await persistCloudMetadata((prev) => ({
        ...prev,
        primaryOwnerGoogleSub: session.user.sub,
        primaryOwnerEmail: session.user.email,
        lastCloudSyncedAt: cloudResult.syncedAt,
        lastSyncedFingerprint: fp,
        pendingCloudSync: false,
        lab01CloudDelivery: {
          deliveredAt: cloudResult.completedAt,
          pdfUrl: cloudResult.pdfUrl,
          jsonUrl: cloudResult.jsonUrl,
          studentFolderName: cloudResult.studentFolderName,
        },
      }));

      setCloudSyncStatus('synced');
      return {
        ok: true,
        mode: 'cloud',
        cloudResult,
      };
    } catch (err) {
      await persistCloudMetadata((prev) => ({
        ...prev,
        pendingCloudSync: true,
        lab01CloudDelivery: null,
      lab02CloudDelivery: null,
      }));

      if (err instanceof CloudServiceError) {
        if (err.errorCode === 'AUTH_EXPIRED' || err.errorCode === 'AUTH_REQUIRED') {
          setCloudSyncStatus('reauth_required');
        } else if (
          err.errorCode === 'NETWORK_OFFLINE' ||
          err.errorCode === 'NETWORK_TIMEOUT'
        ) {
          setCloudSyncStatus('offline_pending');
        } else {
          setCloudSyncStatus('sync_error');
        }
        setCloudErrorMessage(err.message);
        return {
          ok: false,
          mode: 'cloud',
          error: err.message,
        };
      }

      setCloudSyncStatus('sync_error');
      const fallbackMsg =
        'Falló la sincronización con Google Drive. Tus respuestas están seguras en este dispositivo; puedes reintentar el envío.';
      setCloudErrorMessage(fallbackMsg);
      return {
        ok: false,
        mode: 'cloud',
        error: fallbackMsg,
      };
    }
  }, [flushSave, isSessionExpired, persistCloudMetadata, persistNow]);

  const finalizeLab02WithEvidence = useCallback(async (): Promise<FinalizeLabOutcome> => {
    await flushSave();
    const current = latestDossierRef.current;
    const currentLab02 = getLab02FromDossier(current);
    const checklist = validateLab02Completeness(current.organizationProfile, currentLab02);
    if (checklist.missingItems.length > 0) {
      return {
        ok: false,
        mode: 'local',
        error: 'Completa todos los campos obligatorios antes de finalizar el Laboratorio 02.',
      };
    }

    const completedAt = new Date().toISOString();
    const completedLab02 = recalculateLab02(current.organizationProfile, {
      ...currentLab02,
      completed: true,
      completedAt,
      currentStage: 6,
    });
    const completedRecord = recalculateDossier({
      ...current,
      updatedAt: completedAt,
      labs: {
        ...current.labs,
        additionalLabs: {
          ...(current.labs.additionalLabs ?? {}),
          'lab-02': completedLab02,
        },
      },
    });

    setDossier(completedRecord);
    latestDossierRef.current = completedRecord;
    await persistNow(completedRecord, { preserveUpdatedAt: true });

    let pdfBlob: Blob;
    try {
      pdfBlob = await generateLab02PdfBlob(completedRecord);
    } catch (err) {
      console.error('Error al generar PDF de Lab 02 en finalización:', err);
      return {
        ok: false,
        mode: 'local',
        error:
          'No fue posible generar el reporte ejecutivo PDF del Laboratorio 02. Revisa tus respuestas e intenta nuevamente.',
      };
    }

    const session = authSessionRef.current;
    const cfg = googleConfigRef.current;
    const shouldSyncToCloud =
      latestModeRef.current === 'primary' &&
      completedRecord.id === 'primary' &&
      Boolean(session) &&
      isGoogleBackendConfigured(cfg);

    if (!shouldSyncToCloud || !session) {
      return { ok: true, mode: 'local' };
    }

    if (!session.authorized) {
      return {
        ok: false,
        mode: 'cloud',
        error:
          'Tu correo aún no está autorizado por el profesor para almacenar evidencias en Google Drive. Tus datos quedaron guardados localmente.',
      };
    }

    if (isSessionExpired(session)) {
      setCloudSyncStatus('reauth_required');
      return {
        ok: false,
        mode: 'cloud',
        error:
          'Tu sesión con Google expiró. Inicia sesión nuevamente y presiona Reintentar envío.',
      };
    }

    if (!navigator.onLine) {
      await persistCloudMetadata((prev) => ({
        ...prev,
        pendingCloudSync: true,
        lab02CloudDelivery: null,
      }));
      setCloudSyncStatus('offline_pending');
      return {
        ok: false,
        mode: 'cloud',
        error:
          'Sin conexión a internet. Tu Laboratorio 02 se guardó localmente, pero el PDF está pendiente de sincronizar con Google Drive.',
      };
    }

    setCloudSyncStatus('syncing');
    setCloudErrorMessage(null);

    try {
      const cloudResult = await finalizeStudentLabInCloud(
        cfg.appsScriptUrl,
        {
          sessionToken: session.sessionToken,
          idToken: session.idToken,
        },
        completedRecord,
        'lab-02',
        pdfBlob
      );

      if (!cloudResult.evidenceDelivered || !cloudResult.professorAccessConfirmed) {
        throw new CloudServiceError(
          'DELIVERY_NOT_CONFIRMED',
          'El servidor no pudo confirmar el almacenamiento de Laboratorio 02.pdf en la carpeta del profesor.'
        );
      }

      const fp = computeDossierContentFingerprint(completedRecord);
      await persistCloudMetadata((prev) => ({
        ...prev,
        primaryOwnerGoogleSub: session.user.sub,
        primaryOwnerEmail: session.user.email,
        lastCloudSyncedAt: cloudResult.syncedAt,
        lastSyncedFingerprint: fp,
        pendingCloudSync: false,
        lab02CloudDelivery: {
          deliveredAt: cloudResult.completedAt,
          pdfUrl: cloudResult.pdfUrl,
          jsonUrl: cloudResult.jsonUrl,
          studentFolderName: cloudResult.studentFolderName,
        },
      }));

      setCloudSyncStatus('synced');
      return { ok: true, mode: 'cloud', cloudResult };
    } catch (err) {
      await persistCloudMetadata((prev) => ({
        ...prev,
        pendingCloudSync: true,
        lab02CloudDelivery: null,
      }));

      if (err instanceof CloudServiceError) {
        if (err.errorCode === 'AUTH_EXPIRED' || err.errorCode === 'AUTH_REQUIRED') {
          setCloudSyncStatus('reauth_required');
        } else if (
          err.errorCode === 'NETWORK_OFFLINE' ||
          err.errorCode === 'NETWORK_TIMEOUT'
        ) {
          setCloudSyncStatus('offline_pending');
        } else {
          setCloudSyncStatus('sync_error');
        }
        setCloudErrorMessage(err.message);
        return { ok: false, mode: 'cloud', error: err.message };
      }

      setCloudSyncStatus('sync_error');
      const fallbackMsg =
        'Falló la sincronización del Laboratorio 02 con Google Drive. Tus respuestas están seguras en este dispositivo; puedes reintentar el envío.';
      setCloudErrorMessage(fallbackMsg);
      return { ok: false, mode: 'cloud', error: fallbackMsg };
    }
  }, [flushSave, isSessionExpired, persistCloudMetadata, persistNow]);

  const updateOrganizationProfile = useCallback(
    (patch: Partial<OrganizationProfile>) => {
      setDossier((prev) => {
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          organizationProfile: {
            ...prev.organizationProfile,
            ...patch,
          },
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateProjectTitle = useCallback(
    (projectTitle: string) => {
      setDossier((prev) => {
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          projectTitle,
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateLab01 = useCallback(
    (updater: (prev: Lab01Data) => Lab01Data) => {
      setDossier((prev) => {
        const nextLab01 = updater(prev.labs.lab01);
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          labs: {
            ...prev.labs,
            lab01: nextLab01,
          },
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateLab02 = useCallback(
    (updater: (prev: Lab02Data) => Lab02Data) => {
      setDossier((prev) => {
        const currentLab02 = getLab02FromDossier(prev);
        const nextLab02 = updater(currentLab02);
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          labs: {
            ...prev.labs,
            additionalLabs: {
              ...(prev.labs.additionalLabs ?? {}),
              'lab-02': nextLab02,
            },
          },
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const switchMode = useCallback(
    async (targetMode: 'primary' | 'demo') => {
      await flushSave();
      setIsLoading(true);
      try {
        await setActiveMode(targetMode);
        const loaded = await loadOrCreateDossier(targetMode);
        setMode(targetMode);
        latestModeRef.current = targetMode;
        setDossier(loaded);
        latestDossierRef.current = loaded;
        setLastSavedAt(loaded.updatedAt);
        setSaveStatus('saved');
      } catch (err) {
        console.error('Error al cambiar de modo:', err);
        setSaveStatus('error');
      } finally {
        setIsLoading(false);
      }
    },
    [flushSave]
  );

  const resetDemo = useCallback(async () => {
    const freshDemo = await resetDemoDossier();
    if (mode === 'demo') {
      setDossier(freshDemo);
      latestDossierRef.current = freshDemo;
      setLastSavedAt(freshDemo.updatedAt);
      setSaveStatus('saved');
    }
  }, [mode]);

  const deletePrimaryDossier = useCallback(async () => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    const fresh = await resetPrimaryDossier();
    await persistCloudMetadata((prev) => ({
      ...prev,
      lastSyncedFingerprint: null,
      pendingCloudSync: false,
      lab01CloudDelivery: null,
      lab02CloudDelivery: null,
    }));
    if (mode === 'primary') {
      setDossier(fresh);
      latestDossierRef.current = fresh;
      setLastSavedAt(fresh.updatedAt);
      setSaveStatus('saved');
    }
  }, [mode, persistCloudMetadata]);

  const replacePrimaryWithImported = useCallback(
    async (imported: DossierRecord) => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      const normalized: DossierRecord = recalculateDossier({
        ...imported,
        id: 'primary',
      });
      const saved = await saveDossierRecord(normalized);
      await setActiveMode('primary');
      setMode('primary');
      latestModeRef.current = 'primary';
      setDossier(saved);
      latestDossierRef.current = saved;
      setLastSavedAt(saved.updatedAt);
      setSaveStatus('saved');
      await persistCloudMetadata((prev) => ({
        ...prev,
        pendingCloudSync: true,
      }));
    },
    [persistCloudMetadata]
  );

  const exportSpecificDossierJson = useCallback(
    (targetDossier: DossierRecord, suffixLabel?: string) => {
      const exportPayload = buildExportableJson(targetDossier);
      const jsonString = JSON.stringify(exportPayload, null, 2);
      const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const baseName = buildDossierJsonFileName(targetDossier.organizationProfile.studentName);
      a.download = suffixLabel
        ? baseName.replace(/\.json$/i, `_${suffixLabel}.json`)
        : baseName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    []
  );

  const exportCurrentDossierJson = useCallback(() => {
    exportSpecificDossierJson(latestDossierRef.current);
  }, [exportSpecificDossierJson]);

  // Determinación estricta de los 6 mensajes de estado exigidos en el encabezado
  const computeHeaderSaveMessage = (): string => {
    if (saveStatus === 'error') {
      return 'Error al guardar.';
    }
    if (saveStatus === 'saving') {
      return 'Guardando cambios...';
    }
    // Modo demostración siempre es local y jamás reporta sincronización con Drive
    if (mode === 'demo') {
      return 'Guardado en este dispositivo.';
    }
    if (authSession) {
      if (cloudSyncStatus === 'reauth_required') {
        return 'Es necesario volver a iniciar sesión.';
      }
      if (cloudSyncStatus === 'syncing') {
        return 'Sincronizando con Google Drive...';
      }
      if (
        cloudSyncStatus === 'offline_pending' ||
        (!isOnline && cloudMetadata.pendingCloudSync)
      ) {
        return 'Sin conexión. Cambios pendientes.';
      }
      if (
        authSession.authorized &&
        cloudSyncStatus === 'synced' &&
        cloudMetadata.lastCloudSyncedAt &&
        !cloudMetadata.pendingCloudSync
      ) {
        return 'Guardado en Google Drive.';
      }
    }
    return 'Guardado en este dispositivo.';
  };

  const saveStatusMessage = computeHeaderSaveMessage();
  const isProfessor =
    Boolean(authSession?.authorized) && authSession?.user.role === 'PROFESOR';
  const isStudentAuthorized =
    Boolean(authSession?.authorized) && authSession?.user.role === 'ESTUDIANTE';

  return (
    <DossierContext.Provider
      value={{
        dossier,
        mode,
        isDemoMode: mode === 'demo',
        isLoading,
        saveStatus,
        saveStatusMessage,
        lastSavedAt,
        googleConfig,
        isGoogleConfigured,
        updateGoogleConfigOverride,
        authSession,
        isProfessor,
        isStudentAuthorized,
        cloudSyncStatus,
        cloudMetadata,
        lastCloudSyncedAt: cloudMetadata.lastCloudSyncedAt,
        hasPendingCloudChanges: cloudMetadata.pendingCloudSync,
        cloudErrorMessage,
        conflictState,
        accessModalOpen,
        openAccessModal: () => setAccessModalOpen(true),
        closeAccessModal: () => setAccessModalOpen(false),
        signInWithGoogleCredential,
        signOutGoogle,
        syncCloudNow,
        resolveCloudConflict,
        finalizeLab01WithEvidence,
        finalizeLab02WithEvidence,
        exportSpecificDossierJson,
        updateOrganizationProfile,
        updateProjectTitle,
        updateLab01,
        updateLab02,
        flushSave,
        switchMode,
        resetDemo,
        deletePrimaryDossier,
        replacePrimaryWithImported,
        exportCurrentDossierJson,
      }}
    >
      {children}
    </DossierContext.Provider>
  );
};

export function useDossier(): DossierContextValue {
  const ctx = useContext(DossierContext);
  if (!ctx) {
    throw new Error('useDossier debe usarse dentro de DossierProvider.');
  }
  return ctx;
}
