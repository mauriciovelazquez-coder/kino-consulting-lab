import React from 'react';
import { CheckCircle2, FileSearch, FlaskConical } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { getStage04Feedback } from '../../domain/feedback';
import type { OrganizationalProblem, ProblemEvidenceStatus, TrendId } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

export const Stage04Problems: React.FC = () => {
  const { dossier, updateLab01 } = useDossier();
  const problems = dossier.labs.lab01.stage04.problems;
  const trends = dossier.labs.lab01.stage03.trends;
  const feedback = getStage04Feedback(dossier.labs.lab01);

  const updateProblem = (index: 0 | 1 | 2, patch: Partial<OrganizationalProblem>) => {
    updateLab01((prev) => {
      const nextProblems = [...prev.stage04.problems] as [
        OrganizationalProblem,
        OrganizationalProblem,
        OrganizationalProblem,
      ];
      nextProblems[index] = { ...nextProblems[index], ...patch };
      return {
        ...prev,
        stage04: {
          ...prev.stage04,
          problems: nextProblems,
        },
      };
    });
  };

  const completedProblems = problems.filter(
    (p) =>
      p.name.trim() &&
      p.area.trim() &&
      p.description.trim() &&
      p.symptom.trim() &&
      p.possibleCause.trim() &&
      p.consequence.trim() &&
      p.evidence.trim()
  ).length;

  return (
    <div className="space-y-6">
      <datalist id="organizational-areas-suggestions">
        <option value="Admisiones y Promoción" />
        <option value="Control Escolar y Servicios Escolares" />
        <option value="Dirección Académica" />
        <option value="Vinculación Empresarial" />
        <option value="Operaciones y Logística" />
        <option value="Comercial y Ventas" />
        <option value="Atención a Clientes" />
        <option value="Capital Humano" />
        <option value="Finanzas y Administración" />
        <option value="Tecnologías de Información" />
      </datalist>

      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
            Pregunta detonadora: ¿Qué está impidiendo que tu organización genere mayor valor?
          </p>
          <span className="rounded-full bg-[#DCEAF5] px-3 py-0.5 text-xs font-bold text-[#152B47]">
            {completedProblems} de 3 problemas completos
          </span>
        </div>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          Un problema organizacional debe describir una <strong>situación observable que afecta los resultados de la organización</strong>.
          Evita limitar el análisis únicamente al departamento donde laboras; considera una perspectiva
          organizacional completa.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1 text-xs">
          <div className="rounded-lg border border-[#C24141]/30 bg-[#C24141]/5 p-3">
            <p className="font-bold text-[#C24141]">Ejemplo incorrecto (ausencia de solución):</p>
            <p className="text-[#172B4D] mt-0.5">“No tenemos un sistema de inteligencia artificial.”</p>
          </div>
          <div className="rounded-lg border border-[#16835F]/30 bg-[#16835F]/5 p-3">
            <p className="font-bold text-[#16835F]">Ejemplo adecuado (situación observable):</p>
            <p className="text-[#172B4D] mt-0.5">
              “El tiempo promedio de respuesta a solicitudes de clientes supera el plazo comprometido.”
            </p>
          </div>
        </div>
      </section>

      <CollapsibleExample title="Ejemplo resuelto de problema organizacional (datos ficticios)">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <dt className="font-bold text-[#152B47]">Problema:</dt>
            <dd>Demora en el proceso de inscripción.</dd>
          </div>
          <div>
            <dt className="font-bold text-[#28649B]">Síntoma (hecho observado):</dt>
            <dd>Quejas frecuentes de estudiantes.</dd>
          </div>
          <div>
            <dt className="font-bold text-[#D97706]">Posible causa (hipótesis pendiente):</dt>
            <dd>Duplicidad en la captura de información.</dd>
          </div>
          <div>
            <dt className="font-bold text-[#152B47]">Consecuencia:</dt>
            <dd>Abandono del proceso de inscripción.</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-bold text-[#16835F]">Evidencia:</dt>
            <dd>Registros administrativos, correos y solicitudes.</dd>
          </div>
        </dl>
      </CollapsibleExample>

      {/* Leyenda visual Hechos vs Hipótesis */}
      <div className="flex flex-wrap gap-4 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#28649B]">
          <FileSearch className="h-4 w-4" aria-hidden="true" />
          Azul / Verde: Hechos observados y evidencia verificable
        </span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
          <FlaskConical className="h-4 w-4" aria-hidden="true" />
          Ámbar: Hipótesis preliminar pendiente de comprobar en diagnóstico
        </span>
      </div>

      {/* Tres tarjetas de problemas */}
      <div className="space-y-6">
        {problems.map((problem, idx) => {
          const index = idx as 0 | 1 | 2;
          const num = idx + 1;

          return (
            <section key={problem.id} className="executive-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <h2 className="text-lg font-bold text-[#152B47]">
                  Problema organizacional 0{num}
                </h2>
                <span className="rounded-full bg-[#F1F5F9] px-3 py-0.5 text-xs font-semibold text-[#64748B]">
                  {problem.area.trim() || 'Área por definir'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor={`problem-${num}-name`}
                    className="block text-sm font-semibold text-[#152B47] mb-1"
                  >
                    Nombre del problema <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`problem-${num}-name`}
                    type="text"
                    className="input-field"
                    value={problem.name}
                    onChange={(e) => updateProblem(index, { name: e.target.value })}
                    placeholder="Ej. Demora en el proceso de inscripción"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`problem-${num}-area`}
                    className="block text-sm font-semibold text-[#152B47] mb-1"
                  >
                    Área organizacional involucrada <span className="text-[#C24141]">*</span>
                  </label>
                  <input
                    id={`problem-${num}-area`}
                    type="text"
                    list="organizational-areas-suggestions"
                    className="input-field"
                    value={problem.area}
                    onChange={(e) => updateProblem(index, { area: e.target.value })}
                    placeholder="Ej. Admisiones, Operaciones, Comercial..."
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor={`problem-${num}-description`}
                    className="block text-sm font-semibold text-[#152B47] mb-1"
                  >
                    Descripción del problema <span className="text-[#C24141]">*</span>
                  </label>
                  <textarea
                    id={`problem-${num}-description`}
                    rows={2}
                    className="input-field"
                    value={problem.description}
                    onChange={(e) => updateProblem(index, { description: e.target.value })}
                    placeholder="Describe qué está ocurriendo y cómo afecta el desempeño de la organización."
                  />
                </div>

                {/* Hecho observado */}
                <div className="rounded-lg border-l-4 border-l-[#28649B] border border-[#28649B]/25 bg-[#DCEAF5]/20 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`problem-${num}-symptom`}
                      className="text-sm font-bold text-[#152B47]"
                    >
                      Síntoma observable <span className="text-[#C24141]">*</span>
                    </label>
                    <span className="rounded bg-[#28649B] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      Hecho observado
                    </span>
                  </div>
                  <textarea
                    id={`problem-${num}-symptom`}
                    rows={2}
                    className="input-field bg-white"
                    value={problem.symptom}
                    onChange={(e) => updateProblem(index, { symptom: e.target.value })}
                    placeholder="Señales visibles, quejas, retrasos o incidencias concretas."
                  />
                </div>

                {/* Hipótesis pendiente de comprobar */}
                <div className="rounded-lg border-l-4 border-l-[#D97706] border border-[#D97706]/30 bg-[#D97706]/5 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor={`problem-${num}-cause`}
                      className="text-sm font-bold text-[#152B47]"
                    >
                      Posible causa <span className="text-[#C24141]">*</span>
                    </label>
                    <span className="rounded bg-[#D97706] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      Hipótesis por comprobar
                    </span>
                  </div>
                  <textarea
                    id={`problem-${num}-cause`}
                    rows={2}
                    className="input-field bg-white"
                    value={problem.possibleCause}
                    onChange={(e) => updateProblem(index, { possibleCause: e.target.value })}
                    placeholder="Posible origen que deberá validarse durante el diagnóstico."
                  />
                </div>

                <div>
                  <label
                    htmlFor={`problem-${num}-consequence`}
                    className="block text-sm font-semibold text-[#152B47] mb-1"
                  >
                    Consecuencia para la organización <span className="text-[#C24141]">*</span>
                  </label>
                  <textarea
                    id={`problem-${num}-consequence`}
                    rows={2}
                    className="input-field"
                    value={problem.consequence}
                    onChange={(e) => updateProblem(index, { consequence: e.target.value })}
                    placeholder="Impacto en ingresos, costos, calidad o retención de clientes."
                  />
                </div>

                {/* Evidencia disponible o pendiente */}
                <div className="rounded-lg border-l-4 border-l-[#16835F] border border-[#16835F]/25 bg-[#16835F]/5 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`problem-${num}-evidence`}
                      className="text-sm font-bold text-[#152B47] flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#16835F]" aria-hidden="true" />
                      Evidencia <span className="text-[#C24141]">*</span>
                    </label>
                    <select
                      aria-label={`Estado de evidencia del problema ${num}`}
                      className="rounded border border-[#CBD5E1] bg-white px-2 py-1 text-xs font-semibold text-[#152B47]"
                      value={problem.evidenceStatus}
                      onChange={(e) =>
                        updateProblem(index, {
                          evidenceStatus: e.target.value as ProblemEvidenceStatus,
                        })
                      }
                    >
                      <option value="disponible">Evidencia disponible</option>
                      <option value="pendiente">Evidencia pendiente de obtener</option>
                    </select>
                  </div>
                  <textarea
                    id={`problem-${num}-evidence`}
                    rows={2}
                    className="input-field bg-white"
                    value={problem.evidence}
                    onChange={(e) => updateProblem(index, { evidence: e.target.value })}
                    placeholder="Registros, reportes o fuentes que documentan este problema."
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor={`problem-${num}-trend`}
                    className="block text-sm font-semibold text-[#152B47] mb-1"
                  >
                    Tendencia del entorno relacionada (cuando corresponda)
                  </label>
                  <select
                    id={`problem-${num}-trend`}
                    className="input-field"
                    value={problem.relatedTrendId}
                    onChange={(e) =>
                      updateProblem(index, {
                        relatedTrendId: e.target.value as TrendId | 'ninguna',
                      })
                    }
                  >
                    <option value="ninguna">Sin relación directa con una tendencia específica</option>
                    {trends.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>
          );
        })}
      </div>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
