import React from 'react';
import {
  AlertCircle,
  BookOpen,
  Building2,
  CheckCircle2,
  Download,
  Loader2,
  Menu,
  User,
} from 'lucide-react';
import { useDossier } from '../../db/DossierContext';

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
  const { dossier, saveStatus, saveStatusMessage, isDemoMode } = useDossier();
  const { studentName, organizationName } = dossier.organizationProfile;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-xs">
      {isDemoMode && (
        <div className="bg-[#D97706] px-4 py-1.5 text-center text-xs font-semibold text-white">
          Modo demostración activo (organización ficticia aislada de tu expediente real).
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
                Estudiante:
              </span>
              <span className="font-semibold text-[#152B47] truncate max-w-[180px] sm:max-w-xs">
                {studentName.trim() || 'Sin asignar'}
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

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Estado de guardado */}
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
              saveStatus === 'error'
                ? 'border-[#C24141]/30 bg-[#C24141]/5 text-[#C24141]'
                : saveStatus === 'saving'
                  ? 'border-[#28649B]/30 bg-[#DCEAF5]/60 text-[#28649B]'
                  : 'border-[#16835F]/25 bg-[#16835F]/5 text-[#16835F]'
            }`}
          >
            {saveStatus === 'saving' && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            {saveStatus === 'error' && <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />}
            {(saveStatus === 'saved' || saveStatus === 'idle') && (
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{saveStatusMessage}</span>
          </div>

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
