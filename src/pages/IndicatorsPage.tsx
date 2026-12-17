import React from 'react';
import { Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDossier } from '../db/DossierContext';

export const IndicatorsPage: React.FC = () => {
  const { dossier } = useDossier();
  const lab01 = dossier.labs.lab01;
  const indicators = lab01.stage06.indicators;
  const gaps = lab01.calculated.indicatorGaps;
  const selectedProblem = lab01.stage04.problems.find(
    (p) => p.id === lab01.stage05.selectedProblemId
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
            <Activity className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
            Tablero de Indicadores Preliminares
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Consolidado de los indicadores definidos en la Etapa 06 del Laboratorio 01 para respaldar el diagnóstico.
          </p>
        </div>
        <Link to="/laboratorios/lab-01?stage=6" className="btn-secondary text-xs">
          Editar indicadores en Etapa 06
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="executive-card p-5 space-y-1">
        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
          Problema prioritario asociado
        </p>
        <p className="text-base font-bold text-[#152B47]">
          {selectedProblem?.name.trim() || 'Aún no se ha seleccionado el problema prioritario en la Etapa 05.'}
        </p>
      </div>

      <div className="executive-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-4 py-3">Indicador</th>
                <th className="px-4 py-3">Fórmula</th>
                <th className="px-4 py-3">Valor actual</th>
                <th className="px-4 py-3">Meta</th>
                <th className="px-4 py-3">Brecha calculada</th>
                <th className="px-4 py-3">Fuente y frecuencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {indicators.map((ind, idx) => {
                const gap = gaps[idx];
                return (
                  <tr key={ind.id} className="align-top hover:bg-[#F8FAFC]/60">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#152B47]">
                        {ind.name.trim() || `Indicador ${idx + 1} (sin definir)`}
                      </p>
                      <p className="text-xs text-[#64748B] mt-0.5">{ind.definition || 'Sin definición'}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#172B4D]">
                      {ind.formula || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {ind.isCurrentValuePending ? (
                        <span className="inline-block rounded bg-[#D97706]/10 px-2 py-0.5 font-semibold text-[#D97706]">
                          Pendiente de determinar
                        </span>
                      ) : ind.currentValue !== null ? (
                        <span className="font-semibold text-[#152B47]">
                          {ind.currentValue} {ind.unit}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#152B47]">
                      {ind.direction === 'mantener_intervalo'
                        ? ind.targetMin !== null && ind.targetMax !== null
                          ? `${ind.targetMin} – ${ind.targetMax} ${ind.unit}`
                          : '—'
                        : ind.targetValue !== null
                          ? `${ind.targetValue} ${ind.unit}`
                          : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#172B4D]">
                      {gap?.label || '—'}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#64748B]">
                      <p>{ind.source || 'Fuente sin definir'}</p>
                      <p>{ind.frequency ? `Frecuencia: ${ind.frequency}` : ''}</p>
                      <p>{ind.responsible ? `Resp.: ${ind.responsible}` : ''}</p>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
