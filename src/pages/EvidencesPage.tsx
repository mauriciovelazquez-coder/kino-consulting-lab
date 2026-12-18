import React, { useState } from 'react';
import { Award, Download, FileCheck2, FileJson, Info, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { COURSE_CONFIG } from '../config/course';
import { LAB01_RUBRIC, LAB01_RUBRIC_TOTAL } from '../config/rubric';
import { useDossier } from '../db/DossierContext';
import { validateLab01Completeness } from '../domain/calculations';
import { getLab02FromDossier, validateLab02Completeness } from '../domain/lab02';
import { downloadLab01Pdf } from '../pdf/generateLab01Pdf';
import { downloadLab02Pdf } from '../pdf/generateLab02Pdf';

export const EvidencesPage: React.FC = () => {
  const { dossier, exportCurrentDossierJson } = useDossier();
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [generatingLab02Pdf, setGeneratingLab02Pdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [lab02PdfError, setLab02PdfError] = useState<string | null>(null);

  const checklist = validateLab01Completeness(dossier.organizationProfile, dossier.labs.lab01);
  const isReady = checklist.missingItems.length === 0;
  const lab02 = getLab02FromDossier(dossier);
  const lab02Checklist = validateLab02Completeness(dossier.organizationProfile, lab02);
  const isLab02Ready = lab02Checklist.missingItems.length === 0;

  const handleDownloadLab02Pdf = async () => {
    setGeneratingLab02Pdf(true);
    setLab02PdfError(null);
    try {
      await downloadLab02Pdf(dossier);
    } catch (err) {
      console.error(err);
      setLab02PdfError(
        'Ocurrió un error al generar el reporte PDF del Laboratorio 02.'
      );
    } finally {
      setGeneratingLab02Pdf(false);
    }
  };

  const handleDownloadPdf = async () => {
    setGeneratingPdf(true);
    setPdfError(null);
    try {
      await downloadLab01Pdf(dossier);
    } catch (err) {
      console.error(err);
      setPdfError('Ocurrió un error al generar el reporte PDF. Verifica que tus respuestas estén completas.');
    } finally {
      setGeneratingPdf(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
          <FileCheck2 className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
          Evidencias y Criterios de Evaluación
        </h1>
        <p className="text-sm text-[#64748B]">
          Descarga tus entregables de los Laboratorios 01 y 02 y consulta los criterios de evaluación de cada módulo.
        </p>
      </header>

      {/* Entregables del Laboratorio 01 */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">
              Laboratorio 01 — Reporte Ejecutivo y Expediente
            </h2>
            <p className="text-xs text-[#64748B]">
              Avance de completitud: <strong>{dossier.labs.lab01.calculated.progressPercent}%</strong> ·{' '}
              {isReady
                ? 'Todas las etapas obligatorias están completas.'
                : `Faltan ${checklist.missingItems.length} elemento(s) por completar.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={generatingPdf}
              className="btn-primary text-xs"
            >
              {generatingPdf ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Descargar reporte ejecutivo PDF
            </button>
            <button
              type="button"
              onClick={exportCurrentDossierJson}
              className="btn-secondary text-xs"
            >
              <FileJson className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
              Descargar expediente JSON
            </button>
          </div>
        </div>

        {pdfError && (
          <p className="text-sm font-medium text-[#C24141]">{pdfError}</p>
        )}

        <div className="rounded-lg border border-[#D97706]/30 bg-[#D97706]/5 p-4 text-xs text-[#172B4D] leading-relaxed flex items-start gap-2.5">
          <Info className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Aviso de resguardo:</strong> El reporte PDF y el archivo JSON contienen información
            de la organización analizada y deben resguardarse de forma segura conforme a los acuerdos de confidencialidad académica.
          </p>
        </div>

        {!isReady && (
          <div className="text-xs text-[#64748B]">
            Puedes revisar los campos pendientes desde la{' '}
            <Link to="/laboratorios/lab-01?stage=7" className="font-semibold text-[#28649B] hover:underline">
              pantalla de resumen y verificación del Laboratorio 01
            </Link>
            .
          </div>
        )}
      </section>

      {/* Entregables del Laboratorio 02 */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">
              Laboratorio 02 — Transformación de paradigmas y valor competitivo
            </h2>
            <p className="text-xs text-[#64748B]">
              Avance de completitud: <strong>{lab02.calculated.progressPercent}%</strong> ·{' '}
              {isLab02Ready
                ? 'Todas las etapas obligatorias están completas.'
                : `Faltan ${lab02Checklist.missingItems.length} elemento(s) por completar.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => void handleDownloadLab02Pdf()}
              disabled={generatingLab02Pdf}
              className="btn-primary text-xs"
            >
              {generatingLab02Pdf ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              Descargar PDF Laboratorio 02
            </button>
            <Link to="/laboratorios/lab-02" className="btn-secondary text-xs">
              Abrir Laboratorio 02
            </Link>
          </div>
        </div>

        {lab02PdfError && <p className="text-sm font-medium text-[#C24141]">{lab02PdfError}</p>}

        <div className="rounded-lg border border-[#28649B]/30 bg-[#DCEAF5]/30 p-3.5 text-xs text-[#152B47] leading-relaxed">
          <strong>Evaluación del Laboratorio 02 (5%):</strong> Se evalúa únicamente por{' '}
          <strong>entrega completa / no entrega</strong>. No incluye tabla de rúbrica de puntos; la
          rúbrica ponderada corresponde exclusivamente al proyecto final de consultoría (65%).
        </div>
      </section>

      {/* Criterios de evaluación */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
            <h2 className="text-xl font-bold text-[#152B47]">Criterios de evaluación</h2>
          </div>
          <span className="rounded-full bg-[#DCEAF5] px-3 py-1 text-xs font-bold text-[#152B47]">
            Valor del laboratorio: {COURSE_CONFIG.evaluation.perLabPercent}% de la calificación final
          </span>
        </div>

        <div className="rounded-lg border border-[#28649B]/25 bg-[#F8FAFC] p-3.5 text-xs text-[#152B47] leading-relaxed">
          La aplicación valida únicamente que las actividades estén completas.{' '}
          <strong>La evaluación académica será realizada por el profesor</strong> ({COURSE_CONFIG.professor}); completar todos los campos no asigna una calificación automática ni equivale al porcentaje de logro académico.
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-3">Criterio</th>
                <th className="px-4 py-3">Descripción del desempeño esperado</th>
                <th className="px-4 py-3 text-right">Puntaje máximo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {LAB01_RUBRIC.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3.5 font-semibold text-[#152B47] whitespace-nowrap">
                    {item.criterion}
                  </td>
                  <td className="px-4 py-3.5 text-[#172B4D] text-xs leading-relaxed">
                    {item.description}
                  </td>
                  <td className="px-4 py-3.5 text-right font-display font-bold text-[#152B47] whitespace-nowrap">
                    {item.maxPoints} puntos
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#152B47] bg-[#F8FAFC]">
                <td className="px-4 py-3 font-display font-bold text-[#152B47]" colSpan={2}>
                  Total de la rúbrica
                </td>
                <td className="px-4 py-3 text-right font-display font-bold text-[#152B47]">
                  {LAB01_RUBRIC_TOTAL} puntos
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
