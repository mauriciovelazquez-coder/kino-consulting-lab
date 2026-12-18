import React from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  COMPETITIVE_ATTRIBUTES,
  getLab02FromDossier,
  getLab02Stage03Feedback,
  UNIT2_PERSPECTIVES,
} from '../../domain/lab02';
import { useDossier } from '../../db/DossierContext';
import type {
  CompetitiveAttribute,
  PerspectiveExplorationItem,
  PriorityAlternativeRow,
  Unit2PerspectiveId,
} from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage03NewParadigms: React.FC = () => {
  const { dossier, updateLab02 } = useDossier();
  const lab02 = getLab02FromDossier(dossier);

  const updatePerspective = (
    id: Unit2PerspectiveId,
    patch: Partial<PerspectiveExplorationItem>
  ) => {
    updateLab02((prev) => {
      const next = prev.stage03.perspectives.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ) as [
        PerspectiveExplorationItem,
        PerspectiveExplorationItem,
        PerspectiveExplorationItem,
        PerspectiveExplorationItem,
      ];
      return {
        ...prev,
        stage03: {
          ...prev.stage03,
          perspectives: next,
        },
      };
    });
  };

  const updateAlternative = (index: 0 | 1, patch: Partial<PriorityAlternativeRow>) => {
    updateLab02((prev) => {
      const nextAlts: [PriorityAlternativeRow, PriorityAlternativeRow] = [
        { ...prev.stage03.priorityAlternatives[0] },
        { ...prev.stage03.priorityAlternatives[1] },
      ];
      nextAlts[index] = { ...nextAlts[index], ...patch };
      return {
        ...prev,
        stage03: {
          ...prev.stage03,
          priorityAlternatives: nextAlts,
        },
      };
    });
  };

  const feedback = getLab02Stage03Feedback(lab02);

  return (
    <div className="space-y-6">
      {/* Aviso metodológico */}
      <section className="rounded-xl border border-[#D97706]/40 bg-[#D97706]/8 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#172B4D]">
        <AlertTriangle className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-[#152B47]">Aviso metodológico:</strong> Esta actividad es una{' '}
          <strong>exploración previa al diagnóstico formal</strong>. Todavía no se selecciona una
          intervención definitiva sin evidencia empírica, análisis costo-beneficio y cálculo de ROI.
        </p>
      </section>

      {/* Las 4 perspectivas de Unidad 2 */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#152B47]">
          Exploración desde las cuatro perspectivas de la Unidad 2 (10 min)
        </h2>

        <div className="grid grid-cols-1 gap-4">
          {UNIT2_PERSPECTIVES.map((meta) => {
            const state = lab02.stage03.perspectives.find((p) => p.id === meta.id)!;

            return (
              <article key={meta.id} className="executive-card p-5 space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded bg-[#152B47] font-display text-xs font-bold text-white">
                        {meta.number}
                      </span>
                      <h3 className="text-base font-bold text-[#152B47]">{meta.title}</h3>
                    </div>
                    <p className="text-xs text-[#172B4D] leading-relaxed">
                      {meta.officialDefinition}
                    </p>
                    <p className="text-xs font-semibold text-[#28649B]">
                      Pregunta de reflexión: {meta.reflectionQuestion}
                    </p>
                  </div>

                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#152B47] shrink-0 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid={`lab02-persp-${meta.id}-na`}
                      checked={state.notApplicable}
                      onChange={(e) =>
                        updatePerspective(meta.id, { notApplicable: e.target.checked })
                      }
                      className="rounded border-[#CBD5E1]"
                    />
                    No resulta aplicable
                  </label>
                </div>

                {/* Bloque especial para GEO y SUI */}
                {meta.subDefinitions && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {meta.subDefinitions.map((sub) => (
                      <div
                        key={sub.label}
                        className="rounded-lg border border-[#28649B]/25 bg-[#DCEAF5]/30 p-3 space-y-1"
                      >
                        <p className="font-bold text-[#152B47]">{sub.label}</p>
                        <p className="text-[#172B4D] leading-relaxed">{sub.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                {meta.connectionNote && (
                  <div className="rounded-lg border-l-4 border-l-[#259D9B] bg-[#259D9B]/10 px-3.5 py-2 text-xs font-semibold text-[#152B47]">
                    Conexión clave: {meta.connectionNote}
                  </div>
                )}

                {state.notApplicable ? (
                  <div>
                    <label
                      htmlFor={`lab02-persp-${meta.id}-justification`}
                      className="block text-xs font-bold text-[#152B47] mb-1"
                    >
                      Justificación de por qué no resulta aplicable{' '}
                      <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`lab02-persp-${meta.id}-justification`}
                      rows={2}
                      value={state.notApplicableJustification}
                      onChange={(e) =>
                        updatePerspective(meta.id, { notApplicableJustification: e.target.value })
                      }
                      placeholder="Explica brevemente por qué este enfoque no es pertinente para el reto competitivo analizado."
                      className="input-field text-xs"
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor={`lab02-persp-${meta.id}-opportunity`}
                      className="block text-xs font-bold text-[#152B47] mb-1"
                    >
                      Oportunidad identificada desde {meta.title}{' '}
                      <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`lab02-persp-${meta.id}-opportunity`}
                      rows={2}
                      value={state.opportunity}
                      onChange={(e) =>
                        updatePerspective(meta.id, { opportunity: e.target.value })
                      }
                      placeholder="Describe qué alternativa o mejora permitiría cuestionar el paradigma actual."
                      className="input-field text-xs"
                    />
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Tabla comparativa editable de las 2 alternativas más pertinentes */}
      <section className="executive-card p-6 space-y-4">
        <div className="space-y-1 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-lg font-bold text-[#152B47]">
            Selección comparativa de las dos alternativas más pertinentes
          </h2>
          <p className="text-xs text-[#64748B]">
            Prioriza dos oportunidades exploradas arriba para evaluarlas preliminarmente frente al
            reto competitivo.
          </p>
        </div>

        <div className="space-y-4">
          {lab02.stage03.priorityAlternatives.map((alt, idx) => {
            const aIdx = idx as 0 | 1;
            const prefix = `lab02-alt${idx + 1}`;
            return (
              <div
                key={alt.id}
                className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <span className="inline-flex w-fit rounded bg-[#28649B] px-2.5 py-0.5 font-display text-xs font-bold text-white">
                    Alternativa prioritaria {idx + 1}
                  </span>
                  <div className="flex items-center gap-2 text-xs">
                    <label
                      htmlFor={`${prefix}-perspective`}
                      className="font-semibold text-[#64748B]"
                    >
                      Perspectiva origen:
                    </label>
                    <select
                      id={`${prefix}-perspective`}
                      value={alt.sourcePerspectiveId}
                      onChange={(e) =>
                        updateAlternative(aIdx, {
                          sourcePerspectiveId: e.target.value as Unit2PerspectiveId | '',
                        })
                      }
                      className="input-field py-1 text-xs w-auto"
                    >
                      <option value="">Opcional...</option>
                      {UNIT2_PERSPECTIVES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor={`${prefix}-name`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Alternativa <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-name`}
                      rows={3}
                      value={alt.alternative}
                      onChange={(e) => updateAlternative(aIdx, { alternative: e.target.value })}
                      placeholder="Nombre o descripción breve"
                      className="input-field text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-paradigm`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Paradigma que transforma <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-paradigm`}
                      rows={3}
                      value={alt.paradigmTransformed}
                      onChange={(e) =>
                        updateAlternative(aIdx, { paradigmTransformed: e.target.value })
                      }
                      placeholder="¿Qué creencia o práctica sustituye?"
                      className="input-field text-xs bg-white"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-attribute`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Atributo competitivo <span className="text-[#C24141]">*</span>
                    </label>
                    <select
                      id={`${prefix}-attribute`}
                      value={alt.competitiveAttribute}
                      onChange={(e) =>
                        updateAlternative(aIdx, {
                          competitiveAttribute: e.target.value as CompetitiveAttribute | '',
                        })
                      }
                      className="input-field text-xs bg-white"
                    >
                      <option value="">Selecciona atributo...</option>
                      {COMPETITIVE_ATTRIBUTES.map((attr) => (
                        <option key={attr} value={attr}>
                          {attr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor={`${prefix}-benefit`}
                      className="block text-[11px] font-bold uppercase text-[#152B47] mb-1"
                    >
                      Beneficio potencial <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`${prefix}-benefit`}
                      rows={3}
                      value={alt.potentialBenefit}
                      onChange={(e) => updateAlternative(aIdx, { potentialBenefit: e.target.value })}
                      placeholder="Resultado esperado para clientes y empresa"
                      className="input-field text-xs bg-white"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <CollapsibleExample title="Ver ejemplo de aplicación de GEO y SUI en una empresa de servicios">
          <p>
            <strong>GEO (detrás de escena):</strong> Publicar tarifas orientativas, tiempos de
            entrega, certificaciones y preguntas frecuentes en formato estructurado y verificable
            para que asistentes generativos (ChatGPT, Gemini, Perplexity) citen correctamente a la
            empresa.
            <br />
            <strong>SUI (experiencia del cliente):</strong> Reemplazar un menú rígido de códigos
            internos por una interfaz híbrida donde el cliente pregunta por necesidad y recibe
            comparativas visuales claras con menos carga cognitiva.
          </p>
        </CollapsibleExample>

        <RuleFeedbackBox items={feedback} />
      </section>
    </div>
  );
};
