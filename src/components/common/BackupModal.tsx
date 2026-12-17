import React from 'react';
import { Download, HardDrive, ShieldCheck, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDossier } from '../../db/DossierContext';
import { formatDateTimeEsMx } from '../../utils/formatters';

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({ open, onClose }) => {
  const { dossier, exportCurrentDossierJson, lastSavedAt, isDemoMode } = useDossier();

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#152B47]/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2">
            <HardDrive className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
            <h2 id="backup-modal-title" className="text-lg font-bold text-[#152B47]">
              Respaldo del expediente
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de respaldo"
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F5F7FA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 px-6 py-5 text-sm text-[#172B4D]">
          <div className="rounded-lg border border-[#DCEAF5] bg-[#DCEAF5]/40 p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="h-4 w-4 text-[#28649B] mt-0.5 shrink-0" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-[#152B47]">
              Tus respuestas se guardan de inmediato en este navegador (Nivel 1: IndexedDB). Si iniciaste sesión con Google y aceptaste el aviso académico, también se sincronizan con la carpeta privada del profesor en Google Drive (Nivel 2). Conserva además una copia manual JSON (Nivel 3) por seguridad.
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs rounded-lg border border-[#E2E8F0] p-3.5 bg-[#F8FAFC]">
            <div>
              <dt className="text-[#64748B]">Modo activo</dt>
              <dd className="font-semibold text-[#152B47]">
                {isDemoMode ? 'Demostración ficticia' : 'Expediente real'}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Último guardado</dt>
              <dd className="font-semibold text-[#152B47]">{formatDateTimeEsMx(lastSavedAt)}</dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Estudiante</dt>
              <dd className="font-semibold text-[#152B47]">
                {dossier.organizationProfile.studentName || 'Sin capturar'}
              </dd>
            </div>
            <div>
              <dt className="text-[#64748B]">Avance Lab 01</dt>
              <dd className="font-semibold text-[#152B47]">
                {dossier.labs.lab01.calculated.progressPercent}%
              </dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                exportCurrentDossierJson();
                onClose();
              }}
              className="btn-primary w-full"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Descargar expediente JSON ahora
            </button>
            <Link
              to="/expediente"
              onClick={onClose}
              className="btn-secondary w-full text-center"
            >
              Ir a gestión completa de Mi expediente (importar / restaurar)
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
