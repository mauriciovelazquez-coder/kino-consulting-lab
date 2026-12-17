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
import { useDossier } from '../../db/DossierContext';
import { getStage03Feedback } from '../../domain/feedback';
import type { RatingValue, TrendClassification, TrendId } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

const SCALE_1_5: RatingValue[] = [1, 2, 3, 4, 5];

const CLASSIFICATION_BUTTONS: Array<{
  value: Exclude<TrendClassification, null>;
  label: string;
}> = [
  { value: 'oportunidad', label: 'Oportunidad' },
  { value: 'amenaza', label: 'Amenaza' },
  { value: 'ambas', label: 'Ambas' },
];

function getExposureBadgeClass(level: string | null) {
  switch (level) {
    case 'Muy alta':
      return 'bg-[#C24141]/10 text-[#C24141] border-[#C24141]/30';
    case 'Alta':
      return 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/30';
    case 'Moderada':
      return 'bg-[#28649B]/10 text-[#28649B] border-[#28649B]/30';
    case 'Baja':
      return 'bg-[#16835F]/10 text-[#16835F] border-[#16835F]/30';
    default:
      return 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]';
  }
}

function getExposureBarColor(exposure: number) {
  if (exposure >= 16) return '#C24141';
  if (exposure >= 11) return '#D97706';
  if (exposure >= 6) return '#28649B';
  return '#16835F';
}

export const Stage03Trends: React.FC = () => {
  const { dossier, updateLab01 } = useDossier();
  const stage03 = dossier.labs.lab01.stage03;
  const calculated = dossier.labs.lab01.calculated.trends;
  const feedback = getStage03Feedback(dossier.labs.lab01);

  const updateTrend = (
    id: TrendId,
    patch: Partial<{
      impact: RatingValue | null;
      probability: RatingValue | null;
      classification: TrendClassification;
      comment: string;
    }>
  ) => {
    updateLab01((prev) => ({
      ...prev,
      stage03: {
        ...prev.stage03,
        trends: prev.stage03.trends.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      },
    }));
  };

  const threatCandidates = calculated.items.filter(
    (t) => t.classification === 'amenaza' || t.classification === 'ambas'
  );
  const opportunityCandidates = calculated.items.filter(
    (t) => t.classification === 'oportunidad' || t.classification === 'ambas'
  );

  const chartData = calculated.sortedItems.map((item) => ({
    name: item.name.length > 28 ? `${item.name.slice(0, 26)}…` : item.name,
    fullName: item.name,
    exposure: item.exposure ?? 0,
    level: item.exposureLevel ?? 'Pendiente',
  }));

  const matrixBuckets = new Map<string, string[]>();
  calculated.items.forEach((item) => {
    if (item.impact !== null && item.probability !== null) {
      const key = `${item.impact}-${item.probability}`;
      const existing = matrixBuckets.get(key) ?? [];
      existing.push(item.name);
      matrixBuckets.set(key, existing);
    }
  });

  const completedTrendsCount = calculated.items.filter(
    (t) => t.impact !== null && t.probability !== null && t.classification !== null
  ).length;

  return (
    <div className="space-y-6">
      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
          Pregunta detonadora: ¿Qué está cambiando fuera de tu organización?
        </p>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          Evalúa seis macrotendencias considerando un <strong>horizonte de análisis de los próximos 24 meses</strong>.
          La exposición resulta de multiplicar <strong>Impacto × Probabilidad</strong> (1–5 Baja,
          6–10 Moderada, 11–15 Alta, 16–25 Muy alta).
        </p>
      </section>

      <CollapsibleExample title="Ejemplo de cálculo de exposición (datos ficticios)">
        <p className="text-sm">
          Si <em>Inteligencia artificial y automatización</em> tiene Impacto <strong>5</strong> y
          Probabilidad <strong>4</strong>, su exposición es <strong>20</strong> (clasificación{' '}
          <strong>Muy alta</strong>). Si se clasifica como <em>Ambas</em>, aparecerá tanto entre las
          oportunidades como entre las amenazas candidatas.
        </p>
      </CollapsibleExample>

      {/* Captura ágil en un clic de las 6 tendencias */}
      <section id="trends-table" className="executive-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#152B47]">
            Evaluación de las seis tendencias del entorno (24 meses)
          </h2>
          <span className="rounded-full bg-[#DCEAF5] px-3 py-1 text-xs font-bold text-[#152B47]">
            {completedTrendsCount} de 6 evaluadas
          </span>
        </div>

        <div className="space-y-4">
          {calculated.items.map((trend, index) => (
            <div
              key={trend.id}
              className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#152B47]">
                  {index + 1}. {trend.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#64748B]">Exposición:</span>
                  <span
                    data-testid={`trend-exposure-${trend.id}`}
                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getExposureBadgeClass(
                      trend.exposureLevel
                    )}`}
                  >
                    {trend.exposure !== null
                      ? `${trend.exposure} (${trend.exposureLevel})`
                      : 'Pendiente'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div>
                  <span className="block text-xs font-semibold text-[#152B47] mb-1.5">
                    Impacto (1 bajo – 5 muy alto) <span className="text-[#C24141]">*</span>
                  </span>
                  <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={`Impacto de ${trend.name}`}>
                    {SCALE_1_5.map((n) => {
                      const active = trend.impact === n;
                      return (
                        <button
                          key={`imp-${trend.id}-${n}`}
                          type="button"
                          data-testid={`impact-${trend.id}-${n}`}
                          aria-pressed={active}
                          onClick={() => updateTrend(trend.id, { impact: n })}
                          className={`rounded-md border py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#152B47] bg-[#152B47] text-white'
                              : 'border-[#CBD5E1] bg-white text-[#172B4D] hover:border-[#28649B] hover:bg-[#DCEAF5]/40'
                          }`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#152B47] mb-1.5">
                    Probabilidad (1 baja – 5 muy alta) <span className="text-[#C24141]">*</span>
                  </span>
                  <div className="grid grid-cols-5 gap-1.5" role="group" aria-label={`Probabilidad de ${trend.name}`}>
                    {SCALE_1_5.map((n) => {
                      const active = trend.probability === n;
                      return (
                        <button
                          key={`prob-${trend.id}-${n}`}
                          type="button"
                          data-testid={`prob-${trend.id}-${n}`}
                          aria-pressed={active}
                          onClick={() => updateTrend(trend.id, { probability: n })}
                          className={`rounded-md border py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#28649B] bg-[#28649B] text-white'
                              : 'border-[#CBD5E1] bg-white text-[#172B4D] hover:border-[#28649B] hover:bg-[#DCEAF5]/40'
                          }`}
                        >
                          {n}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-[#152B47] mb-1.5">
                    Clasificación <span className="text-[#C24141]">*</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={`Clasificación de ${trend.name}`}>
                    {CLASSIFICATION_BUTTONS.map((btn) => {
                      const active = trend.classification === btn.value;
                      return (
                        <button
                          key={`cls-${trend.id}-${btn.value}`}
                          type="button"
                          data-testid={`class-${trend.id}-${btn.value}`}
                          aria-pressed={active}
                          onClick={() => updateTrend(trend.id, { classification: btn.value })}
                          className={`rounded-md border py-1.5 px-1 text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-[#152B47] bg-[#152B47] text-white'
                              : 'border-[#CBD5E1] bg-white text-[#172B4D] hover:border-[#28649B] hover:bg-[#DCEAF5]/40'
                          }`}
                        >
                          {btn.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`comment-${trend.id}`}
                  className="block text-xs font-semibold text-[#64748B] mb-1"
                >
                  Comentario breve opcional
                </label>
                <input
                  id={`comment-${trend.id}`}
                  type="text"
                  className="input-field text-sm"
                  value={trend.comment}
                  onChange={(e) => updateTrend(trend.id, { comment: e.target.value })}
                  placeholder="¿Cómo se manifiesta esta tendencia en tu sector?"
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tabla ordenada por exposición y Gráfica horizontal */}
      <section className="executive-card p-6 space-y-6">
        <h2 className="text-lg font-bold text-[#152B47]">
          Resultados ordenados por exposición y análisis visual
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold uppercase text-[#64748B]">
                <th className="px-3 py-2.5">Tendencia</th>
                <th className="px-3 py-2.5 text-center">Impacto</th>
                <th className="px-3 py-2.5 text-center">Probabilidad</th>
                <th className="px-3 py-2.5 text-center">Exposición</th>
                <th className="px-3 py-2.5">Nivel</th>
                <th className="px-3 py-2.5">Tipo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {calculated.sortedItems.map((item) => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 font-semibold text-[#152B47]">{item.name}</td>
                  <td className="px-3 py-2.5 text-center">{item.impact ?? '—'}</td>
                  <td className="px-3 py-2.5 text-center">{item.probability ?? '—'}</td>
                  <td className="px-3 py-2.5 text-center font-bold">{item.exposure ?? '—'}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${getExposureBadgeClass(
                        item.exposureLevel
                      )}`}
                    >
                      {item.exposureLevel ?? 'Pendiente'}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-xs capitalize text-[#64748B]">
                    {item.classification ?? 'Sin clasificar'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfica horizontal de barras */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#152B47]">Gráfica horizontal de exposición (1–25)</h3>
            <div className="h-[280px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  layout="vertical"
                  margin={{ top: 8, right: 20, bottom: 8, left: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" domain={[0, 25]} />
                  <YAxis type="category" dataKey="name" width={160} tick={{ fontSize: 11 }} />
                  <Tooltip
                    formatter={(value) => [`${value} pts`, 'Exposición']}
                    labelFormatter={(_, payload) =>
                      String(payload?.[0]?.payload?.fullName ?? '')
                    }
                  />
                  <Bar dataKey="exposure" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                    {chartData.map((entry, idx) => (
                      <Cell key={`bar-${idx}`} fill={getExposureBarColor(entry.exposure)} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Matriz de impacto y probabilidad 5x5 */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-[#152B47]">Matriz de Impacto y Probabilidad</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[11px]">
                <thead>
                  <tr>
                    <th className="p-1.5 text-left text-[#64748B]">Imp \ Prob</th>
                    {[1, 2, 3, 4, 5].map((p) => (
                      <th key={p} className="p-1.5 text-center font-bold text-[#152B47]">
                        P{p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[5, 4, 3, 2, 1].map((imp) => (
                    <tr key={imp}>
                      <td className="p-1.5 font-bold text-[#152B47]">I{imp}</td>
                      {[1, 2, 3, 4, 5].map((prob) => {
                        const val = imp * prob;
                        const names = matrixBuckets.get(`${imp}-${prob}`) ?? [];
                        const bg =
                          val >= 16
                            ? 'bg-[#C24141]/15'
                            : val >= 11
                              ? 'bg-[#D97706]/15'
                              : val >= 6
                                ? 'bg-[#DCEAF5]/60'
                                : 'bg-[#16835F]/10';
                        return (
                          <td
                            key={prob}
                            className={`border border-[#E2E8F0] p-1.5 align-top h-12 min-w-[68px] ${bg}`}
                          >
                            <span className="block font-bold text-[#152B47] text-[10px]">{val}</span>
                            {names.map((n) => (
                              <span
                                key={n}
                                className="block truncate max-w-[85px] text-[10px] font-medium text-[#172B4D]"
                                title={n}
                              >
                                • {n}
                              </span>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Selección de principal amenaza, principal oportunidad y explicación */}
      <section className="executive-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-[#152B47]">Síntesis estratégica del entorno</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="selectedMainThreat" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              ¿Cuál es la principal amenaza? <span className="text-[#C24141]">*</span>
            </label>
            {calculated.topThreatIds.length > 0 && (
              <p className="text-xs text-[#64748B] mb-1.5">
                Mayor exposición ({calculated.maxThreatExposure} pts):{' '}
                <strong>
                  {calculated.items
                    .filter((t) => calculated.topThreatIds.includes(t.id))
                    .map((t) => t.name)
                    .join(', ')}
                </strong>
              </p>
            )}
            <select
              id="selectedMainThreat"
              className="input-field"
              value={stage03.selectedMainThreat}
              onChange={(e) =>
                updateLab01((prev) => ({
                  ...prev,
                  stage03: {
                    ...prev.stage03,
                    selectedMainThreat: e.target.value as TrendId | 'NONE' | '',
                  },
                }))
              }
            >
              <option value="">Seleccionar principal amenaza...</option>
              {threatCandidates.map((t) => {
                const isTop = calculated.topThreatIds.includes(t.id);
                return (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.exposure !== null ? `${t.exposure} pts` : 'sin puntaje'})
                    {isTop ? ' — Máxima exposición' : ''}
                  </option>
                );
              })}
              {threatCandidates.length === 0 && (
                <option value="NONE">
                  No se identificaron amenazas (todas fueron clasificadas como oportunidad)
                </option>
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="selectedMainOpportunity"
              className="block text-sm font-semibold text-[#152B47] mb-1.5"
            >
              ¿Cuál es la principal oportunidad? <span className="text-[#C24141]">*</span>
            </label>
            {calculated.topOpportunityIds.length > 0 && (
              <p className="text-xs text-[#64748B] mb-1.5">
                Mayor exposición ({calculated.maxOpportunityExposure} pts):{' '}
                <strong>
                  {calculated.items
                    .filter((t) => calculated.topOpportunityIds.includes(t.id))
                    .map((t) => t.name)
                    .join(', ')}
                </strong>
              </p>
            )}
            <select
              id="selectedMainOpportunity"
              className="input-field"
              value={stage03.selectedMainOpportunity}
              onChange={(e) =>
                updateLab01((prev) => ({
                  ...prev,
                  stage03: {
                    ...prev.stage03,
                    selectedMainOpportunity: e.target.value as TrendId | 'NONE' | '',
                  },
                }))
              }
            >
              <option value="">Seleccionar principal oportunidad...</option>
              {opportunityCandidates.map((t) => {
                const isTop = calculated.topOpportunityIds.includes(t.id);
                return (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.exposure !== null ? `${t.exposure} pts` : 'sin puntaje'})
                    {isTop ? ' — Máxima exposición' : ''}
                  </option>
                );
              })}
              {opportunityCandidates.length === 0 && (
                <option value="NONE">
                  No se identificaron oportunidades (todas fueron clasificadas como amenaza)
                </option>
              )}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="impactExplanation" className="block text-sm font-semibold text-[#152B47] mb-1.5">
              ¿Cómo podrían afectar a la organización? <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="impactExplanation"
              rows={3}
              className="input-field"
              value={stage03.impactExplanation}
              onChange={(e) =>
                updateLab01((prev) => ({
                  ...prev,
                  stage03: { ...prev.stage03, impactExplanation: e.target.value },
                }))
              }
              placeholder="Explica el mecanismo concreto mediante el cual la amenaza y la oportunidad seleccionadas pueden impactar los ingresos, costos, talento o posición competitiva de tu organización."
            />
          </div>
        </div>
      </section>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
