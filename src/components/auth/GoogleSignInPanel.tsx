import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Cloud,
  GraduationCap,
  HardDrive,
  Loader2,
  LogOut,
  RefreshCw,
  Settings,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDossier } from '../../db/DossierContext';
import { loadGoogleIdentityServices } from '../../services/googleIdentity';
import { formatDateTimeEsMx } from '../../utils/formatters';

declare global {
  interface Window {
    __KINO_GOOGLE_CREDENTIAL_HANDLER__?: (idToken: string) => Promise<void>;
  }
}

interface GoogleSignInPanelProps {
  onContinueLocal?: () => void;
  onLoginSuccess?: (role: 'ESTUDIANTE' | 'PROFESOR') => void;
  compact?: boolean;
}

export const GoogleSignInPanel: React.FC<GoogleSignInPanelProps> = ({
  onContinueLocal,
  onLoginSuccess,
  compact = false,
}) => {
  const {
    authSession,
    isProfessor,
    googleConfig,
    isGoogleConfigured,
    updateGoogleConfigOverride,
    signInWithGoogleCredential,
    signOutGoogle,
    syncCloudNow,
    cloudSyncStatus,
    cloudErrorMessage,
    lastCloudSyncedAt,
    isDemoMode,
  } = useDossier();

  const navigate = useNavigate();
  const gisButtonContainerRef = useRef<HTMLDivElement | null>(null);

  const [privacyAccepted, setPrivacyAccepted] = useState<boolean>(
    Boolean(authSession?.privacyConsentAcceptedAt)
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [gisReady, setGisReady] = useState(false);
  const [clearLocalOnLogout, setClearLocalOnLogout] = useState(false);

  // Panel desplegable para probar o verificar Client ID / URL de Apps Script antes de fijarlos en google-config.json
  const [showAdminConfig, setShowAdminConfig] = useState(false);
  const [draftClientId, setDraftClientId] = useState(googleConfig.googleClientId);
  const [draftAppsScriptUrl, setDraftAppsScriptUrl] = useState(googleConfig.appsScriptUrl);
  const [configSavedNotice, setConfigSavedNotice] = useState(false);

  useEffect(() => {
    setDraftClientId(googleConfig.googleClientId);
    setDraftAppsScriptUrl(googleConfig.appsScriptUrl);
  }, [googleConfig.googleClientId, googleConfig.appsScriptUrl]);

  const privacyAcceptedRef = useRef(privacyAccepted);
  useEffect(() => {
    privacyAcceptedRef.current = privacyAccepted;
  }, [privacyAccepted]);

  // Exponer callback que de igual forma pasa por verificación real en el servidor Apps Script
  useEffect(() => {
    window.__KINO_GOOGLE_CREDENTIAL_HANDLER__ = async (idToken: string) => {
      if (!privacyAcceptedRef.current) {
        setLocalError(
          'Marca la casilla de aceptación del aviso de privacidad antes de continuar con Google.'
        );
        return;
      }
      setAuthLoading(true);
      setLocalError(null);
      try {
        const res = await signInWithGoogleCredential(idToken, true);
        if (!res.ok) {
          setLocalError(res.error ?? 'Error al iniciar sesión con Google.');
        } else if (res.role && onLoginSuccess) {
          onLoginSuccess(res.role);
        }
      } finally {
        setAuthLoading(false);
      }
    };

    return () => {
      delete window.__KINO_GOOGLE_CREDENTIAL_HANDLER__;
    };
  }, [onLoginSuccess, signInWithGoogleCredential]);

  // Inicializar botón oficial de Google Identity Services cuando el usuario acepta el aviso y existe Client ID
  useEffect(() => {
    if (!isGoogleConfigured || !privacyAccepted || authSession) {
      setGisReady(false);
      return;
    }

    let cancelled = false;
    loadGoogleIdentityServices()
      .then((gis) => {
        if (cancelled) return;
        gis.initialize({
          client_id: googleConfig.googleClientId,
          callback: (resp) => {
            if (resp.credential && window.__KINO_GOOGLE_CREDENTIAL_HANDLER__) {
              void window.__KINO_GOOGLE_CREDENTIAL_HANDLER__(resp.credential);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
          use_fedcm_for_prompt: true,
        });
        if (gisButtonContainerRef.current) {
          gisButtonContainerRef.current.innerHTML = '';
          gis.renderButton(gisButtonContainerRef.current, {
            type: 'standard',
            theme: 'filled_blue',
            size: 'large',
            text: 'continue_with',
            shape: 'rectangular',
            logo_alignment: 'left',
            width: 300,
            locale: 'es_MX',
          });
        }
        setGisReady(true);
      })
      .catch((err) => {
        if (!cancelled) {
          setGisReady(false);
          setLocalError(
            err instanceof Error
              ? err.message
              : 'No se pudo cargar Google Identity Services.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authSession, googleConfig.googleClientId, isGoogleConfigured, privacyAccepted]);

  const handlePrimaryGoogleButtonClick = () => {
    setLocalError(null);
    if (!privacyAccepted) {
      setLocalError(
        'Por favor acepta primero el aviso de privacidad académica marcando la casilla inferior antes de sincronizar con Google Drive.'
      );
      return;
    }

    if (!isGoogleConfigured) {
      setShowAdminConfig(true);
      setLocalError(
        'Falta configurar el Client ID de Google OAuth y la URL de Google Apps Script (consulta CONFIGURACION_GOOGLE.md). Mientras tanto puedes continuar en modo local sin bloqueo.'
      );
      return;
    }

    if (window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      setLocalError(
        'Cargando servicio de autenticación de Google... Si tu navegador bloquea ventanas emergentes, utiliza el botón oficial de Google que aparece debajo o continúa en modo local.'
      );
    }
  };

  const handleSaveRuntimeOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    setConfigSavedNotice(false);
    const cleanClientId = draftClientId.trim();
    const cleanUrl = draftAppsScriptUrl.trim();
    if (!cleanClientId && !cleanUrl) {
      await updateGoogleConfigOverride(null);
    } else {
      await updateGoogleConfigOverride({
        googleClientId: cleanClientId,
        appsScriptUrl: cleanUrl,
      });
    }
    setConfigSavedNotice(true);
    setLocalError(null);
  };

  // Vista cuando el usuario YA inició sesión con Google
  if (authSession) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#28649B]/30 bg-[#F8FAFC] p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#152B47] text-white font-display font-bold text-base">
                {authSession.user.name.slice(0, 1).toUpperCase()}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-display text-base font-bold text-[#152B47]">
                    {authSession.user.name}
                  </p>
                  <span
                    data-testid="authenticated-role-badge"
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isProfessor
                        ? 'bg-[#152B47] text-white'
                        : 'bg-[#259D9B]/15 text-[#152B47] border border-[#259D9B]/35'
                    }`}
                  >
                    {isProfessor ? (
                      <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    {authSession.user.role}
                  </span>
                </div>
                <p className="text-xs text-[#64748B]">{authSession.user.email}</p>
                <p className="text-[11px] text-[#64748B]">
                  ID único de Google: <code className="font-mono">{authSession.user.sub}</code>
                </p>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                authSession.authorized
                  ? 'border-[#16835F]/30 bg-[#16835F]/10 text-[#16835F]'
                  : 'border-[#D97706]/35 bg-[#D97706]/10 text-[#D97706]'
              }`}
            >
              {authSession.authorized ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {authSession.authorized
                ? 'Sincronización autorizada'
                : `Autorización: ${authSession.authorizationStatus}`}
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[#E2E8F0] pt-3">
            <div>
              <dt className="text-[#64748B]">Última sincronización confirmada:</dt>
              <dd className="font-semibold text-[#152B47] mt-0.5">
                {lastCloudSyncedAt
                  ? formatDateTimeEsMx(lastCloudSyncedAt)
                  : 'Pendiente de primera sincronización'}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Modo activo:</dt>
              <dd className="font-semibold text-[#152B47] mt-0.5">
                {isDemoMode
                  ? 'Modo demostración (aislado — no se sincroniza con Drive)'
                  : 'Expediente académico real'}
              </dd>
            </div>
          </dl>

          {cloudErrorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-[#D97706]/40 bg-[#D97706]/10 p-3 text-xs text-[#172B4D]"
            >
              {cloudErrorMessage}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {authSession.authorized && !isDemoMode && (
              <button
                type="button"
                onClick={() => void syncCloudNow('manual_retry')}
                disabled={cloudSyncStatus === 'syncing'}
                className="btn-primary text-xs"
              >
                {cloudSyncStatus === 'syncing' ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Sincronizar con Google Drive ahora
              </button>
            )}

            {isProfessor && (
              <button
                type="button"
                onClick={() => {
                  if (onContinueLocal) onContinueLocal();
                  navigate('/panel-docente');
                }}
                className="btn-accent text-xs"
              >
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                Ir al Panel Docente
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 space-y-3">
          <label className="flex items-start gap-2.5 text-xs text-[#172B4D] cursor-pointer">
            <input
              type="checkbox"
              checked={clearLocalOnLogout}
              onChange={(e) => setClearLocalOnLogout(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#152B47]"
            />
            <span>
              Limpiar también el expediente local de este navegador al cerrar sesión (recomendado si utilizas una computadora compartida de aula).
            </span>
          </label>

          <button
            type="button"
            onClick={() => void signOutGoogle({ clearLocalPrimary: clearLocalOnLogout })}
            className="btn-secondary text-xs text-[#C24141] border-[#C24141]/30 hover:bg-[#C24141]/5"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Cerrar sesión de Google
          </button>
        </div>
      </div>
    );
  }

  // Vista cuando el usuario aún NO ha iniciado sesión con Google
  return (
    <div className="space-y-5">
      {!compact && (
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
            Sincronización académica en la nube
          </p>
          <h2 className="text-xl font-bold text-[#152B47]">
            Conecta tu cuenta de Google para guardar y recuperar tus avances
          </h2>
          <p className="text-sm text-[#64748B]">
            Inicia sesión para respaldar automáticamente tu expediente y reportes PDF en Google Drive, o continúa trabajando en modo local en este navegador.
          </p>
        </div>
      )}

      {/* Aviso obligatorio de privacidad antes de activar la sincronización */}
      <div className="rounded-xl border border-[#28649B]/30 bg-[#DCEAF5]/40 p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#152B47] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1.5 text-xs sm:text-sm text-[#152B47] leading-relaxed">
            <p className="font-bold">Aviso de almacenamiento académico y privacidad</p>
            <p>
              Tus respuestas y evidencias académicas serán almacenadas en Google Drive y estarán disponibles para el profesor de la materia con fines de seguimiento y evaluación.
            </p>
            <p className="font-semibold">
              Utiliza únicamente información autorizada de tu organización.
            </p>
          </div>
        </div>

        <label className="flex items-start gap-2.5 pt-1 border-t border-[#28649B]/20 cursor-pointer">
          <input
            id="google-privacy-consent"
            data-testid="google-privacy-consent"
            type="checkbox"
            checked={privacyAccepted}
            onChange={(e) => {
              setPrivacyAccepted(e.target.checked);
              if (e.target.checked) setLocalError(null);
            }}
            className="mt-0.5 h-4 w-4 rounded border-[#28649B] text-[#152B47]"
          />
          <span className="text-xs font-semibold text-[#152B47]">
            He leído y acepto que mis avances y reportes PDF se sincronicen con la carpeta académica del profesor en Google Drive.
          </span>
        </label>
      </div>

      {/* Botones principales de acceso */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-testid="continue-with-google-btn"
            onClick={handlePrimaryGoogleButtonClick}
            disabled={authLoading}
            className="btn-primary px-5 py-3 text-sm font-bold tracking-wide"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Cloud className="h-4 w-4" aria-hidden="true" />
            )}
            CONTINUAR CON GOOGLE
          </button>

          {onContinueLocal && (
            <button
              type="button"
              data-testid="continue-local-mode-btn"
              onClick={onContinueLocal}
              className="btn-secondary px-4 py-3 text-sm"
            >
              <HardDrive className="h-4 w-4 text-[#152B47]" aria-hidden="true" />
              Continuar en modo local
            </button>
          )}
        </div>

        {/* Contenedor oficial de Google Identity Services una vez aceptado el aviso */}
        {isGoogleConfigured && privacyAccepted && (
          <div className="pt-1 space-y-1">
            <div ref={gisButtonContainerRef} className="min-h-[42px]" />
            {gisReady && (
              <p className="text-[11px] text-[#64748B]">
                Autenticación verificada mediante Google Identity Services (sin almacenar contraseñas).
              </p>
            )}
          </div>
        )}
      </div>

      {(localError || cloudErrorMessage) && (
        <div
          role="alert"
          className="rounded-lg border border-[#C24141]/30 bg-[#C24141]/5 p-3.5 text-xs text-[#C24141] leading-relaxed"
        >
          {localError ?? cloudErrorMessage}
        </div>
      )}

      {/* Configuración técnica de endpoints públicos (útil para pruebas previas o verificación docente) */}
      <div className="border-t border-[#E2E8F0] pt-3">
        <button
          type="button"
          onClick={() => setShowAdminConfig((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#152B47] cursor-pointer"
        >
          <Settings className="h-3.5 w-3.5" aria-hidden="true" />
          {isGoogleConfigured
            ? 'Parámetros de conexión Google Cloud / Apps Script (configurados)'
            : 'Configurar conexión Google Cloud / Apps Script (administrador)'}
        </button>

        {showAdminConfig && (
          <form
            onSubmit={(e) => void handleSaveRuntimeOverride(e)}
            className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3 text-xs"
          >
            <p className="text-[#64748B] leading-relaxed">
              Para dejar fija esta configuración para todos los estudiantes en producción, coloca estos dos identificadores públicos en{' '}
              <code className="bg-white px-1.5 py-0.5 rounded border border-[#E2E8F0]">
                public/google-config.json
              </code>{' '}
              siguiendo la guía <strong>CONFIGURACION_GOOGLE.md</strong>. También puedes probarlos localmente aquí:
            </p>
            <div>
              <label
                htmlFor="google-client-id-input"
                className="block font-semibold text-[#152B47] mb-1"
              >
                Google OAuth Client ID (público Web)
              </label>
              <input
                id="google-client-id-input"
                type="text"
                value={draftClientId}
                onChange={(e) => setDraftClientId(e.target.value)}
                placeholder="1234567890-abcdef.apps.googleusercontent.com"
                className="input-field text-xs"
              />
            </div>
            <div>
              <label
                htmlFor="apps-script-url-input"
                className="block font-semibold text-[#152B47] mb-1"
              >
                URL de implementación Web App (Google Apps Script)
              </label>
              <input
                id="apps-script-url-input"
                type="url"
                value={draftAppsScriptUrl}
                onChange={(e) => setDraftAppsScriptUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="input-field text-xs"
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button type="submit" className="btn-secondary text-xs py-1.5 px-3">
                Guardar parámetros en este navegador
              </button>
              {configSavedNotice && (
                <span className="text-[#16835F] font-semibold">
                  Parámetros actualizados.
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
