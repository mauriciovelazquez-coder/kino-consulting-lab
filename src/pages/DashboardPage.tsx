import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Cloud,
  FileText,
  GraduationCap,
  HardDrive,
  Lock,
  PlayCircle,
  Sparkles,
} from 'lucide-react';
import { COURSE_CONFIG } from '../config/course';
import { LABS_CONFIG } from '../config/labs';
import { useDossier } from '../db/DossierContext';
import { getLab02FromDossier } from '../domain/lab02';
import type { LabStatus } from '../types/dossier';
import { formatDateTimeEsMx } from '../utils/formatters';

function getLabStatusBadge(status: LabStatus) {
  switch (status) {
    case 'completado':
      return {
        label: 'Completado',
        classes: 'bg-[#16835F]/10 text-[#16835F] border-[#16835F]/25',
      };
    case 'en_progreso':
      return {
        label: 'En progreso',
        classes: 'bg-[#28649B]/10 text-[#28649B] border-[#28649B]/25',
      };
    case 'disponible':
      return {
        label: 'Disponible',
        classes: 'bg-[#259D9B]/10 text-[#152B47] border-[#259D9B]/30',
      };
    case 'proximamente':
      return {
        label: 'Próximamente',
        classes: 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]',
      };
  }
}

export const DashboardPage: React.FC = () => {
  const {
    dossier,
    isDemoMode,
    switchMode,
    authSession,
    isProfessor,
    lastCloudSyncedAt,
    openAccessModal,
  } = useDossier();
  const lab01 = dossier.labs.lab01;
  const lab02 = getLab02FromDossier(dossier);
  const completedCount = dossier.completedLabIds.length;
  const pendingCount = LABS_CONFIG.length - completedCount;

  const lab01Status: LabStatus = lab01.completed
    ? 'completado'
    : lab01.calculated.progressPercent > 0 || lab01.currentStage > 1
      ? 'en_progreso'
      : 'disponible';

  const lab02Status: LabStatus = lab02.completed
    ? 'completado'
    : lab02.calculated.progressPercent > 0 || lab02.currentStage > 1
      ? 'en_progreso'
      : 'disponible';

  const generatedEvidencesCount = (lab01.completed ? 1 : 0) + (lab02.completed ? 1 : 0);
  const partialProgress =
    (!lab01.completed ? lab01.calculated.progressPercent / 100 : 0) +
    (!lab02.completed ? lab02.calculated.progressPercent / 100 : 0);
  const overallProgressPercent = Math.round(
    ((completedCount + partialProgress) / LABS_CONFIG.length) * 100
  );
  const continueLabRoute = lab01.completed ? '/laboratorios/lab-02' : '/laboratorios/lab-01';

  return (
    <div className="space-y-8">
      {/* Encabezado de bienvenida */}
      <section className="executive-card p-6 lg:p-8 border-l-4 border-l-[#152B47]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#DCEAF5] px-3 py-1 text-xs font-semibold text-[#152B47]">
              <span>{COURSE_CONFIG.program}</span>
              <span aria-hidden="true">·</span>
              <span>{COURSE_CONFIG.courseName}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#152B47] leading-tight">
              Bienvenido al Laboratorio de Consultoría Organizacional
            </h1>
            <p className="text-base text-[#64748B] leading-relaxed">
              Convierte los conceptos de competitividad en decisiones aplicadas a una organización real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link to={continueLabRoute} className="btn-primary px-5 py-3 text-sm tracking-wide">
              <PlayCircle className="h-4 w-4" aria-hidden="true" />
              CONTINUAR MI LABORATORIO
            </Link>
            {isProfessor && (
              <Link to="/panel-docente" className="btn-accent px-4 py-3 text-sm">
                <GraduationCap className="h-4 w-4" aria-hidden="true" />
                PANEL DOCENTE
              </Link>
            )}
            {!isDemoMode && (
              <button
                type="button"
                onClick={() => void switchMode('demo')}
                className="btn-secondary py-2.5 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                Explorar modo demostración
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Barra de sincronización con Google Drive / Modo Local */}
      <section className="executive-card p-5 bg-white">
        {authSession ? (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <Cloud className="h-5 w-5 text-[#16835F] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm">
                <p className="font-bold text-[#152B47]">
                  Sesión conectada con Google ({authSession.user.role}): {authSession.user.name}
                </p>
                <p className="text-[#64748B]">
                  {isDemoMode
                    ? 'Modo demostración activo: las pruebas ficticias no se envían a Google Drive.'
                    : authSession.authorized
                      ? `Sincronización automática activa con Google Drive${
                          lastCloudSyncedAt
                            ? ` · Última confirmación: ${formatDateTimeEsMx(lastCloudSyncedAt)}`
                            : ''
                        }.`
                      : 'Cuenta registrada en espera de autorización del profesor; tus avances continúan guardándose localmente.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {isProfessor && (
                <Link to="/panel-docente" className="btn-primary text-xs py-2 px-3.5">
                  <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                  Abrir Panel Docente
                </Link>
              )}
              <button
                type="button"
                onClick={openAccessModal}
                className="btn-secondary text-xs py-2 px-3"
              >
                Cuenta y sincronización
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-start gap-3">
              <HardDrive className="h-5 w-5 text-[#28649B] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs sm:text-sm space-y-0.5">
                <p className="font-bold text-[#152B47]">
                  Trabajando en modo local (IndexedDB activo)
                </p>
                <p className="text-[#64748B]">
                  Puedes resolver el laboratorio sin conexión o iniciar sesión con Google para sincronizar automáticamente tus avances, recuperarlos en otra computadora y enviar tu PDF al profesor.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={openAccessModal}
                className="btn-primary text-xs py-2.5 px-4 font-bold"
              >
                <Cloud className="h-4 w-4" aria-hidden="true" />
                CONTINUAR CON GOOGLE
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Resumen del expediente y métricas */}
      <section aria-label="Resumen del proyecto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="executive-card p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Nombre del proyecto
            </p>
            <p className="font-display text-base font-bold text-[#152B47] leading-snug">
              {dossier.projectTitle}
            </p>
            <p className="text-xs text-[#64748B]">
              Organización:{' '}
              <span className="font-semibold text-[#172B4D]">
                {dossier.organizationProfile.organizationName.trim() || 'Sin registrar aún'}
              </span>
            </p>
          </div>

          <div className="executive-card p-5 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Progreso general de laboratorios
              </p>
              <span className="font-display text-lg font-bold text-[#28649B]">
                {overallProgressPercent}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#DCEAF5] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#28649B] transition-all duration-300"
                style={{ width: `${overallProgressPercent}%` }}
              />
            </div>
            <p className="text-xs text-[#64748B]">
              Completados: <strong className="text-[#152B47]">{completedCount}</strong> · Pendientes:{' '}
              <strong className="text-[#152B47]">{pendingCount}</strong> (de {LABS_CONFIG.length})
            </p>
          </div>

          <div className="executive-card p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
              Evidencias y actualización
            </p>
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#259D9B]" aria-hidden="true" />
              <p className="text-sm font-semibold text-[#152B47]">
                {generatedEvidencesCount} evidencia(s) lista(s) para entrega
              </p>
            </div>
            <p className="text-xs text-[#64748B] flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Última actualización: {formatDateTimeEsMx(dossier.updatedAt)}
            </p>
          </div>
        </div>
      </section>

      {/* Secuencia visual de los siete laboratorios */}
      <section className="executive-card p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[#152B47]">
              Ruta de los Siete Laboratorios (35% de la evaluación)
            </h2>
            <p className="text-sm text-[#64748B]">
              Cada laboratorio equivale al 5% de la calificación final y alimenta progresivamente tu Proyecto de Consultoría (65%).
            </p>
          </div>
          <Link to="/mi-organizacion" className="btn-secondary text-xs shrink-0">
            <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
            Configurar Mi organización
          </Link>
        </div>

        <ol className="space-y-3">
          {LABS_CONFIG.map((lab) => {
            const effectiveStatus: LabStatus =
              lab.id === 'lab-01'
                ? lab01Status
                : lab.id === 'lab-02'
                  ? lab02Status
                  : lab.defaultStatus;
            const labProgressPercent =
              lab.id === 'lab-01'
                ? lab01.calculated.progressPercent
                : lab.id === 'lab-02'
                  ? lab02.calculated.progressPercent
                  : 0;
            const isCompleted = effectiveStatus === 'completado';
            const badge = getLabStatusBadge(effectiveStatus);

            return (
              <li
                key={lab.id}
                className={`rounded-lg border p-4 transition-colors ${
                  lab.enabled
                    ? 'border-[#28649B]/35 bg-[#DCEAF5]/20'
                    : 'border-[#E2E8F0] bg-[#F8FAFC]/70'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-display text-sm font-bold ${
                        lab.enabled
                          ? 'bg-[#152B47] text-white'
                          : 'bg-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {lab.code}
                    </div>
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#152B47]">
                          {lab.code}. {lab.shortTitle}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.classes}`}
                        >
                          {effectiveStatus === 'completado' && (
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          )}
                          {effectiveStatus === 'proximamente' && (
                            <Lock className="h-3 w-3" aria-hidden="true" />
                          )}
                          {badge.label}
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B]">
                        {lab.enabled
                          ? `${lab.title} · Duración sugerida: ${lab.durationMinutes} min · Avance actual: ${labProgressPercent}%`
                          : 'Nombre provisional · Módulo bloqueado y preparado para futura sesión sin pérdida de datos.'}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {lab.enabled ? (
                      <Link to={lab.route} className="btn-accent text-xs py-2 px-3.5">
                        {isCompleted ? 'Revisar o editar' : `Abrir Laboratorio ${lab.code}`}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] px-3 py-1.5 rounded-md border border-[#E2E8F0] bg-white">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        Bloqueado
                      </span>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
};
