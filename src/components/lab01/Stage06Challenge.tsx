import React from 'react';
import { Target } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { getStage06Feedback } from '../../domain/feedback';
import type { ImprovementDirection, PreliminaryIndicator } from '../../types/dossier';
import { countWords } from '../../utils/formatters';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage06Challenge: React.FC = () => {
  const { dossier, updateLab01 } = useDossier();
  const stage06 = dossier.labs.lab01.stage06;
  const gaps = dossier.labs.lab01.calculated.indicatorGaps;
  const selectedProblem = dossier.labs.lab01.stage04.problems.find(
    (p) => p.id === dossier.labs.lab01.stage05.selectedProblemId
  );
  const statementWords = countWords(stage06.executiveStatement);
  const exceedsStatement = statementWords > 150;
  const feedback = getStage06Feedback(dossier.labs.lab01);

  const updateIndicator = (index: 0 | 1 | 2, patch: Partial<PreliminaryIndicator>) => {
    updateLab01((prev) => {
      const nextIndicators = [...prev.stage06.indicators] as [
        PreliminaryIndicator,
        PreliminaryIndicator,
        PreliminaryIndicator,
      ];
      nextIndicators[index] = { ...nextIndicators[index], ...patch };
      return {
        ...prev,
        stage06: {
          ...prev.stage06,
          indicators: nextIndicators,
        },
      };
    });
  };

  const insertDraftExecutiveStatement = () => {
    const org = dossier.organizationProfile.organizationName.trim() || '[Organización]';
    const probName = selectedProblem?.name.trim() || '[Problema prioritario]';
    const consequence =
      selectedProblem?.consequence.trim().replace(/\.$/, '') || '[consecuencia principal]';
    const cause =
      selectedProblem?.possibleCause.trim().replace(/\.$/, '') || '[hipótesis preliminar]';
    const ind1 = stage06.indicators[0];
    const magnitudeText = ind1.isCurrentValuePending
      ? `cuya línea base (${ind1.name.trim() || 'indicador principal'}) está pendiente de determinar`
      : ind1.currentValue !== null
        ? `con un valor actual de ${ind1.currentValue} ${ind1.unit.trim()} frente a una meta de ${ind1.targetValue ?? 'mejora'} ${ind1.unit.trim()}`
        : 'cuya magnitud preliminar requiere medición';

    const draft = `${org} enfrenta como reto prioritario ${probName.toLowerCase()}, ${magnitudeText}. Esta situación ocasiona ${consequence.toLowerCase()}. Como hipótesis preliminar, el problema se asocia con ${cause.toLowerCase()}. El propósito del diagnóstico será confirmar las causas raíz con evidencia y evaluar alternativas de intervención.`;

    updateLab01((prev) => ({
      ...prev,
      stage06: {
        ...prev.stage06,
        executiveStatement: draft,
      },
    }));
  };

  return (
    <div className="space-y-6">
      <datalist id="indicator-units-suggestions">
        <option value="días hábiles" />
        <option value="horas" />
        <option value="%" />
        <option value="pesos MXN" />
        <option value="solicitudes" />
        <option value="estudiantes" />
      </datalist>
      <datalist id="indicator-frequency-suggestions">
        <option value="Semanal" />
        <option value="Quincenal" />
        <option value="Mensual" />
        <option value="Cuatrimestral" />
        <option value="Semestral" />
      </datalist>
      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
          Pregunta detonadora: ¿Cómo demostrarías que existe el problema y que posteriormente ha mejorado?
        </p>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          Define tres indicadores preliminares para medir objetivamente el reto seleccionado. Si no
          conoces el valor actual exacto, selecciona <em>Valor actual pendiente de determinar</em> e
          indica cómo lo obtendrás; jamás inventes cifras.
        </p>

        <div className="rounded-lg bg-[#DCEAF5]/40 border border-[#28649B]/25 p-3.5 flex items-start gap-2.5 text-sm">
          <Target className="h-4 w-4 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <span className="text-xs font-bold uppercase text-[#64748B] block">
              Problema prioritario recuperado de la Etapa 05
            </span>
            <span className="font-bold text-[#152B47]">
              {selectedProblem?.name.trim() || 'Pendiente de seleccionar en Etapa 05'}
            </span>
          </div>
        </div>
      </section>

      <CollapsibleExample title="Ejemplo completo de indicador con datos ficticios">
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <div>
            <dt className="font-bold text-[#152B47]">Indicador:</dt>
            <dd>Tiempo promedio de inscripción</dd>
          </div>
          <div>
            <dt className="font-bold text-[#152B47]">Fórmula:</dt>
            <dd>Suma de días de procesamiento / inscripciones completadas</dd>
          </div>
          <div>
            <dt className="font-bold text-[#152B47]">Unidad:</dt>
            <dd>Días hábiles</dd>
          </div>
          <div>
            <dt className="font-bold text-[#152B47]">Valor actual → Meta:</dt>
            <dd>4.5 días → 2 días (Sentido: Disminuir)</dd>
          </div>
          <div>
            <dt className="font-bold text-[#152B47]">Fuente y frecuencia:</dt>
            <dd>Sistema de inscripciones · Semanal</dd>
          </div>
          <div>
            <dt className="font-bold text-[#16835F]">Reducción requerida:</dt>
            <dd className="font-bold text-[#16835F]">55.56%</dd>
          </div>
        </dl>
      </CollapsibleExample>

      {/* Tres indicadores preliminares */}
      <div className="space-y-6">
        {stage06.indicators.map((ind, idx) => {
          const index = idx as 0 | 1 | 2;
          const num = idx + 1;
          const gap = gaps[index];

          return (
            <section key={ind.id} className="executive-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <h2 className="text-lg font-bold text-[#152B47]">Indicador preliminar 0{num}</h2>
                <span
                  data-testid={`ind-${num}-gap`}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    gap.status === 'calculated' || gap.status === 'within_range'
                      ? 'bg-[#16835F]/10 text-[#16835F]'
                      : gap.status === 'pending' || gap.status === 'zero_baseline'
                        ? 'bg-[#D97706]/10 text-[#D97706]'
                        : 'bg-[#F1F5F9] text-[#64748B]'
                  }`}
                >
                  {gap.label}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor={`ind-${num}-name`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Nombre del indicador <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-name`}
                    type="text"
                    className="input-field"
                    value={ind.name}
                    onChange={(e) => updateIndicator(index, { name: e.target.value })}
                    placeholder="Ej. Tiempo promedio de inscripción"
                  />
                </div>

                <div>
                  <label htmlFor={`ind-${num}-unit`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Unidad de medida <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-unit`}
                    type="text"
                    list="indicator-units-suggestions"
                    className="input-field"
                    value={ind.unit}
                    onChange={(e) => updateIndicator(index, { unit: e.target.value })}
                    placeholder="Ej. días hábiles, %, pesos MXN..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor={`ind-${num}-definition`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Definición operativa <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-definition`}
                    type="text"
                    className="input-field"
                    value={ind.definition}
                    onChange={(e) => updateIndicator(index, { definition: e.target.value })}
                    placeholder="¿Qué mide exactamente este indicador?"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor={`ind-${num}-formula`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Fórmula de cálculo <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-formula`}
                    type="text"
                    className="input-field"
                    value={ind.formula}
                    onChange={(e) => updateIndicator(index, { formula: e.target.value })}
                    placeholder="Ej. Suma de días de procesamiento / inscripciones completadas"
                  />
                </div>

                <div>
                  <label htmlFor={`ind-${num}-direction`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Sentido de mejora <span className="text-[#C24141]">*</span>
                  </label>
                  <select
                    id={`ind-${num}-direction`}
                    className="input-field"
                    value={ind.direction}
                    onChange={(e) =>
                      updateIndicator(index, {
                        direction: e.target.value as ImprovementDirection,
                      })
                    }
                  >
                    <option value="disminuir">Disminuir</option>
                    <option value="aumentar">Aumentar</option>
                    <option value="mantener_intervalo">Mantener dentro de un intervalo</option>
                  </select>
                </div>

                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-sm font-medium text-[#152B47] cursor-pointer">
                    <input
                      id={`ind-${num}-pending`}
                      type="checkbox"
                      checked={ind.isCurrentValuePending}
                      onChange={(e) =>
                        updateIndicator(index, {
                          isCurrentValuePending: e.target.checked,
                          currentValue: e.target.checked ? null : ind.currentValue,
                        })
                      }
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#152B47]"
                    />
                    Valor actual pendiente de determinar
                  </label>
                </div>

                {ind.isCurrentValuePending ? (
                  <div className="md:col-span-2">
                    <label
                      htmlFor={`ind-${num}-howToObtain`}
                      className="block text-sm font-semibold text-[#D97706] mb-1"
                    >
                      ¿Cómo se obtendrá el valor actual? <span className="text-[#C24141]">*</span>
                    </label>
                    <textarea
                      id={`ind-${num}-howToObtain`}
                      rows={2}
                      className="input-field border-[#D97706]/40"
                      value={ind.howToObtain}
                      onChange={(e) => updateIndicator(index, { howToObtain: e.target.value })}
                      placeholder="Describe el método, periodo de muestreo o sistema de donde se extraerá la línea base."
                    />
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor={`ind-${num}-currentValue`}
                      className="block text-sm font-semibold text-[#152B47] mb-1"
                    >
                      Valor actual (línea base) <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id={`ind-${num}-currentValue`}
                      type="number"
                      step="any"
                      className="input-field"
                      value={ind.currentValue ?? ''}
                      onChange={(e) =>
                        updateIndicator(index, {
                          currentValue: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      placeholder="Ej. 4.5"
                    />
                  </div>
                )}

                {ind.direction === 'mantener_intervalo' ? (
                  <div id={`ind-${num}-targetRange`} className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor={`ind-${num}-targetMin`} className="block text-sm font-semibold text-[#152B47] mb-1">
                        Meta mínima <span className="text-[#C24141]">*</span>
                      </label>
                      <input
                        id={`ind-${num}-targetMin`}
                        type="number"
                        step="any"
                        className="input-field"
                        value={ind.targetMin ?? ''}
                        onChange={(e) =>
                          updateIndicator(index, {
                            targetMin: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor={`ind-${num}-targetMax`} className="block text-sm font-semibold text-[#152B47] mb-1">
                        Meta máxima <span className="text-[#C24141]">*</span>
                      </label>
                      <input
                        id={`ind-${num}-targetMax`}
                        type="number"
                        step="any"
                        className="input-field"
                        value={ind.targetMax ?? ''}
                        onChange={(e) =>
                          updateIndicator(index, {
                            targetMax: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor={`ind-${num}-targetValue`}
                      className="block text-sm font-semibold text-[#152B47] mb-1"
                    >
                      Meta preliminar <span className="text-[#C24141]">*</span>
                    </label>
                    <input
                      id={`ind-${num}-targetValue`}
                      type="number"
                      step="any"
                      className="input-field"
                      value={ind.targetValue ?? ''}
                      onChange={(e) =>
                        updateIndicator(index, {
                          targetValue: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                      placeholder="Ej. 2"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor={`ind-${num}-source`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Fuente de información <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-source`}
                    type="text"
                    className="input-field"
                    value={ind.source}
                    onChange={(e) => updateIndicator(index, { source: e.target.value })}
                    placeholder="Ej. Sistema de inscripciones"
                  />
                </div>

                <div>
                  <label htmlFor={`ind-${num}-frequency`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Frecuencia de medición <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-frequency`}
                    type="text"
                    list="indicator-frequency-suggestions"
                    className="input-field"
                    value={ind.frequency}
                    onChange={(e) => updateIndicator(index, { frequency: e.target.value })}
                    placeholder="Ej. Semanal, Quincenal, Mensual"
                  />
                </div>

                <div className="md:col-span-2">
                  <label htmlFor={`ind-${num}-responsible`} className="block text-sm font-semibold text-[#152B47] mb-1">
                    Responsable de obtener los datos <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`ind-${num}-responsible`}
                    type="text"
                    className="input-field"
                    value={ind.responsible}
                    onChange={(e) => updateIndicator(index, { responsible: e.target.value })}
                    placeholder="Ej. Coordinación de Control Escolar"
                  />
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {/* Planteamiento ejecutivo */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">
              Planteamiento ejecutivo del reto (máximo 150 palabras)
            </h2>
            <p className="text-xs text-[#64748B]">
              Integra en un solo texto: organización, problema, magnitud conocida o pendiente de medir,
              consecuencias, hipótesis preliminares y propósito del diagnóstico.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {!stage06.executiveStatement.trim() && (
              <button
                type="button"
                onClick={insertDraftExecutiveStatement}
                className="btn-secondary py-1.5 px-3 text-xs"
              >
                Insertar borrador guía con mis datos
              </button>
            )}
            <span
              data-testid="executive-statement-counter"
              className={`text-xs font-bold ${exceedsStatement ? 'text-[#C24141]' : 'text-[#28649B]'}`}
            >
              {statementWords} / 150 palabras
            </span>
          </div>
        </div>

        <textarea
          id="executiveStatement"
          rows={5}
          className={`input-field ${exceedsStatement ? 'border-[#C24141]' : ''}`}
          value={stage06.executiveStatement}
          onChange={(e) =>
            updateLab01((prev) => ({
              ...prev,
              stage06: { ...prev.stage06, executiveStatement: e.target.value },
            }))
          }
          placeholder="Redacta el planteamiento ejecutivo del reto de consultoría..."
        />
        {exceedsStatement && (
          <p className="text-xs font-semibold text-[#C24141]">
            El planteamiento ejecutivo excede 150 palabras por {statementWords - 150} palabra(s).
          </p>
        )}
      </section>

      {/* Reflexión final */}
      <section className="executive-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#152B47]">Reflexión final de cierre</h2>

        <div>
          <label htmlFor="reflectionLearning" className="block text-sm font-semibold text-[#152B47] mb-1.5">
            ¿Qué aprendiste sobre la competitividad de tu organización? <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="reflectionLearning"
            rows={3}
            className="input-field"
            value={stage06.reflectionLearning}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage06: { ...prev.stage06, reflectionLearning: e.target.value },
              }))
            }
            placeholder="Sintetiza el aprendizaje clave obtenido en este primer diagnóstico."
          />
        </div>

        <div>
          <label htmlFor="reflectionPendingInfo" className="block text-sm font-semibold text-[#152B47] mb-1.5">
            ¿Qué información necesitas obtener antes de proponer una intervención? <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="reflectionPendingInfo"
            rows={3}
            className="input-field"
            value={stage06.reflectionPendingInfo}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage06: { ...prev.stage06, reflectionPendingInfo: e.target.value },
              }))
            }
            placeholder="Enumera los datos, registros o entrevistas indispensables para validar hipótesis."
          />
        </div>
      </section>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
