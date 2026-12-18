import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, FlaskConical, Lock } from 'lucide-react';
import { LABS_CONFIG } from '../config/labs';
import { useDossier } from '../db/DossierContext';
import { getLab02FromDossier } from '../domain/lab02';

export const LaboratoriesPage: React.FC = () => {
  const { dossier } = useDossier();
  const lab01 = dossier.labs.lab01;
  const lab02 = getLab02FromDossier(dossier);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
          <FlaskConical className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
          Laboratorios de Consultoría
        </h1>
        <p className="text-sm text-[#64748B]">
          Siete sesiones prácticas guiadas (35% de la calificación final; 5% cada laboratorio). Los
          módulos 03 al 07 se habilitarán progresivamente sin afectar tu expediente guardado.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4">
        {LABS_CONFIG.map((lab) => {
          const isLab01 = lab.id === 'lab-01';
          const isLab02 = lab.id === 'lab-02';
          const isCompleted =
            (isLab01 && lab01.completed) || (isLab02 && lab02.completed);
          const progressPercent = isLab01
            ? lab01.calculated.progressPercent
            : isLab02
              ? lab02.calculated.progressPercent
              : 0;

          return (
            <article
              key={lab.id}
              className={`executive-card p-6 ${
                lab.enabled ? 'border-[#28649B]/40' : 'opacity-90 bg-[#F8FAFC]'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#152B47] px-2.5 py-0.5 font-display text-xs font-bold text-white">
                      Laboratorio {lab.code}
                    </span>
                    <span className="rounded-full bg-[#DCEAF5] px-2.5 py-0.5 text-xs font-semibold text-[#152B47]">
                      Valor: {lab.weightPercent}%
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#64748B]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {lab.durationMinutes} minutos
                    </span>
                    {lab.isProvisionalTitle && (
                      <span className="rounded-full border border-[#CBD5E1] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
                        Título provisional · Próximamente
                      </span>
                    )}
                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#16835F]/10 px-2.5 py-0.5 text-xs font-semibold text-[#16835F]">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Completado
                      </span>
                    )}
                  </div>

                  <h2 className="text-xl font-bold text-[#152B47]">
                    {lab.enabled ? lab.title : `${lab.code}. ${lab.shortTitle}`}
                  </h2>
                  <p className="text-sm text-[#172B4D] leading-relaxed">{lab.objective}</p>

                  <div className="pt-1 flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#64748B]">
                    <span>
                      <strong className="text-[#152B47]">Modalidad:</strong> {lab.modality}
                    </span>
                    <span>
                      <strong className="text-[#152B47]">Producto:</strong> {lab.deliverable}
                    </span>
                  </div>
                </div>

                <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
                  {lab.enabled ? (
                    <>
                      <Link to={lab.route} className="btn-primary text-sm">
                        {isCompleted
                          ? 'Ver resumen o editar'
                          : progressPercent > 0
                            ? 'Continuar laboratorio'
                            : `Iniciar Laboratorio ${lab.code}`}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      {(isLab01 || isLab02) && (
                        <span className="text-xs text-[#64748B]">
                          Avance de etapas: {progressPercent}%
                        </span>
                      )}
                    </>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#64748B]">
                      <Lock className="h-4 w-4" aria-hidden="true" />
                      Disponible en próxima sesión
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
