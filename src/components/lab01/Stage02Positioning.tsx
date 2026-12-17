import React from 'react';
import {
  CartesianGrid,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import {
  COMPETITIVENESS_CRITERIA,
  PEDAGOGICAL_CUTOFF,
  PRODUCTIVITY_CRITERIA,
} from '../../domain/calculations';
import { getStage02Feedback } from '../../domain/feedback';
import type { PositioningAnswer, PositioningCriteriaState } from '../../types/dossier';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

const RATING_BUTTONS: Array<{ value: Exclude<PositioningAnswer, null>; short: string; label: string }> = [
  { value: 1, short: '1', label: '1. Muy deficiente' },
  { value: 2, short: '2', label: '2. Deficiente' },
  { value: 3, short: '3', label: '3. Aceptable' },
  { value: 4, short: '4', label: '4. Bueno' },
  { value: 5, short: '5', label: '5. Excelente' },
  { value: 'insufficient', short: 'S/I', label: 'Sin información suficiente' },
];

export const Stage02Positioning: React.FC = () => {
  const { dossier, updateLab01 } = useDossier();
  const stage02 = dossier.labs.lab01.stage02;
  const calculated = dossier.labs.lab01.calculated.positioning;
  const feedback = getStage02Feedback(dossier.labs.lab01);

  const setCriterion = (key: keyof PositioningCriteriaState, val: PositioningAnswer) => {
    updateLab01((prev) => ({
      ...prev,
      stage02: {
        ...prev.stage02,
        criteria: {
          ...prev.stage02.criteria,
          [key]: val,
        },
      },
    }));
  };

  const scatterData =
    calculated.isValidForClassification &&
    calculated.productivityAverage !== null &&
    calculated.competitivenessAverage !== null
      ? [
          {
            name: dossier.organizationProfile.organizationName.trim() || 'Tu organización',
            productivity: Number(calculated.productivityAverage.toFixed(2)),
            competitiveness: Number(calculated.competitivenessAverage.toFixed(2)),
          },
        ]
      : [];

  return (
    <div className="space-y-6">
      <section className="executive-card p-6 space-y-3 border-l-4 border-l-[#28649B]">
        <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
          Pregunta detonadora: ¿Qué tan productiva y competitiva es tu organización?
        </p>
        <p className="text-sm text-[#172B4D] leading-relaxed">
          La <strong>productividad</strong> mide la eficiencia interna para transformar recursos en
          resultados; la <strong>competitividad</strong> evalúa la capacidad para diferenciarse, atraer y
          retener clientes frente a los competidores.
        </p>
        <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5 text-xs text-[#172B4D]">
          <strong className="text-[#152B47]">Instrucciones:</strong> Selecciona tu evaluación en la escala
          de 1 a 5 (o <em>Sin información suficiente</em>, que se excluye del promedio y no equivale a
          cero). Se requieren al menos tres respuestas numéricas en cada dimensión. El punto de corte
          pedagógico alto/bajo es <strong>{PEDAGOGICAL_CUTOFF}</strong>.
        </div>
      </section>

      <CollapsibleExample title="Ejemplo de interpretación de cuadrante (datos ficticios)">
        <p className="text-sm">
          Si una organización obtiene <strong>2.80</strong> en Productividad y <strong>4.20</strong> en
          Competitividad, se ubica en <strong>Diferenciación con ineficiencias</strong>: el mercado valora
          su oferta, pero enfrenta retrabajos, demoras o sobrecostos internos que erosionan su desempeño.
        </p>
      </CollapsibleExample>

      {/* Dimensión A: Productividad */}
      <section id="prod-table" className="executive-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">Dimensión A. Productividad</h2>
            <p className="text-xs text-[#64748B]">
              Criterios numéricos evaluados: {calculated.productivityEvaluatedCount} de 5 (mínimo 3)
            </p>
          </div>
          <div className="rounded-lg bg-[#DCEAF5]/60 px-3.5 py-1.5 text-right">
            <span className="block text-[11px] font-semibold uppercase text-[#64748B]">Promedio</span>
            <span data-testid="productivity-avg" className="font-display text-lg font-bold text-[#152B47]">
              {calculated.productivityAverage !== null
                ? calculated.productivityAverage.toFixed(2)
                : '—'}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#64748B]">
                <th className="py-2.5 px-3">Criterio</th>
                <th className="py-2.5 px-3 text-center">1 Muy def.</th>
                <th className="py-2.5 px-3 text-center">2 Def.</th>
                <th className="py-2.5 px-3 text-center">3 Acept.</th>
                <th className="py-2.5 px-3 text-center">4 Bueno</th>
                <th className="py-2.5 px-3 text-center">5 Exc.</th>
                <th className="py-2.5 px-3 text-center">Sin info</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {PRODUCTIVITY_CRITERIA.map((c) => {
                const current = stage02.criteria[c.key];
                return (
                  <tr key={c.key} className="hover:bg-[#F8FAFC]/70">
                    <td className="py-3 px-3 font-medium text-[#172B4D]">
                      {c.number}. {c.label}
                    </td>
                    {RATING_BUTTONS.map((btn) => {
                      const selected = current === btn.value;
                      return (
                        <td key={String(btn.value)} className="py-2 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => setCriterion(c.key, btn.value)}
                            aria-pressed={selected}
                            aria-label={`${c.label}: ${btn.label}`}
                            data-testid={`${c.key}-${btn.value}`}
                            className={`min-w-[44px] rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              selected
                                ? btn.value === 'insufficient'
                                  ? 'border-[#64748B] bg-[#64748B] text-white'
                                  : 'border-[#152B47] bg-[#152B47] text-white'
                                : 'border-[#CBD5E1] bg-white text-[#172B4D] hover:border-[#28649B] hover:bg-[#DCEAF5]/40'
                            }`}
                          >
                            {btn.short}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <label
            htmlFor="productivityJustification"
            className="block text-sm font-semibold text-[#152B47] mb-1.5"
          >
            Justificación breve de Productividad <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="productivityJustification"
            rows={2}
            className="input-field"
            value={stage02.productivityJustification}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage02: { ...prev.stage02, productivityJustification: e.target.value },
              }))
            }
            placeholder="Explica brevemente qué evidencia o hechos cotidianos respaldan tu calificación de productividad."
          />
        </div>
      </section>

      {/* Dimensión B: Competitividad */}
      <section id="comp-table" className="executive-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">Dimensión B. Competitividad</h2>
            <p className="text-xs text-[#64748B]">
              Criterios numéricos evaluados: {calculated.competitivenessEvaluatedCount} de 5 (mínimo 3)
            </p>
          </div>
          <div className="rounded-lg bg-[#DCEAF5]/60 px-3.5 py-1.5 text-right">
            <span className="block text-[11px] font-semibold uppercase text-[#64748B]">Promedio</span>
            <span data-testid="competitiveness-avg" className="font-display text-lg font-bold text-[#152B47]">
              {calculated.competitivenessAverage !== null
                ? calculated.competitivenessAverage.toFixed(2)
                : '—'}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold text-[#64748B]">
                <th className="py-2.5 px-3">Criterio</th>
                <th className="py-2.5 px-3 text-center">1 Muy def.</th>
                <th className="py-2.5 px-3 text-center">2 Def.</th>
                <th className="py-2.5 px-3 text-center">3 Acept.</th>
                <th className="py-2.5 px-3 text-center">4 Bueno</th>
                <th className="py-2.5 px-3 text-center">5 Exc.</th>
                <th className="py-2.5 px-3 text-center">Sin info</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {COMPETITIVENESS_CRITERIA.map((c) => {
                const current = stage02.criteria[c.key];
                return (
                  <tr key={c.key} className="hover:bg-[#F8FAFC]/70">
                    <td className="py-3 px-3 font-medium text-[#172B4D]">
                      {c.number}. {c.label}
                    </td>
                    {RATING_BUTTONS.map((btn) => {
                      const selected = current === btn.value;
                      return (
                        <td key={String(btn.value)} className="py-2 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() => setCriterion(c.key, btn.value)}
                            aria-pressed={selected}
                            aria-label={`${c.label}: ${btn.label}`}
                            data-testid={`${c.key}-${btn.value}`}
                            className={`min-w-[44px] rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                              selected
                                ? btn.value === 'insufficient'
                                  ? 'border-[#64748B] bg-[#64748B] text-white'
                                  : 'border-[#28649B] bg-[#28649B] text-white'
                                : 'border-[#CBD5E1] bg-white text-[#172B4D] hover:border-[#28649B] hover:bg-[#DCEAF5]/40'
                            }`}
                          >
                            {btn.short}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div>
          <label
            htmlFor="competitivenessJustification"
            className="block text-sm font-semibold text-[#152B47] mb-1.5"
          >
            Justificación breve de Competitividad <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="competitivenessJustification"
            rows={2}
            className="input-field"
            value={stage02.competitivenessJustification}
            onChange={(e) =>
              updateLab01((prev) => ({
                ...prev,
                stage02: { ...prev.stage02, competitivenessJustification: e.target.value },
              }))
            }
            placeholder="Describe la percepción de los clientes, posicionamiento frente a competidores y capacidad de adaptación."
          />
        </div>
      </section>

      {/* Matriz interactiva de 4 cuadrantes */}
      <section className="executive-card p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">
              Matriz Interactiva Productividad – Competitividad
            </h2>
            <p className="text-xs text-[#64748B]">
              Eje horizontal: Productividad (1 a 5) · Eje vertical: Competitividad (1 a 5) · Líneas divisorias en 3.5
            </p>
          </div>
          {calculated.quadrant && (
            <span
              data-testid="positioning-quadrant"
              className="rounded-lg bg-[#152B47] px-3.5 py-1.5 font-display text-sm font-bold text-white"
            >
              {calculated.quadrant}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 h-[340px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 24, bottom: 24, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <ReferenceArea x1={1} x2={3.5} y1={3.5} y2={5} fill="#DCEAF5" fillOpacity={0.35} />
                <ReferenceArea x1={3.5} x2={5} y1={3.5} y2={5} fill="#16835F" fillOpacity={0.08} />
                <ReferenceArea x1={1} x2={3.5} y1={1} y2={3.5} fill="#C24141" fillOpacity={0.06} />
                <ReferenceArea x1={3.5} x2={5} y1={1} y2={3.5} fill="#D97706" fillOpacity={0.07} />
                <XAxis
                  type="number"
                  dataKey="productivity"
                  name="Productividad"
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 3.5, 4, 5]}
                  label={{ value: 'Productividad', position: 'insideBottom', offset: -12, fill: '#152B47', fontSize: 12 }}
                />
                <YAxis
                  type="number"
                  dataKey="competitiveness"
                  name="Competitividad"
                  domain={[1, 5]}
                  ticks={[1, 2, 3, 3.5, 4, 5]}
                  label={{ value: 'Competitividad', angle: -90, position: 'insideLeft', fill: '#152B47', fontSize: 12 }}
                />
                <ReferenceLine x={3.5} stroke="#152B47" strokeDasharray="5 5" strokeWidth={1.5} />
                <ReferenceLine y={3.5} stroke="#152B47" strokeDasharray="5 5" strokeWidth={1.5} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value, name) => [
                    typeof value === 'number' ? value.toFixed(2) : value,
                    String(name),
                  ]}
                />
                <Scatter
                  name="Organización"
                  data={scatterData}
                  fill="#259D9B"
                  stroke="#152B47"
                  strokeWidth={2}
                  isAnimationActive={false}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className={`rounded-lg border p-3 ${
                  calculated.quadrant === 'Diferenciación con ineficiencias'
                    ? 'border-[#28649B] bg-[#DCEAF5]/50'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <p className="font-bold text-[#152B47]">Superior izquierdo</p>
                <p className="text-[#172B4D]">Diferenciación con ineficiencias</p>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  calculated.quadrant === 'Excelencia competitiva'
                    ? 'border-[#16835F] bg-[#16835F]/10'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <p className="font-bold text-[#152B47]">Superior derecho</p>
                <p className="text-[#172B4D]">Excelencia competitiva</p>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  calculated.quadrant === 'Vulnerabilidad organizacional'
                    ? 'border-[#C24141] bg-[#C24141]/10'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <p className="font-bold text-[#152B47]">Inferior izquierdo</p>
                <p className="text-[#172B4D]">Vulnerabilidad organizacional</p>
              </div>
              <div
                className={`rounded-lg border p-3 ${
                  calculated.quadrant === 'Eficiencia sin diferenciación'
                    ? 'border-[#D97706] bg-[#D97706]/10'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]'
                }`}
              >
                <p className="font-bold text-[#152B47]">Inferior derecho</p>
                <p className="text-[#172B4D]">Eficiencia sin diferenciación</p>
              </div>
            </div>

            <div className="rounded-lg border border-[#E2E8F0] bg-white p-3.5 space-y-1.5">
              <p className="font-bold text-[#152B47]">Interpretación del resultado</p>
              <p className="text-[#172B4D] leading-relaxed">{calculated.interpretation}</p>
              <p className="font-bold text-[#152B47] pt-1">Recomendación preliminar</p>
              <p className="text-[#172B4D] leading-relaxed">{calculated.preliminaryRecommendation}</p>
            </div>
          </div>
        </div>

        {/* Advertencia metodológica obligatoria */}
        <div className="rounded-lg border border-[#D97706]/35 bg-[#D97706]/5 p-4 flex items-start gap-2.5 text-xs text-[#152B47]">
          <AlertTriangle className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Advertencia metodológica:</strong> Esta autoevaluación representa una percepción
            preliminar. Sus resultados deberán contrastarse con indicadores y evidencia organizacional.
          </p>
        </div>
      </section>

      <RuleFeedbackBox items={feedback} />
    </div>
  );
};
