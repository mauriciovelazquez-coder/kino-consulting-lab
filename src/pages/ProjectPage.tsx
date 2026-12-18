import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle2, Link2 } from 'lucide-react';
import { COURSE_CONFIG, PROJECT_DELIVERIES } from '../config/course';
import { useDossier } from '../db/DossierContext';
import { getLab02FromDossier } from '../domain/lab02';
import { formatCurrencyMxn } from '../utils/formatters';

export const ProjectPage: React.FC = () => {
  const { dossier } = useDossier();
  const lab01 = dossier.labs.lab01;
  const lab02 = getLab02FromDossier(dossier);
  const selectedProblem = lab01.stage04.problems.find(
    (p) => p.id === lab01.stage05.selectedProblemId
  );

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
          <Briefcase className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
          Proyecto Final de Consultoría
        </h1>
        <p className="text-sm text-[#64748B]">
          Seguimiento de las cuatro entregas del proyecto aplicado ({COURSE_CONFIG.evaluation.finalProjectPercent}% de la calificación final de la materia).
        </p>
      </header>

      <div className="executive-card p-5 bg-[#DCEAF5]/30 border-[#28649B]/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
            Estructura de evaluación de la materia
          </p>
          <p className="text-sm text-[#152B47]">
            <strong>35%</strong> Siete laboratorios de consultoría (5% cada uno) +{' '}
            <strong>65%</strong> Proyecto final de consultoría en cuatro entregas.
          </p>
        </div>
        <span className="rounded-lg bg-[#152B47] px-3.5 py-2 font-display text-sm font-bold text-white shrink-0">
          Total proyecto: 65%
        </span>
      </div>

      <div className="space-y-4">
        {PROJECT_DELIVERIES.map((delivery) => {
          const linkedIds = delivery.linkedLabIds ?? (delivery.linkedLabId ? [delivery.linkedLabId] : []);
          const isLinkedToLab01 = linkedIds.includes('lab-01');
          const isLinkedToLab02 = linkedIds.includes('lab-02');

          return (
            <article key={delivery.id} className="executive-card p-6 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#152B47] px-2.5 py-0.5 font-display text-xs font-bold text-white">
                      Entrega {delivery.number}
                    </span>
                    <span className="rounded-full bg-[#DCEAF5] px-2.5 py-0.5 text-xs font-semibold text-[#152B47]">
                      Valor: {delivery.weightPercent}%
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
                      <Calendar className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                      {delivery.dateLabel}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-[#152B47]">{delivery.title}</h2>
                  <p className="text-sm text-[#172B4D] leading-relaxed">{delivery.description}</p>
                </div>
              </div>

              {isLinkedToLab01 && (
                <div className="rounded-lg border border-[#259D9B]/35 bg-[#F8FAFC] p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#152B47]">
                      <Link2 className="h-3.5 w-3.5 text-[#259D9B]" aria-hidden="true" />
                      Vínculo directo con el Laboratorio 01
                    </span>
                    {lab01.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16835F]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Insumo generado en Laboratorio 01
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#D97706]">
                        Laboratorio 01 en progreso ({lab01.calculated.progressPercent}%)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#64748B]">Organización seleccionada:</span>
                      <p className="font-semibold text-[#152B47]">
                        {dossier.organizationProfile.organizationName.trim() || 'Pendiente de definir'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Reto prioritario seleccionado:</span>
                      <p className="font-semibold text-[#152B47]">
                        {selectedProblem?.name.trim() || 'Pendiente de priorizar en Etapa 05'}
                      </p>
                    </div>
                  </div>

                  {lab01.stage06.executiveStatement.trim() && (
                    <div className="text-xs text-[#172B4D] border-t border-[#E2E8F0] pt-2">
                      <span className="font-semibold text-[#152B47]">
                        Planteamiento ejecutivo preliminar:{' '}
                      </span>
                      {lab01.stage06.executiveStatement}
                    </div>
                  )}

                  <div className="pt-1">
                    <Link to="/laboratorios/lab-01" className="text-xs font-semibold text-[#28649B] hover:underline">
                      Abrir Laboratorio 01 para actualizar o descargar el reporte base →
                    </Link>
                  </div>
                </div>
              )}

              {isLinkedToLab02 && (
                <div className="rounded-lg border border-[#28649B]/35 bg-[#DCEAF5]/20 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#152B47]">
                      <Link2 className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                      Vínculo directo con el Laboratorio 02
                    </span>
                    {lab02.completed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16835F]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Insumo generado en Laboratorio 02
                      </span>
                    ) : (
                      <span className="text-xs font-medium text-[#D97706]">
                        Laboratorio 02 en progreso ({lab02.calculated.progressPercent}%)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#64748B]">Atributos competitivos:</span>
                      <p className="font-semibold text-[#152B47]">
                        {lab02.stage01.competitiveAttributes.join(', ') || 'Pendiente de seleccionar'}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#64748B]">Valor económico potencial (ex ante):</span>
                      <p className="font-semibold text-[#16835F]">
                        {lab02.calculated.economicValue.status === 'calculated'
                          ? formatCurrencyMxn(lab02.calculated.economicValue.totalPotentialValue)
                          : lab02.calculated.economicValue.status === 'pending_baseline'
                            ? 'Línea base pendiente'
                            : 'Pendiente de estimar'}
                      </p>
                    </div>
                  </div>

                  {lab02.stage05.executiveOpportunityStatement.trim() && (
                    <div className="text-xs text-[#172B4D] border-t border-[#CBD5E1] pt-2">
                      <span className="font-semibold text-[#152B47]">
                        Declaración ejecutiva de oportunidad:{' '}
                      </span>
                      {lab02.stage05.executiveOpportunityStatement}
                    </div>
                  )}

                  <div className="pt-1">
                    <Link to="/laboratorios/lab-02" className="text-xs font-semibold text-[#28649B] hover:underline">
                      Abrir Laboratorio 02 para actualizar o descargar el reporte de valor →
                    </Link>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
