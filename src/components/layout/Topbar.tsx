import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  GraduationCap,
  Loader2,
  Menu,
  User,
} from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { formatDateTimeEsMx } from '../../utils/formatters';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenBackup: () => void;
  onOpenGlossary: () => void;
}

export const Topbar: React.FC<TopbarProps> = ({
  onOpenMobileMenu,
  onOpenBackup,
  onOpenGlossary,
}) => {
  const {
    dossier,
    saveStatus,
    saveStatusMessage,
    cloudSyncStatus,
    lastCloudSyncedAt,
    authSession,
    isProfessor,
    isDemoMode,
    openAccessModal,
  } = useDossier();
  const { studentName, organizationName } = dossier.organizationProfile;

  const isSpinning =
    saveStatus === 'saving' || (!isDemoMode && authSession && cloudSyncStatus === 'syncing');
  const isWarning =
    !isDemoMode &&
    authSession &&
    (cloudSyncStatus === 'offline_pending' ||
      cloudSyncStatus === 'reauth_required' ||
      cloudSyncStatus === 'unauthorized_student');
  const isError =
    saveStatus === 'error' || (!isDemoMode && authSession && cloudSyncStatus === 'sync_error');

  const displayPersonName =
    studentName.trim() || authSession?.user.name || 'Sin asignar';

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      {isDemoMode && (
        <div className="bg-[#D97706] px-4 py-1.5 text-center text-xs font-semibold text-white">
          Modo demostración activo (organización ficticia aislada — nunca se sincroniza con Google Drive).
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 lg:px-8">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Abrir menú de navegación"
            className="inline-flex lg:hidden rounded-lg border border-[#E2E8F0] p-2 text-[#152B47] hover:bg-[#F5F7FA]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm min-w-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <User className="h-4 w-4 text-[#28649B] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                {isProfessor ? 'Profesor:' : 'Estudiante:'}
              </span>
              <span className="font-semibold text-[#152B47] truncate max-w-[180px] sm:max-w-xs">
                {displayPersonName}
              </span>
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
              <Building2 className="h-4 w-4 text-[#259D9B] shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                Organización:
              </span>
              <span className="font-semibold text-[#152B47] truncate max-w-[200px] sm:max-w-xs">
                {organizationName.trim() || 'Pendiente de registro'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Estado de guardado local / Google Drive + fecha de última sincronización */}
          <div className="flex flex-col items-end">
            <div
              role="status"
              aria-live="polite"
              data-testid="topbar-save-status"
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                isError
                  ? 'border-[#C24141]/30 bg-[#C24141]/5 text-[#C24141]'
                  : isWarning
                    ? 'border-[#D97706]/35 bg-[#D97706]/10 text-[#D97706]'
                    : isSpinning
                      ? 'border-[#28649B]/30 bg-[#DCEAF5]/60 text-[#28649B]'
                      : 'border-[#16835F]/25 bg-[#16835F]/5 text-[#16835F]'
              }`}
            >
              {isSpinning && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
              {!isSpinning && isError && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
              {!isSpinning && !isError && isWarning && (
                <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {!isSpinning && !isError && !isWarning && (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{saveStatusMessage}</span>
            </div>
            {!isDemoMode && authSession && lastCloudSyncedAt && (
              <span
                data-testid="last-cloud-sync-time"
                className="text-[10px] text-[#64748B] pr-1 mt-0.5"
              >
                Última sincronización: {formatDateTimeEsMx(lastCloudSyncedAt)}
              </span>
            )}
          </div>

          {/* Acceso / Estado de cuenta Google */}
          {authSession ? (
            <button
              type="button"
              onClick={openAccessModal}
              data-testid="topbar-google-account-btn"
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                cloudSyncStatus === 'reauth_required'
                  ? 'border-[#D97706] bg-[#D97706]/10 text-[#D97706]'
                  : 'border-[#28649B]/30 bg-[#DCEAF5]/40 text-[#152B47] hover:bg-[#DCEAF5]/80'
              }`}
              title={`Conectado como ${authSession.user.email} (${authSession.user.role})`}
            >
              {isProfessor ? (
                <GraduationCap className="h-3.5 w-3.5 text-[#152B47]" aria-hidden="true" />
              ) : (
                <Cloud className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
              )}
              <span className="hidden md:inline max-w-[140px] truncate">
                {authSession.user.email}
              </span>
              <span className="rounded bg-[#152B47] px-1.5 py-0.2 text-[10px] font-bold text-white">
                {authSession.user.role}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={openAccessModal}
              data-testid="topbar-google-login-btn"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#28649B] bg-[#28649B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#152B47] transition-colors cursor-pointer"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CONTINUAR CON GOOGLE</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenGlossary}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
            <span className="hidden sm:inline">Glosario</span>
          </button>

          <button
            type="button"
            onClick={onOpenBackup}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <Download className="h-3.5 w-3.5 text-[#152B47]" aria-hidden="true" />
            <span>Respaldo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
