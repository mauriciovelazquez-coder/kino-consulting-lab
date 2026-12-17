import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Scale } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { PRIORITIZATION_CRITERIA } from '../../domain/calculations';
import { getStage05Feedback } from '../../domain/feedback';
import type { PrioritizationScores, RatingValue } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

const SCALE_OPTIONS: Array<{ value: RatingValue; label: string }> = [
  { value: 1, label: '1. Muy bajo' },
  { value: 2, label: '2. Bajo' },
  { value: 3, label: '3. Medio' },
  { value: 4, label: '4. Alto' },
  { value: 5, label: '5. Muy alto' },
];

export const Stage05Prioritization: React.FC = () => {
  const { dossier, updateLab01 } = useDossier();
  const stage05 = dossier.labs.lab01.stage05;
  const problems = dossier.labs.lab01.stage04.problems;
  const calculated = dossier.labs.lab01.calculated.prioritization;
  const feedback = getStage05Feedback(dossier.labs.lab01);

  const updateScore = (
    problemId: 'problem-1' | 'problem-2' | 'problem-3',
    criterion: keyof PrioritizationScores,
    val: RatingValue | null
  ) => {
    updateLab01((prev) => ({
      ...prev,
      stage05: {
        ...prev.stage05,
        scoresByProblem: {
          ...prev.stage05.scoresByProblem,
          [problemId]: {
            ...prev.stage05.scoresByProblem[problemId],
            [criterion]: val,
          },
        },
      },
    }));
  };

  const chartData = calculated.rows.map((row) => ({
    name: row.problemName.length > 26 ? `${row.problemName.slice(0, 24)}…` : row.problemName,
    fullName: row.problemName,
    score: row.weightedScore ?? 0,
    isRecommended: row.isRecommended,
  }));

  const sortedForRanking = [...calculated.rows].sort((a, b) => {
    if (a.rank === null && b.rank === null) return 0;
    if (a.rank === null) return 1;
    if (b.rank === null) return -1;
    return a.rank - b.rank;
  });

  return (
    <div className="space-y-6">
      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
          Pregunta detonadora: ¿Qué problema merece una intervención de consultoría?
        </p>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          Evalúa los tres problemas identificados con base en cinco criterios ponderados (total 100%).
          En <strong>Viabilidad de intervención</strong>, una puntuación alta (4 o 5) indica{' '}
          <strong>mayor facilidad de intervención</strong>.
        </p>
      </section>

      <CollapsibleExample title="Ejemplo de cálculo ponderado">
        <p className="text-sm">
          Si un problema recibe calificaciones <strong>5, 4, 5, 4, 5</strong> (Competitividad, Económico,
          Urgencia, Viabilidad, Información), su resultado es{' '}
          <code>5×0.30 + 4×0.25 + 5×0.15 + 4×0.15 + 5×0.15 = 4.60</code>.
        </p>
      </CollapsibleExample>

      {/* Matriz editable */}
      <section id="prioritization-matrix" className="executive-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#152B47]">
          Matriz de priorización ponderada (escala 1 a 5)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#64748B]">
                <th className="py-3 px-3">Criterio y ponderación</th>
                {problems.map((p, idx) => (
                  <th key={p.id} className="py-3 px-3 min-w-[170px]">
                    <span className="block text-[11px] uppercase text-[#28649B]">Problema 0{idx + 1}</span>
                    <span className="text-[#152B47] font-bold">
                      {p.name.trim() || `Problema ${idx + 1}`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {PRIORITIZATION_CRITERIA.map((criterion) => (
                <tr key={criterion.key} className="align-top">
                  <td className="py-3 px-3">
                    <p className="font-semibold text-[#152B47]">
                      {criterion.label} ({criterion.weightPercent}%)
                    </p>
                    {'helper' in criterion && criterion.helper && (
                      <p className="text-xs text-[#64748B] mt-0.5">{criterion.helper}</p>
                    )}
                  </td>
                  {problems.map((p) => {
                    const value = stage05.scoresByProblem[p.id][criterion.key];
                    return (
                      <td key={p.id} className="py-2.5 px-3">
                        <select
                          aria-label={`${criterion.label} para ${p.name || p.id}`}
                          data-testid={`prio-${p.id}-${criterion.key}`}
                          className="input-field text-xs"
                          value={value ?? ''}
                          onChange={(e) =>
                            updateScore(
                              p.id,
                              criterion.key,
                              e.target.value ? (Number(e.target.value) as RatingValue) : null
                            )
                          }
                        >
                          <option value="">Seleccionar (1–5)...</option>
                          {SCALE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#152B47] bg-[#F8FAFC]">
                <td className="py-3 px-3 font-display font-bold text-[#152B47]">
                  Resultado ponderado (sobre 5.00)
                </td>
                {calculated.rows.map((row) => (
                  <td key={row.problemId} className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <span
                        data-testid={`prio-score-${row.problemId}`}
                        className="font-display text-lg font-bold text-[#152B47]"
                      >
                        {row.weightedScore !== null ? row.weightedScore.toFixed(2) : '—'}
                      </span>
                      {row.isRecommended && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#16835F]/15 px-2 py-0.5 text-[11px] font-bold text-[#16835F]">
                          <Award className="h-3 w-3" aria-hidden="true" />
                          {row.isTiedTop ? 'Empate #1' : 'Recomendado'}
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Ranking y Gráfica comparativa */}
      <section className="executive-card p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-lg font-bold text-[#152B47]">Ranking automático</h2>
            {calculated.hasTieAtTop && (
              <div className="rounded-lg border border-[#D97706]/35 bg-[#D97706]/5 p-3 text-xs text-[#152B47] flex items-start gap-2">
                <Scale className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Existe un empate en el primer lugar. Se conserva el empate; fundamenta tu decisión en la
                  justificación inferior.
                </span>
              </div>
            )}
            <ol className="space-y-2.5">
              {sortedForRanking.map((row) => (
                <li
                  key={row.problemId}
                  className={`rounded-lg border p-3.5 flex items-center justify-between gap-3 ${
                    row.isRecommended
                      ? 'border-[#16835F]/40 bg-[#16835F]/5'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-[#28649B]">
                      {row.rank !== null ? `Puesto #${row.rank}` : 'Pendiente'}
                    </span>
                    <p className="font-semibold text-sm text-[#152B47] truncate">
                      {row.problemName}
                    </p>
                  </div>
                  <span className="font-display text-lg font-bold text-[#152B47] shrink-0">
                    {row.weightedScore !== null ? row.weightedScore.toFixed(2) : '—'}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7 space-y-2">
            <h2 className="text-lg font-bold text-[#152B47]">Gráfica comparativa de priorización</h2>
            <div className="h-[260px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 12, right: 20, bottom: 12, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} />
                  <Tooltip
                    formatter={(val) => [typeof val === 'number' ? val.toFixed(2) : val, 'Puntaje ponderado']}
                    labelFormatter={(_, payload) =>
                      String(payload?.[0]?.payload?.fullName ?? '')
                    }
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={`prio-bar-${idx}`}
                        fill={entry.isRecommended ? '#16835F' : '#28649B'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Selección y justificación */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#152B47]">Decisión y justificación de consultoría</h2>
          {calculated.recommendedIds.length === 1 && (
            <button
              type="button"
              onClick={() =>
                updateLab01((prev) => ({
                  ...prev,
                  stage05: {
                    ...prev.stage05,
                    selectedProblemId: calculated.recommendedIds[0]!,
                  },
                }))
              }
              className="btn-secondary py-1.5 px-3 text-xs"
            >
              <Award className="h-3.5 w-3.5 text-[#16835F]" aria-hidden="true" />
              Seleccionar problema recomendado
            </button>
          )}
        </div>

        <div>
          <label htmlFor="selectedProblemId" className="block text-sm font-semibold text-[#152B47] mb-1.5">
            Selecciona el problema prioritario que atenderá tu proyecto <span className="text-[#C24141]">*</span>
          </label>
          <select
            id="selectedProblemId"
            className="input-field"
            value={stage05.selectedProblemId}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage05: {
                  ...prev.stage05,
                  selectedProblemId: e.target.value as 'problem-1' | 'problem-2' | 'problem-3' | '',
                },
              }))
            }
          >
            <option value="">Selecciona el problema prioritario...</option>
            {calculated.rows.map((row) => (
              <option key={row.problemId} value={row.problemId}>
                {row.problemName}{' '}
                {row.weightedScore !== null ? `— ${row.weightedScore.toFixed(2)} pts` : ''}{' '}
                {row.isRecommended ? '(Recomendado)' : ''}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="selectionJustification" className="block text-sm font-semibold text-[#152B47] mb-1.5">
            Justificación de la elección <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="selectionJustification"
            rows={3}
            className="input-field"
            value={stage05.selectionJustification}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage05: {
                  ...prev.stage05,
                  selectionJustification: e.target.value,
                },
              }))
            }
            placeholder="Argumenta por qué este problema merece prioridad estratégica y viabilidad de intervención (especialmente si elegiste un problema empatado o distinto al mayor puntaje)."
          />
        </div>
      </section>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
