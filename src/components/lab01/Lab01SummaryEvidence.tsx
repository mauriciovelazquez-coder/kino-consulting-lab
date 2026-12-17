import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Cloud,
  CloudOff,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileJson,
  Flag,
  Loader2,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDossier } from '../../db/DossierContext';
import { validateLab01Completeness } from '../../domain/calculations';
import { downloadLab01Pdf, generateLab01PdfBlob } from '../../pdf/generateLab01Pdf';
import { buildPdfFileName, formatDateTimeEsMx } from '../../utils/formatters';

interface Lab01SummaryEvidenceProps {
  onJumpToField: (stage: 1 | 2 | 3 | 4 | 5 | 6, fieldId?: string) => void;
  onEditResponses: () => void;
}

export const Lab01SummaryEvidence: React.FC<Lab01SummaryEvidenceProps> = ({
  onJumpToField,
  onEditResponses,
}) => {
  const {
    dossier,
    flushSave,
    exportCurrentDossierJson,
    finalizeLab01WithEvidence,
    authSession,
    isDemoMode,
    cloudMetadata,
    hasPendingCloudChanges,
    openAccessModal,
  } = useDossier();
  const navigate = useNavigate();

  const lab01 = dossier.labs.lab01;
  const checklist = validateLab01Completeness(dossier.organizationProfile, lab01);
  const allComplete = checklist.missingItems.length === 0;

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [finalizeSyncError, setFinalizeSyncError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showLocalFinishNotice, setShowLocalFinishNotice] = useState(false);

  // Únicamente es true cuando el servidor de Google confirmó recepción del PDF y acceso del profesor, y no hay cambios posteriores sin sincronizar
  const isCloudEvidenceConfirmed = Boolean(
    !isDemoMode &&
      authSession?.authorized &&
      cloudMetadata.lab01CloudDelivery &&
      !hasPendingCloudChanges
  );

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handlePreview = async () => {
    setGeneratingPdf(true);
    setPdfError(null);
    try {
      await flushSave();
      const blob = await generateLab01PdfBlob(dossier);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const nextUrl = URL.createObjectURL(blob);
      setPreviewUrl(nextUrl);
    } catch (err) {
      console.error(err);
      setPdfError('No fue posible generar la vista previa del PDF.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    setPdfError(null);
    try {
      await flushSave();
      await downloadLab01Pdf(dossier);
    } catch (err) {
      console.error(err);
      setPdfError('No fue posible descargar el reporte PDF.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleFinalize = async () => {
    if (!allComplete || finalizing) return;
    setFinalizing(true);
    setPdfError(null);
    setFinalizeSyncError(null);
    try {
      const outcome = await finalizeLab01WithEvidence();
      if (!outcome.ok) {
        if (outcome.mode === 'cloud') {
          setFinalizeSyncError(
            outcome.error ??
              'No fue posible almacenar la evidencia en Google Drive. Tus datos se conservaron localmente.'
          );
        } else {
          setPdfError(outcome.error ?? 'Error al finalizar el laboratorio.');
        }
        return;
      }

      if (outcome.mode === 'local') {
        setShowLocalFinishNotice(true);
      }
    } finally {
      setFinalizing(false);
    }
  };

  const stageRows: Array<{ stage: 1 | 2 | 3 | 4 | 5 | 6; name: string; ok: boolean }> = [
    { stage: 1, name: 'Etapa 01 — Conoce tu organización', ok: checklist.stage01Complete },
    { stage: 2, name: 'Etapa 02 — Posición competitiva', ok: checklist.stage02Complete },
    { stage: 3, name: 'Etapa 03 — Tendencias del entorno', ok: checklist.stage03Complete },
    { stage: 4, name: 'Etapa 04 — Identificación de problemas', ok: checklist.stage04Complete },
    { stage: 5, name: 'Etapa 05 — Priorización del reto', ok: checklist.stage05Complete },
    { stage: 6, name: 'Etapa 06 — Reto de consultoría', ok: checklist.stage06Complete },
  ];

  const selectedProblem = lab01.stage04.problems.find(
    (p) => p.id === lab01.stage05.selectedProblemId
  );

  return (
    <div className="space-y-6">
      {/* Confirmación oficial de evidencia almacenada en Google Drive (solo tras respuesta exitosa del servidor) */}
      {isCloudEvidenceConfirmed && cloudMetadata.lab01CloudDelivery && (
        <section
          data-testid="cloud-delivery-confirmed-banner"
          className="rounded-xl border-2 border-[#16835F] bg-[#16835F]/8 p-6 space-y-4"
        >
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="h-7 w-7 text-[#16835F] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#152B47]">¡Laboratorio completado!</h2>
              <p className="text-sm font-medium text-[#172B4D] leading-relaxed">
                Tu evidencia ha sido guardada correctamente en Google Drive y se encuentra disponible para revisión del profesor.
              </p>
              <p className="text-xs text-[#64748B]">
                Confirmación del servidor:{' '}
                <strong>
                  {formatDateTimeEsMx(cloudMetadata.lab01CloudDelivery.deliveredAt)}
                </strong>{' '}
                · Carpeta académica:{' '}
                <strong>{cloudMetadata.lab01CloudDelivery.studentFolderName}</strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={generatingPdf}
              className="btn-primary text-xs"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Descargar una copia del PDF
            </button>

            <button
              type="button"
              onClick={() => void handlePreview()}
              disabled={generatingPdf}
              className="btn-secondary text-xs"
            >
              <Eye className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
              Consultar el reporte
            </button>

            {cloudMetadata.lab01CloudDelivery.pdfUrl && (
              <a
                href={cloudMetadata.lab01CloudDelivery.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                Ver PDF en Google Drive
              </a>
            )}

            <button
              type="button"
              onClick={exportCurrentDossierJson}
              className="btn-secondary text-xs"
            >
              <FileJson className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
              Descargar el expediente JSON
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-accent text-xs"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Regresar al panel principal
            </button>
          </div>
        </section>
      )}

      {/* Alerta cuando falló la sincronización de evidencia con Google Drive (nunca se marca como entregada) */}
      {finalizeSyncError && (
        <section
          role="alert"
          data-testid="cloud-delivery-error-banner"
          className="rounded-xl border border-[#D97706] bg-[#D97706]/10 p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <CloudOff className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-[#152B47]">
                Evidencia pendiente de sincronización con Google Drive
              </p>
              <p className="text-xs text-[#172B4D] leading-relaxed">{finalizeSyncError}</p>
              <p className="text-xs text-[#64748B]">
                Tus respuestas y cálculos están resguardados localmente en este navegador, pero la evidencia no se marcará como recibida por el profesor hasta completar la sincronización.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pl-8">
            <button
              type="button"
              data-testid="retry-finalize-cloud-btn"
              onClick={() => void handleFinalize()}
              disabled={finalizing}
              className="btn-primary text-xs"
            >
              {finalizing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Reintentar envío a Google Drive
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              className="btn-secondary text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar copia local del PDF
            </button>
            <button
              type="button"
              onClick={exportCurrentDossierJson}
              className="btn-secondary text-xs"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar respaldo JSON
            </button>
          </div>
        </section>
      )}

      {/* Estado general */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#152B47]">
              Verificación integral y generación de evidencia
            </h2>
            <p className="text-sm text-[#64748B]">
              Archivo automático del reporte:{' '}
              <code className="text-xs bg-[#F1F5F9] px-2 py-0.5 rounded text-[#152B47]">
                {buildPdfFileName(dossier.organizationProfile.studentName)}
              </code>
            </p>
          </div>
          {lab01.completed && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16835F]/10 border border-[#16835F]/30 px-3.5 py-1 text-xs font-bold text-[#16835F]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isCloudEvidenceConfirmed
                ? 'Laboratorio 01 finalizado y entregado en Drive'
                : 'Laboratorio 01 finalizado'}
            </span>
          )}
        </div>

        {/* Lista de verificación por etapa */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {stageRows.map((row) => (
            <button
              key={row.stage}
              type="button"
              onClick={() => onJumpToField(row.stage)}
              className={`flex items-center justify-between rounded-lg border p-3.5 text-left text-xs transition-colors cursor-pointer ${
                row.ok
                  ? 'border-[#16835F]/30 bg-[#16835F]/5 text-[#152B47]'
                  : 'border-[#D97706]/40 bg-[#D97706]/5 text-[#152B47] hover:bg-[#D97706]/10'
              }`}
            >
              <span className="font-semibold pr-2">{row.name}</span>
              {row.ok ? (
                <CheckCircle2 className="h-4 w-4 text-[#16835F] shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 text-[#D97706] shrink-0" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        {/* Campos faltantes con navegación directa */}
        {!allComplete && (
          <div className="rounded-lg border border-[#C24141]/30 bg-[#C24141]/5 p-4 space-y-2.5">
            <p className="text-sm font-bold text-[#C24141]">
              Faltan {checklist.missingItems.length} requisito(s) obligatorio(s) para finalizar el laboratorio:
            </p>
            <ul className="space-y-1.5 text-xs">
              {checklist.missingItems.map((item, idx) => (
                <li
                  key={`${item.stage}-${item.label}-${idx}`}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-[#172B4D]">
                    <strong>Etapa 0{item.stage}:</strong> {item.label}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpToField(item.stage, item.fieldId)}
                    className="font-semibold text-[#28649B] hover:underline shrink-0 cursor-pointer"
                  >
                    Ir al campo →
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Resumen ejecutivo rápido */}
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs">
          <div>
            <dt className="text-[#64748B]">Cuadrante competitivo</dt>
            <dd className="font-bold text-[#152B47] mt-0.5">
              {lab01.calculated.positioning.quadrant ?? 'Pendiente'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Reto prioritario seleccionado</dt>
            <dd className="font-bold text-[#152B47] mt-0.5">
              {selectedProblem?.name.trim() || 'Pendiente'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Indicadores preliminares</dt>
            <dd className="font-bold text-[#152B47] mt-0.5">
              {lab01.stage06.indicators.filter((i) => i.name.trim()).length} de 3 definidos
            </dd>
          </div>
        </dl>

        {/* Botones de acción exigidos */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => void handlePreview()}
            disabled={generatingPdf || finalizing}
            className="btn-secondary text-sm"
          >
            {generatingPdf ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            )}
            Vista previa
          </button>

          <button
            type="button"
            onClick={() => void handleDownloadPdf()}
            disabled={generatingPdf || finalizing}
            className="btn-primary text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Descargar reporte ejecutivo PDF
          </button>

          <button
            type="button"
            onClick={exportCurrentDossierJson}
            disabled={finalizing}
            className="btn-secondary text-sm"
          >
            <FileJson className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            Descargar expediente JSON
          </button>

          <button
            type="button"
            onClick={onEditResponses}
            disabled={finalizing}
            className="btn-secondary text-sm"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Editar respuestas
          </button>

          <button
            type="button"
            data-testid="finalize-lab-btn"
            onClick={() => void handleFinalize()}
            disabled={!allComplete || finalizing}
            className="btn-accent text-sm font-bold tracking-wide"
            title={
              allComplete
                ? 'Validar, generar PDF y finalizar Laboratorio 01'
                : 'Completa todos los campos obligatorios antes de finalizar'
            }
          >
            {finalizing ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Flag className="h-4 w-4" aria-hidden="true" />
            )}
            FINALIZAR LABORATORIO
          </button>
        </div>

        {pdfError && (
          <p role="alert" className="text-sm font-medium text-[#C24141]">
            {pdfError}
          </p>
        )}
      </section>

      {/* Recordatorio cuando el estudiante finalizó en modo local sin Google Drive */}
      {(showLocalFinishNotice || (lab01.completed && !isCloudEvidenceConfirmed && !finalizeSyncError)) && (
        <section className="rounded-xl border border-[#28649B]/35 bg-[#DCEAF5]/35 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm text-[#152B47]">
              <p className="font-bold">
                {isDemoMode
                  ? 'Modo demostración finalizado localmente'
                  : 'Laboratorio guardado en este dispositivo (pendiente de envío a Google Drive)'}
              </p>
              <p className="text-xs leading-relaxed text-[#172B4D]">
                {isDemoMode
                  ? 'Los expedientes de demostración permanecen aislados y nunca se sincronizan con la carpeta académica del profesor.'
                  : 'Actualmente trabajas en modo local. Si deseas que tu reporte PDF y tu expediente queden guardados automáticamente en la carpeta de Google Drive del profesor, inicia sesión con Google y vuelve a presionar FINALIZAR LABORATORIO, o descarga tus archivos PDF y JSON manualmente.'}
              </p>
            </div>
          </div>

          {!isDemoMode && !authSession && (
            <div className="flex flex-wrap items-center gap-2.5 pl-8">
              <button
                type="button"
                onClick={openAccessModal}
                className="btn-primary text-xs font-bold"
              >
                <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
                CONTINUAR CON GOOGLE
              </button>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="btn-secondary text-xs"
              >
                Regresar al panel principal
              </button>
            </div>
          )}
        </section>
      )}

      {/* Visor integrado de Vista Previa del PDF */}
      {previewUrl && (
        <section className="executive-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
            <h3 className="text-sm font-bold text-[#152B47]">
              Vista previa del Reporte Ejecutivo PDF
            </h3>
            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(previewUrl);
                setPreviewUrl(null);
              }}
              aria-label="Cerrar vista previa del PDF"
              className="rounded p-1 text-[#64748B] hover:bg-[#E2E8F0]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <iframe
            title="Vista previa del reporte ejecutivo PDF"
            src={previewUrl}
            className="h-[680px] w-full border-0"
          />
        </section>
      )}
    </div>
  );
};
