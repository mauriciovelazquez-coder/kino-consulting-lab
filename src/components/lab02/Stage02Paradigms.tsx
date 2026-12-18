import React from 'react';
import { CheckCircle2, HelpCircle } from 'lucide-react';
import {
  getLab02FromDossier,
  getLab02Stage02Feedback,
  PARADIGM_GUIDING_QUESTIONS,
} from '../../domain/lab02';
import { useDossier } from '../../db/DossierContext';
import type { EvidenceClassification, ParadigmRow } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage02Paradigms: React.FC = () => {
  const { dossier, updateLab02 } = useDossier();
  const lab02 = getLab02FromDossier(dossier);

  const updateParadigm = (index: 0 | 1, patch: Partial<ParadigmRow>) => {
    updateLab02((prev) => {
      const nextParadigms: [ParadigmRow, ParadigmRow] = [
        { ...prev.stage02.paradigms[0] },
        { ...prev.stage02.paradigms[1] },
      ];
      nextParadigms[index] = {
        ...nextParadigms[index],
        ...patch,
      };
      return {
        ...prev,
        stage02: { paradigms: nextParadigms },
      };
    });
  };

  const feedback = getLab02Stage02Feedback(lab02);

  return (
    <div className="space-y-6">
      {/* Fundamento conceptual breve */}
      <section className="executive-card p-5 space-y-3 border-l-4 border-l-[#28649B]">
        <h2 className="text-base font-bold text-[#152B47]">
          Fundamento conceptual: más allá de la “parálisis de paradigma”
        </h2>
        <p className="text-xs sm:text-sm text-[#172B4D] leading-relaxed">
          La <strong>parálisis de paradigma</strong> (Barker) es una metáfora útil para señalar la
          rigidez ante el cambio, pero no sustituye los constructos científicos de la gestión
          organizacional. En consultoría conviene contrastarla con:
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <p className="font-bold text-[#152B47]">Inercia organizacional</p>
            <p className="text-[#64748B] mt-0.5">
              Rutinas, incentivos y estructuras heredadas que dificultan cambiar aunque el entorno ya
              haya evolucionado (Hannan y Freeman).
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <p className="font-bold text-[#152B47]">Sesgos cognitivos</p>
            <p className="text-[#64748B] mt-0.5">
              Atajos mentales (sesgo de statu quo, confirmación o costo hundido) que nos hacen dar
              por cierta una explicación sin verificarla (Kahneman).
            </p>
          </div>
          <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
            <p className="font-bold text-[#152B47]">Aprendizaje de doble ciclo</p>
            <p className="text-[#64748B] mt-0.5">
              Cuestionar las normas, políticas y supuestos subyacentes en lugar de solo corregir
              errores repetitivos dentro de la misma regla (Argyris y Schön).
            </p>
          </div>
        </div>
      </section>

      {/* 4 preguntas orientadoras */}
      <section className="rounded-xl border border-[#28649B]/25 bg-[#DCEAF5]/30 p-5 space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#152B47]">
          Cuatro preguntas orientadoras para detectar paradigmas
        </h3>
        <ol className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm text-[#172B4D] list-decimal list-inside">
          {PARADIGM_GUIDING_QUESTIONS.map((q) => (
            <li key={q} className="leading-snug">
              {q}
            </li>
          ))}
        </ol>
      </section>

      {/* Matriz interactiva editable de 2 paradigmas */}
      <section className="executive-card p-6 space-y-5">
        <div className="space-y-1 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-lg font-bold text-[#152B47]">
            Matriz de identificación de paradigmas y supuestos (2 registros)
          </h2>
          <p className="text-xs text-[#64748B]">
            Registra dos supuestos, creencias o formas tradicionales de trabajar que podrían
            contribuir al problema. Clasifica explícitamente cada fila como{' '}
            <strong className="text-[#16835F]">Hecho comprobado</strong> o{' '}
            <strong className="text-[#D97706]">Supuesto pendiente de validar</strong>.
          </p>
        </div>

        <div className="space-y-5">
          {lab02.stage02.paradigms.map((row, idx) => {
            const pIdx = idx as 0 | 1;
            const prefix = `lab02-p${idx + 1}`;
            const isFact = row.evidenceClassification === 'hecho_comprobado';

            return (
              <article
                key={row.id}
                className={`rounded-xl border p-4 sm:p-5 space-y-4 ${
                  isFact
                    ? 'border-[#16835F]/35 bg-[#16835F]/[0.025]'
                    : 'border-[#D97706]/40 bg-[#D97706]/[0.025]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-[#152B47] px-2.5 py-0.5 font-display text-xs font-bold text-white">
                      Paradigma {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                        isFact
                          ? 'border-[#16835F]/35 bg-[#16835F]/10 text-[#16835F]'
                          : 'border-[#D97706]/40 bg-[#D97706]/10 text-[#D97706]'
                      }`}
                    >
                      {isFact ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isFact ? 'Hecho comprobado' : 'Supuesto pendiente de validar'}
                    </span>
                  </div>

                  {/* Selector explícito Hecho comprobado vs Supuesto pendiente */}
                  <div
                    role="group"
                    aria-label={`Clasificación epistemológica del Paradigma ${idx + 1}`}
                    className="inline-flex rounded-lg border border-[#CBD5E1] bg-white p-0.5 text-xs"
                  >
                    {(
                      [
                        ['hecho_comprobado', 'Hecho comprobado'],
                        ['supuesto_pendiente', 'Supuesto pendiente'],
                      ] as Array<[EvidenceClassification, string]>
                    ).map(([val, label]) => {
                      const active = row.evidenceClassification === val;
                      return (
                        <button
                          key={val}
                          type="button"
                          data-testid={`${prefix}-class-${val}`}
                          aria-pressed={active}
                          onClick={() => updateParadigm(pIdx, { evidenceClassification: val })}
                          className={`rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                            active
                              ? val === 'hecho_comprobado'
                                ? 'bg-[#16835F] text-white'
                                : 'bg-[#D97706] text-white'
                              : 'text-[#64748B] hover:text-[#152B47]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 5 columnas solicitadas */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label
                      htmlFor={`${prefix}-current`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Paradigma actual <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-current`}
                      rows={4}
                      value={row.currentParadigm}
                      onChange={(e) => updateParadigm(pIdx, { currentParadigm: e.target.value })}
                      placeholder="¿Qué creencia o práctica tradicional sostiene la empresa?"
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-why`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      ¿Por qué existe? <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-why`}
                      rows={4}
                      value={row.whyItExists}
                      onChange={(e) => updateParadigm(pIdx, { whyItExists: e.target.value })}
                      placeholder="Costumbre, control heredado, incentivos, temor al cambio..."
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-consequence`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Consecuencia competitiva <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-consequence`}
                      rows={4}
                      value={row.competitiveConsequence}
                      onChange={(e) =>
                        updateParadigm(pIdx, { competitiveConsequence: e.target.value })
                      }
                      placeholder="Impacto en tiempo, errores, costos o elección del cliente."
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-evidence`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Evidencia disponible <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-evidence`}
                      rows={4}
                      value={row.availableEvidence}
                      onChange={(e) => updateParadigm(pIdx, { availableEvidence: e.target.value })}
                      placeholder="Bitácoras, datos, entrevistas o indicar si solo es percepción."
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-verify`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      ¿Cómo comprobarlo? <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-verify`}
                      rows={4}
                      value={row.howToVerify}
                      onChange={(e) => updateParadigm(pIdx, { howToVerify: e.target.value })}
                      placeholder="Muestreo, observación directa, auditoría o encuesta."
                      className="input-field text-xs"
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <CollapsibleExample title="Ver ejemplo de diferencia entre hecho comprobado y supuesto">
          <p className="space-y-1.5">
            <strong>Hecho comprobado:</strong> “Todos los pedidos se vuelven a capturar en almacén
            desde un archivo PDF enviado por correo.” (Respaldado por bitácoras de captura y
            observación del flujo).
            <br />
            <strong>Supuesto pendiente de validar:</strong> “Los clientes no están dispuestos a
            capturar sus pedidos en un portal digital.” (Solo se basa en comentarios informales de
            vendedores; requiere encuesta o prueba piloto con clientes).
          </p>
        </CollapsibleExample>

        <RuleFeedbackBox items={feedback} />
      </section>
    </div>
  );
};
