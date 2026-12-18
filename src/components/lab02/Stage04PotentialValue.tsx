import React from 'react';
import { AlertTriangle, Calculator } from 'lucide-react';
import {
  calculateLab02EconomicValue,
  ECONOMIC_BENEFIT_OPTIONS,
  getLab02FromDossier,
  getLab02Stage04Feedback,
} from '../../domain/lab02';
import { useDossier } from '../../db/DossierContext';
import type { EconomicBenefitType, Lab02Data, ValueImprovementDirection } from '../../types/dossier';
import { formatCurrencyMxn } from '../../utils/formatters';
import { CollapsibleExample } from '../common/CollapsibleExample';
import { RuleFeedbackBox } from '../common/RuleFeedbackBox';

function parseNullableNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : null;
}

export const Stage04PotentialValue: React.FC = () => {
  const { dossier, updateLab02 } = useDossier();
  const lab02 = getLab02FromDossier(dossier);
  const s4 = lab02.stage04;
  const calc = calculateLab02EconomicValue(s4);
  const feedback = getLab02Stage04Feedback(lab02);

  const updateStage04 = (patch: Partial<Lab02Data['stage04']>) => {
    updateLab02((prev) => ({
      ...prev,
      stage04: {
        ...prev.stage04,
        ...patch,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Tres dimensiones del valor */}
      <section className="executive-card p-6 space-y-4">
        <div className="space-y-1 border-b border-[#E2E8F0] pb-3">
          <h2 className="text-lg font-bold text-[#152B47]">
            Las tres dimensiones del valor potencial (8 min)
          </h2>
          <p className="text-xs text-[#64748B]">
            Antes de cuantificar, distingue claramente qué gana el cliente, por qué fortalece la
            posición competitiva y qué impacto económico podría capturar la empresa.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="lab02-customerValue"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              1. Valor para el cliente <span className="text-[#C24141]">*</span>
            </label>
            <p className="text-[11px] text-[#64748B] mb-1.5">
              ¿Qué beneficios percibirá el cliente de la empresa?
            </p>
            <textarea
              id="lab02-customerValue"
              rows={3}
              value={s4.customerValue}
              onChange={(e) => updateStage04({ customerValue: e.target.value })}
              placeholder="Ej. Pedidos exactos a tiempo, menor fricción y respuesta clara."
              className="input-field text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-competitiveValue"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              2. Valor competitivo <span className="text-[#C24141]">*</span>
            </label>
            <p className="text-[11px] text-[#64748B] mb-1.5">
              ¿Por qué fortalecería la preferencia frente a los competidores?
            </p>
            <textarea
              id="lab02-competitiveValue"
              rows={3}
              value={s4.competitiveValue}
              onChange={(e) => updateStage04({ competitiveValue: e.target.value })}
              placeholder="Ej. Reduce motivos de cambio hacia otros proveedores y consolida confiabilidad."
              className="input-field text-xs"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-economicValueDescription"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              3. Valor económico <span className="text-[#C24141]">*</span>
            </label>
            <p className="text-[11px] text-[#64748B] mb-1.5">
              ¿Qué beneficio cuantificable podría obtener la empresa?
            </p>
            <textarea
              id="lab02-economicValueDescription"
              rows={3}
              value={s4.economicValueDescription}
              onChange={(e) => updateStage04({ economicValueDescription: e.target.value })}
              placeholder="Ej. Menor gasto en reprocesos, horas liberadas o ingresos protegidos."
              className="input-field text-xs"
            />
          </div>
        </div>
      </section>

      {/* Advertencia metodológica obligatoria */}
      <section className="rounded-xl border-l-4 border-l-[#D97706] border border-[#D97706]/35 bg-[#D97706]/8 p-4 flex items-start gap-3 text-xs sm:text-sm text-[#172B4D]">
        <AlertTriangle className="h-5 w-5 text-[#D97706] shrink-0 mt-0.5" aria-hidden="true" />
        <p>
          <strong className="text-[#152B47]">Advertencia metodológica:</strong> Reducir costos,
          liberar tiempo operativo e incrementar ingresos son beneficios diferentes;{' '}
          <strong>no deben contabilizarse dos veces</strong> ni presentarse proyecciones (
          <em>ex ante</em>) como resultados garantizados (<em>ex post</em>).
        </p>
      </section>

      {/* Calculadora interactiva */}
      <section className="executive-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E2E8F0] pb-3">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-[#152B47] flex items-center gap-2">
              <Calculator className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
              Calculadora de valor económico potencial
            </h2>
            <p className="text-xs font-mono text-[#28649B]">
              Valor económico potencial = Mejora estimada × Valor económico unitario × Periodo
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label
              htmlFor="lab02-indicatorName"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Indicador principal <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-indicatorName"
              type="text"
              value={s4.indicatorName}
              onChange={(e) => updateStage04({ indicatorName: e.target.value })}
              placeholder="Ej. Correcciones de pedidos mensuales"
              className="input-field text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-indicatorUnit"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Unidad de medida
            </label>
            <input
              id="lab02-indicatorUnit"
              type="text"
              value={s4.indicatorUnit}
              onChange={(e) => updateStage04({ indicatorUnit: e.target.value })}
              placeholder="Ej. correcciones/mes"
              className="input-field text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="lab02-benefitType"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Tipo de beneficio económico <span className="text-[#C24141]">*</span>
            </label>
            <select
              id="lab02-benefitType"
              value={s4.benefitType}
              onChange={(e) =>
                updateStage04({ benefitType: e.target.value as EconomicBenefitType })
              }
              className="input-field text-sm"
            >
              <option value="">Selecciona un tipo...</option>
              {ECONOMIC_BENEFIT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="lab02-direction"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Sentido de la mejora
            </label>
            <select
              id="lab02-direction"
              value={s4.direction}
              onChange={(e) =>
                updateStage04({ direction: e.target.value as ValueImprovementDirection })
              }
              className="input-field text-sm"
            >
              <option value="disminuir">Disminuir (ej. errores, costos, retrasos)</option>
              <option value="aumentar">Aumentar (ej. ventas, entregas a tiempo)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="lab02-targetDate"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              Fecha estimada de cumplimiento <span className="text-[#C24141]">*</span>
            </label>
            <input
              id="lab02-targetDate"
              type="date"
              value={s4.targetDate}
              onChange={(e) => updateStage04({ targetDate: e.target.value })}
              className="input-field text-sm"
            />
          </div>
        </div>

        {/* Opción línea base pendiente */}
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#152B47] rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2 cursor-pointer">
          <input
            id="lab02-baselinePending"
            type="checkbox"
            checked={s4.isBaselinePending}
            onChange={(e) => updateStage04({ isBaselinePending: e.target.checked })}
            className="rounded border-[#CBD5E1]"
          />
          Línea base pendiente de determinar (no inventar datos si aún no existe medición)
        </label>

        {s4.isBaselinePending ? (
          <div>
            <label
              htmlFor="lab02-baselinePendingPlan"
              className="block text-xs font-bold text-[#152B47] mb-1"
            >
              ¿Cómo y cuándo obtendrás la línea base verificable?{' '}
              <span className="text-[#C24141]">*</span>
            </label>
            <textarea
              id="lab02-baselinePendingPlan"
              rows={2}
              value={s4.baselinePendingPlan}
              onChange={(e) => updateStage04({ baselinePendingPlan: e.target.value })}
              placeholder="Ej. Revisar registros históricos de los últimos 3 meses junto con el responsable de operaciones."
              className="input-field text-xs"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div>
              <label
                htmlFor="lab02-currentSituation"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Situación actual <span className="text-[#C24141]">*</span>
              </label>
              <input
                id="lab02-currentSituation"
                type="number"
                step="any"
                min="0"
                value={s4.currentSituation ?? ''}
                onChange={(e) =>
                  updateStage04({ currentSituation: parseNullableNumber(e.target.value) })
                }
                placeholder="Ej. 400"
                className="input-field text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="lab02-proposedTarget"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Meta propuesta <span className="text-[#C24141]">*</span>
              </label>
              <input
                id="lab02-proposedTarget"
                type="number"
                step="any"
                min="0"
                value={s4.proposedTarget ?? ''}
                onChange={(e) =>
                  updateStage04({ proposedTarget: parseNullableNumber(e.target.value) })
                }
                placeholder="Ej. 200"
                className="input-field text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="lab02-unitEconomicValue"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Valor unitario ($) <span className="text-[#C24141]">*</span>
              </label>
              <input
                id="lab02-unitEconomicValue"
                type="number"
                step="any"
                min="0"
                value={s4.unitEconomicValue ?? ''}
                onChange={(e) =>
                  updateStage04({ unitEconomicValue: parseNullableNumber(e.target.value) })
                }
                placeholder="Ej. 300"
                className="input-field text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="lab02-periodCount"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Periodo (número) <span className="text-[#C24141]">*</span>
              </label>
              <input
                id="lab02-periodCount"
                type="number"
                step="any"
                min="0"
                value={s4.periodCount ?? ''}
                onChange={(e) =>
                  updateStage04({ periodCount: parseNullableNumber(e.target.value) })
                }
                placeholder="Ej. 6"
                className="input-field text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="lab02-periodUnit"
                className="block text-xs font-bold text-[#152B47] mb-1"
              >
                Unidad del periodo <span className="text-[#C24141]">*</span>
              </label>
              <input
                id="lab02-periodUnit"
                type="text"
                value={s4.periodUnit}
                onChange={(e) => updateStage04({ periodUnit: e.target.value })}
                placeholder="Ej. meses"
                className="input-field text-sm"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="lab02-unitEconomicLabel"
            className="block text-xs font-bold text-[#152B47] mb-1"
          >
            Descripción del valor unitario (opcional)
          </label>
          <input
            id="lab02-unitEconomicLabel"
            type="text"
            value={s4.unitEconomicLabel}
            onChange={(e) => updateStage04({ unitEconomicLabel: e.target.value })}
            placeholder="Ej. MXN por corrección de pedido / costo hora operativa"
            className="input-field text-xs"
          />
        </div>

        {/* Panel de resultado en vivo */}
        <div className="rounded-xl border-2 border-[#28649B]/30 bg-[#F5F9FC] p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg bg-white border border-[#E2E8F0] p-3">
              <p className="text-[11px] font-bold uppercase text-[#64748B]">
                Mejora estimada / periodo
              </p>
              <p
                data-testid="lab02-estimated-improvement"
                className="font-display text-xl font-bold text-[#152B47] mt-0.5"
              >
                {calc.status === 'calculated' && calc.estimatedImprovementPerPeriod !== null
                  ? `${calc.estimatedImprovementPerPeriod}${s4.indicatorUnit ? ` ${s4.indicatorUnit}` : ''}`
                  : calc.status === 'pending_baseline'
                    ? 'Pendiente'
                    : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-white border border-[#E2E8F0] p-3">
              <p className="text-[11px] font-bold uppercase text-[#64748B]">Valor por periodo</p>
              <p
                data-testid="lab02-value-per-period"
                className="font-display text-xl font-bold text-[#28649B] mt-0.5"
              >
                {calc.status === 'calculated' ? formatCurrencyMxn(calc.valuePerPeriod) : '—'}
              </p>
            </div>
            <div className="rounded-lg bg-white border border-[#259D9B]/50 p-3">
              <p className="text-[11px] font-bold uppercase text-[#64748B]">
                Valor económico potencial total
              </p>
              <p
                data-testid="lab02-total-potential-value"
                className="font-display text-2xl font-bold text-[#16835F] mt-0.5"
              >
                {calc.status === 'calculated'
                  ? formatCurrencyMxn(calc.totalPotentialValue)
                  : calc.status === 'pending_baseline'
                    ? 'Pendiente'
                    : '—'}
              </p>
            </div>
          </div>
          <p className="text-xs text-[#172B4D] font-medium">{calc.summaryLabel}</p>
        </div>

        <div>
          <label
            htmlFor="lab02-pendingAssumptions"
            className="block text-xs font-bold text-[#152B47] mb-1"
          >
            Supuestos pendientes de validación <span className="text-[#C24141]">*</span>
          </label>
          <textarea
            id="lab02-pendingAssumptions"
            rows={2}
            value={s4.pendingAssumptions}
            onChange={(e) => updateStage04({ pendingAssumptions: e.target.value })}
            placeholder="Ej. Confirmar costo unitario con contabilidad, volumen promedio real y ausencia de doble conteo."
            className="input-field text-xs"
          />
        </div>

        <CollapsibleExample title="Ver ejemplo de cálculo: Correcciones de pedidos mensuales">
          <p>
            <strong>Indicador:</strong> Correcciones de pedidos mensuales ·{' '}
            <strong>Sentido:</strong> Disminuir · <strong>Situación actual:</strong> 400 ·{' '}
            <strong>Meta:</strong> 200 (mejora estimada: <strong>200/mes</strong>).
            <br />
            <strong>Valor económico unitario:</strong> $300 por corrección →{' '}
            <strong>$60,000 mensuales</strong> → <strong>$360,000 en 6 meses</strong>.
            <br />
            <span className="text-xs text-[#64748B]">
              Recuerda: esta es una proyección ex ante con datos ficticios; nunca debe presentarse
              como ahorro garantizado antes del diagnóstico.
            </span>
          </p>
        </CollapsibleExample>

        <RuleFeedbackBox items={feedback} />
      </section>
    </div>
  );
};
