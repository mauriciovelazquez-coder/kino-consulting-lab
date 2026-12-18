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
  Info,
  Loader2,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDossier } from '../../db/DossierContext';
import { getLab02FromDossier, validateLab02Completeness } from '../../domain/lab02';
import { downloadLab02Pdf, generateLab02PdfBlob } from '../../pdf/generateLab02Pdf';
import {
  buildLabPdfFileName,
  formatCurrencyMxn,
  formatDateTimeEsMx,
} from '../../utils/formatters';

interface Lab02SummaryEvidenceProps {
  onJumpToField: (stage: 1 | 2 | 3 | 4 | 5, fieldId?: string) => void;
  onEditResponses: () => void;
}

export const Lab02SummaryEvidence: React.FC<Lab02SummaryEvidenceProps> = ({
  onJumpToField,
  onEditResponses,
}) => {
  const {
    dossier,
    flushSave,
    exportCurrentDossierJson,
    finalizeLab02WithEvidence,
    authSession,
    isDemoMode,
    cloudMetadata,
    hasPendingCloudChanges,
    openAccessModal,
  } = useDossier();
  const navigate = useNavigate();

  const lab02 = getLab02FromDossier(dossier);
  const checklist = validateLab02Completeness(dossier.organizationProfile, lab02);
  const allComplete = checklist.missingItems.length === 0;
  const econ = lab02.calculated.economicValue;

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [finalizeSyncError, setFinalizeSyncError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showLocalFinishNotice, setShowLocalFinishNotice] = useState(false);

  const isCloudEvidenceConfirmed = Boolean(
    !isDemoMode &&
      authSession?.authorized &&
      cloudMetadata.lab02CloudDelivery &&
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
      const blob = await generateLab02PdfBlob(dossier);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      console.error(err);
      setPdfError('No fue posible generar la vista previa del PDF del Laboratorio 02.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    setPdfError(null);
    try {
      await flushSave();
      await downloadLab02Pdf(dossier);
    } catch (err) {
      console.error(err);
      setPdfError('No fue posible descargar el reporte PDF del Laboratorio 02.');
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
      const outcome = await finalizeLab02WithEvidence();
      if (!outcome.ok) {
        if (outcome.mode === 'cloud') {
          setFinalizeSyncError(
            outcome.error ??
              'No fue posible almacenar la evidencia en Google Drive. Tus datos se conservaron localmente.'
          );
        } else {
          setPdfError(outcome.error ?? 'Error al finalizar el Laboratorio 02.');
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

  const stageRows: Array<{ stage: 1 | 2 | 3 | 4 | 5; name: string; ok: boolean }> = [
    { stage: 1, name: 'Etapa 01 — El reto competitivo de la empresa', ok: checklist.stage01Complete },
    { stage: 2, name: 'Etapa 02 — Identificación de los paradigmas', ok: checklist.stage02Complete },
    { stage: 3, name: 'Etapa 03 — Exploración de nuevos paradigmas', ok: checklist.stage03Complete },
    { stage: 4, name: 'Etapa 04 — Estimación del valor potencial', ok: checklist.stage04Complete },
    {
      stage: 5,
      name: 'Etapa 05 — Formulación de la oportunidad de consultoría',
      ok: checklist.stage05Complete,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Confirmación real de Google Drive */}
      {isCloudEvidenceConfirmed && cloudMetadata.lab02CloudDelivery && (
        <section
          data-testid="cloud-delivery-confirmed-banner-lab02"
          className="rounded-xl border-2 border-[#16835F] bg-[#16835F]/8 p-6 space-y-4"
        >
          <div className="flex items-start gap-3.5">
            <CheckCircle2
              className="h-7 w-7 text-[#16835F] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-[#152B47]">¡Laboratorio 02 completado!</h2>
              <p className="text-sm font-medium text-[#172B4D] leading-relaxed">
                Tu evidencia (Laboratorio 02.pdf y expediente JSON) ha sido guardada en Google Drive
                y se encuentra disponible para revisión del profesor.
              </p>
              <p className="text-xs text-[#64748B]">
                Confirmación del servidor:{' '}
                <strong>
                  {formatDateTimeEsMx(cloudMetadata.lab02CloudDelivery.deliveredAt)}
                </strong>{' '}
                · Carpeta académica:{' '}
                <strong>{cloudMetadata.lab02CloudDelivery.studentFolderName}</strong>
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
              Descargar copia del PDF
            </button>
            {cloudMetadata.lab02CloudDelivery.pdfUrl && (
              <a
                href={cloudMetadata.lab02CloudDelivery.pdfUrl}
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
              onClick={() => navigate('/')}
              className="btn-accent text-xs"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Regresar al panel principal
            </button>
          </div>
        </section>
      )}

      {/* Error de sincronización con reintento */}
      {finalizeSyncError && (
        <section
          role="alert"
          data-testid="cloud-delivery-error-banner-lab02"
          className="rounded-xl border border-[#D97706] bg-[#D97706]/10 p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <CloudOff className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm">
              <p className="font-bold text-[#152B47]">
                Evidencia pendiente de sincronización con Google Drive
              </p>
              <p className="text-xs text-[#172B4D] leading-relaxed">{finalizeSyncError}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pl-8">
            <button
              type="button"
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
          </div>
        </section>
      )}

      {/* Aclaración de evaluación: entrega completa / no entrega (SIN rúbrica numérica) */}
      <section className="rounded-xl border border-[#28649B]/30 bg-[#DCEAF5]/35 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#152B47]">
        <Info className="h-5 w-5 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Criterio de evaluación del Laboratorio 02:</strong> Entrega completa acredita el{' '}
          <strong>5% de la calificación final</strong> (evaluación únicamente por entrega completa /
          no entrega, sin calificación numérica automática). La rúbrica ponderada corresponde
          exclusivamente al proyecto final de consultoría (65%).
        </p>
      </section>

      {/* Estado general y lista de verificación */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#152B47]">
              Verificación integral y generación de evidencia — Laboratorio 02
            </h2>
            <p className="text-sm text-[#64748B]">
              Archivo automático del reporte:{' '}
              <code className="text-xs bg-[#F1F5F9] px-2 py-0.5 rounded text-[#152B47]">
                {buildLabPdfFileName(dossier.organizationProfile.studentName, '02')}
              </code>
            </p>
          </div>
          {lab02.completed && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16835F]/10 border border-[#16835F]/30 px-3.5 py-1 text-xs font-bold text-[#16835F]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {isCloudEvidenceConfirmed
                ? 'Laboratorio 02 finalizado y entregado en Drive'
                : 'Laboratorio 02 finalizado'}
            </span>
          )}
        </div>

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

        {!allComplete && (
          <div className="rounded-lg border border-[#C24141]/30 bg-[#C24141]/5 p-4 space-y-2.5">
            <p className="text-sm font-bold text-[#C24141]">
              Faltan {checklist.missingItems.length} requisito(s) obligatorio(s) para finalizar el
              Laboratorio 02:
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

        {/* Resumen rápido */}
        <dl className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-xs">
          <div>
            <dt className="text-[#64748B]">Atributos competitivos</dt>
            <dd className="font-bold text-[#152B47] mt-0.5">
              {lab02.stage01.competitiveAttributes.join(', ') || 'Pendiente'}
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Alternativas prioritarias</dt>
            <dd className="font-bold text-[#152B47] mt-0.5">
              {lab02.stage03.priorityAlternatives.filter((a) => a.alternative.trim()).length} de 2
              registradas
            </dd>
          </div>
          <div>
            <dt className="text-[#64748B]">Valor económico potencial (ex ante)</dt>
            <dd className="font-bold text-[#16835F] mt-0.5">
              {econ.status === 'calculated'
                ? formatCurrencyMxn(econ.totalPotentialValue)
                : econ.status === 'pending_baseline'
                  ? 'Línea base pendiente'
                  : 'Pendiente'}
            </dd>
          </div>
        </dl>

        {/* Botones de acción */}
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
            data-testid="finalize-lab02-btn"
            onClick={() => void handleFinalize()}
            disabled={!allComplete || finalizing}
            className="btn-accent text-sm font-bold tracking-wide"
            title={
              allComplete
                ? 'Validar, generar PDF y finalizar Laboratorio 02'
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

      {/* Aviso modo local/demo */}
      {(showLocalFinishNotice ||
        (lab02.completed && !isCloudEvidenceConfirmed && !finalizeSyncError)) && (
        <section className="rounded-xl border border-[#28649B]/35 bg-[#DCEAF5]/35 p-5 space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm text-[#152B47]">
              <p className="font-bold">
                {isDemoMode
                  ? 'Modo demostración finalizado localmente'
                  : 'Laboratorio 02 guardado en este dispositivo (pendiente de envío a Google Drive)'}
              </p>
              <p className="text-xs leading-relaxed text-[#172B4D]">
                {isDemoMode
                  ? 'Los expedientes de demostración permanecen aislados y nunca se sincronizan con la carpeta académica del profesor.'
                  : 'Inicia sesión con Google y vuelve a presionar FINALIZAR LABORATORIO para subir automáticamente Laboratorio 02.pdf y tu expediente JSON a la carpeta del profesor.'}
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
            </div>
          )}
        </section>
      )}

      {/* Visor PDF integrado */}
      {previewUrl && (
        <section className="executive-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3">
            <h3 className="text-sm font-bold text-[#152B47]">
              Vista previa del Reporte Ejecutivo PDF — Laboratorio 02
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
            title="Vista previa del reporte ejecutivo PDF del Laboratorio 02"
            src={previewUrl}
            className="h-[680px] w-full border-0"
          />
        </section>
      )}
    </div>
  );
};
