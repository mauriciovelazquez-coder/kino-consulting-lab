import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileJson,
  Flag,
  Loader2,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { validateLab01Completeness } from '../../domain/calculations';
import { downloadLab01Pdf, generateLab01PdfBlob } from '../../pdf/generateLab01Pdf';
import { buildPdfFileName } from '../../utils/formatters';

interface Lab01SummaryEvidenceProps {
  onJumpToField: (stage: 1 | 2 | 3 | 4 | 5 | 6, fieldId?: string) => void;
  onEditResponses: () => void;
}

export const Lab01SummaryEvidence: React.FC<Lab01SummaryEvidenceProps> = ({
  onJumpToField,
  onEditResponses,
}) => {
  const { dossier, updateLab01, flushSave, exportCurrentDossierJson } = useDossier();
  const lab01 = dossier.labs.lab01;
  const checklist = validateLab01Completeness(dossier.organizationProfile, lab01);
  const allComplete = checklist.missingItems.length === 0;

  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [showFinishReminder, setShowFinishReminder] = useState(false);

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
    if (!allComplete) return;
    updateLab01((prev) => ({
      ...prev,
      completed: true,
      completedAt: new Date().toISOString(),
      currentStage: 7,
    }));
    await flushSave();
    setShowFinishReminder(true);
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
              Laboratorio 01 finalizado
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
                <li key={`${item.stage}-${item.label}-${idx}`} className="flex items-center justify-between gap-3">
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
            disabled={generatingPdf}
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
            disabled={generatingPdf}
            className="btn-primary text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Descargar reporte ejecutivo PDF
          </button>

          <button
            type="button"
            onClick={exportCurrentDossierJson}
            className="btn-secondary text-sm"
          >
            <FileJson className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            Descargar expediente JSON
          </button>

          <button type="button" onClick={onEditResponses} className="btn-secondary text-sm">
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Editar respuestas
          </button>

          <button
            type="button"
            onClick={() => void handleFinalize()}
            disabled={!allComplete}
            className="btn-accent text-sm"
            title={
              allComplete
                ? 'Marcar Laboratorio 01 como finalizado'
                : 'Completa todos los campos obligatorios antes de finalizar'
            }
          >
            <Flag className="h-4 w-4" aria-hidden="true" />
            Finalizar laboratorio
          </button>
        </div>

        {pdfError && (
          <p role="alert" className="text-sm font-medium text-[#C24141]">
            {pdfError}
          </p>
        )}
      </section>

      {/* Recordatorio al finalizar */}
      {(showFinishReminder || lab01.completed) && (
        <section className="rounded-xl border border-[#16835F]/35 bg-[#16835F]/5 p-5 space-y-2">
          <div className="flex items-start gap-3">
            <ShieldAlert className="h-5 w-5 text-[#16835F] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm text-[#152B47]">
              <p className="font-bold">
                Recuerda descargar tu expediente JSON de respaldo
              </p>
              <p className="text-xs leading-relaxed text-[#172B4D]">
                El almacenamiento local de este navegador (IndexedDB) no equivale a un respaldo en la nube.
                Descarga y conserva tu archivo JSON junto con el PDF ejecutivo para futuras sesiones de la materia.
              </p>
            </div>
          </div>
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
