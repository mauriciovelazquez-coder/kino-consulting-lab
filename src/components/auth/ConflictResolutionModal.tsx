import React, { useState } from 'react';
import { AlertTriangle, Cloud, Download, HardDrive, Loader2, ShieldCheck } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { getLab02FromDossier } from '../../domain/lab02';
import { formatDateTimeEsMx } from '../../utils/formatters';

export const ConflictResolutionModal: React.FC = () => {
  const { conflictState, resolveCloudConflict, exportSpecificDossierJson } = useDossier();
  const [resolving, setResolving] = useState<'keep_local' | 'keep_cloud' | null>(null);

  if (!conflictState) return null;

  const { localDossier, cloudDossier, localUpdatedAt, cloudUpdatedAt, recommendedWinner } =
    conflictState;

  const handleSelect = async (choice: 'keep_local' | 'keep_cloud') => {
    setResolving(choice);
    try {
      await resolveCloudConflict(choice);
    } finally {
      setResolving(null);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="conflict-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#152B47]/60 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl border border-[#E2E8F0] bg-white shadow-xl my-8">
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4 flex items-start gap-3 rounded-t-xl">
          <AlertTriangle className="h-6 w-6 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 id="conflict-modal-title" className="text-lg font-bold text-[#152B47]">
              Se encontraron dos versiones distintas de tu expediente
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Para evitar sobrescribir información más reciente, compara ambas fechas y selecciona cuál versión deseas conservar.
            </p>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Tarjeta Versión Local */}
            <div
              data-testid="conflict-card-local"
              className={`rounded-xl border p-4 space-y-3 ${
                recommendedWinner === 'local'
                  ? 'border-[#28649B] bg-[#DCEAF5]/25'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#152B47]">
                  <HardDrive className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
                  Versión en este dispositivo
                </span>
                {recommendedWinner === 'local' && (
                  <span className="rounded-full bg-[#28649B] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Más reciente
                  </span>
                )}
              </div>

              <dl className="space-y-1.5 text-xs">
                <div>
                  <dt className="text-[#64748B]">Última modificación:</dt>
                  <dd className="font-bold text-[#152B47]">
                    {formatDateTimeEsMx(localUpdatedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Estudiante / Organización:</dt>
                  <dd className="font-semibold text-[#172B4D]">
                    {localDossier.organizationProfile.studentName || 'Sin nombre'} ·{' '}
                    {localDossier.organizationProfile.organizationName || 'Sin organización'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Avance Laboratorios:</dt>
                  <dd className="font-semibold text-[#172B4D]">
                    Lab 01: {localDossier.labs.lab01.calculated.progressPercent}% (
                    {localDossier.labs.lab01.completed ? 'Finalizado' : 'En progreso'}) · Lab 02:{' '}
                    {getLab02FromDossier(localDossier).calculated.progressPercent}% (
                    {getLab02FromDossier(localDossier).completed ? 'Finalizado' : 'En progreso'})
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  data-testid="conflict-keep-local-btn"
                  disabled={resolving !== null}
                  onClick={() => void handleSelect('keep_local')}
                  className="btn-primary w-full text-xs"
                >
                  {resolving === 'keep_local' && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Conservar versión de este dispositivo
                </button>
                <button
                  type="button"
                  onClick={() => exportSpecificDossierJson(localDossier, 'Respaldo_Local')}
                  className="btn-secondary w-full text-xs py-1.5"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Descargar JSON local
                </button>
              </div>
            </div>

            {/* Tarjeta Versión Google Drive */}
            <div
              data-testid="conflict-card-cloud"
              className={`rounded-xl border p-4 space-y-3 ${
                recommendedWinner === 'cloud'
                  ? 'border-[#259D9B] bg-[#259D9B]/10'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#152B47]">
                  <Cloud className="h-4 w-4 text-[#259D9B]" aria-hidden="true" />
                  Versión en Google Drive
                </span>
                {recommendedWinner === 'cloud' && (
                  <span className="rounded-full bg-[#259D9B] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    Más reciente
                  </span>
                )}
              </div>

              <dl className="space-y-1.5 text-xs">
                <div>
                  <dt className="text-[#64748B]">Última modificación:</dt>
                  <dd className="font-bold text-[#152B47]">
                    {formatDateTimeEsMx(cloudUpdatedAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Estudiante / Organización:</dt>
                  <dd className="font-semibold text-[#172B4D]">
                    {cloudDossier.organizationProfile.studentName || 'Sin nombre'} ·{' '}
                    {cloudDossier.organizationProfile.organizationName || 'Sin organización'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[#64748B]">Avance Laboratorios:</dt>
                  <dd className="font-semibold text-[#172B4D]">
                    Lab 01: {cloudDossier.labs.lab01.calculated.progressPercent}% (
                    {cloudDossier.labs.lab01.completed ? 'Finalizado' : 'En progreso'}) · Lab 02:{' '}
                    {getLab02FromDossier(cloudDossier).calculated.progressPercent}% (
                    {getLab02FromDossier(cloudDossier).completed ? 'Finalizado' : 'En progreso'})
                  </dd>
                </div>
              </dl>

              <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  data-testid="conflict-keep-cloud-btn"
                  disabled={resolving !== null}
                  onClick={() => void handleSelect('keep_cloud')}
                  className="btn-accent w-full text-xs"
                >
                  {resolving === 'keep_cloud' && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Conservar versión de Google Drive
                </button>
                <button
                  type="button"
                  onClick={() => exportSpecificDossierJson(cloudDossier, 'Respaldo_Drive')}
                  className="btn-secondary w-full text-xs py-1.5"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Descargar JSON de la nube
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#16835F]/30 bg-[#16835F]/5 p-3.5 flex items-start gap-2.5 text-xs text-[#152B47]">
            <ShieldCheck className="h-4 w-4 text-[#16835F] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong>Respaldo automático garantizado:</strong> Antes de aplicar tu elección, la plataforma guardará automáticamente una copia de seguridad de la otra versión tanto en este navegador como en tu carpeta <em>Historial de versiones</em> de Google Drive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
