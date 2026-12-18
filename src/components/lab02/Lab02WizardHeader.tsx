import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Pause,
  Play,
  Save,
} from 'lucide-react';
import { LAB02_STAGES } from '../../config/labs';
import { formatTimerClock } from '../../utils/formatters';

interface Lab02WizardHeaderProps {
  currentStage: 1 | 2 | 3 | 4 | 5 | 6;
  progressPercent: number;
  stageCompletion: Record<1 | 2 | 3 | 4 | 5, boolean>;
  timerSeconds: number;
  timerRunning: boolean;
  timerVisible: boolean;
  saveStatusMessage: string;
  onToggleTimer: () => void;
  onToggleTimerVisibility: () => void;
  onSelectStage: (stage: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onPrev: () => void;
  onNext: () => void;
  onSaveAndExit: () => void;
  onOpenHelp: () => void;
}

export const Lab02WizardHeader: React.FC<Lab02WizardHeaderProps> = ({
  currentStage,
  progressPercent,
  stageCompletion,
  timerSeconds,
  timerRunning,
  timerVisible,
  saveStatusMessage,
  onToggleTimer,
  onToggleTimerVisibility,
  onSelectStage,
  onPrev,
  onNext,
  onSaveAndExit,
  onOpenHelp,
}) => {
  const stageConfig =
    currentStage <= 5 ? LAB02_STAGES.find((s) => s.stageNumber === currentStage) : undefined;

  const isOver35Min = timerSeconds >= 35 * 60;
  const allStagesComplete = Object.values(stageCompletion).every(Boolean);

  return (
    <div className="executive-card p-5 space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded bg-[#152B47] px-2.5 py-0.5 text-white font-display">
              Laboratorio 02
            </span>
            <span className="text-[#28649B]">
              {currentStage <= 5 ? `Etapa 0${currentStage} de 05` : 'Resumen y Evidencia Final'}
            </span>
            <span className="text-[#64748B]">·</span>
            <span className="text-[#64748B]">
              Tiempo recomendado:{' '}
              {stageConfig ? `${stageConfig.recommendedMinutes} min` : 'Revisión final'} (total 35
              min)
            </span>
          </div>

          <h1 className="text-xl sm:text-2xl font-bold text-[#152B47]">
            {stageConfig ? stageConfig.title : 'Cierre y Generación de Evidencia — Laboratorio 02'}
          </h1>
          <p className="text-xs text-[#64748B]">
            5% de la calificación final · Evaluación por entrega completa / no entrega · Puente
            hacia Entregable 1 (7 de enero de 2027)
          </p>
        </div>

        {/* Cronómetro opcional pausable + ocultable + estado de guardado */}
        <div className="flex flex-wrap items-center gap-2">
          {timerVisible ? (
            <div
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                isOver35Min
                  ? 'border-[#D97706]/40 bg-[#D97706]/5 text-[#D97706]'
                  : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#152B47]'
              }`}
              title="Cronómetro opcional de sesión (no bloquea la actividad al cumplir 35 minutos)"
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="font-mono tabular-nums">{formatTimerClock(timerSeconds)}</span>
              <span className="text-[11px] font-normal text-[#64748B]">/ 35:00</span>
              <button
                type="button"
                onClick={onToggleTimer}
                aria-label={timerRunning ? 'Pausar cronómetro' : 'Reanudar cronómetro'}
                className="rounded px-1.5 py-0.5 bg-white border border-[#CBD5E1] hover:bg-[#EFF4F9] text-[#152B47] cursor-pointer"
              >
                {timerRunning ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={onToggleTimerVisibility}
                aria-label="Ocultar cronómetro"
                title="Ocultar cronómetro"
                className="rounded p-0.5 text-[#64748B] hover:text-[#152B47] cursor-pointer"
              >
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onToggleTimerVisibility}
              className="btn-secondary py-1.5 px-2.5 text-xs"
            >
              <Eye className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              Mostrar reloj
            </button>
          )}

          <span className="text-xs font-medium text-[#64748B]">{saveStatusMessage}</span>

          <button
            type="button"
            onClick={onOpenHelp}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
            Ayuda
          </button>

          <button
            type="button"
            onClick={onSaveAndExit}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            <Save className="h-3.5 w-3.5 text-[#152B47]" aria-hidden="true" />
            Guardar y salir
          </button>
        </div>
      </div>

      {/* Barra de avance + pasos navegables */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#64748B]">
            Porcentaje de avance de campos obligatorios
          </span>
          <span className="font-display font-bold text-[#152B47]">{progressPercent}%</span>
        </div>
        <div className="h-2 w-full rounded-full bg-[#DCEAF5] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#259D9B] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <nav
          aria-label="Etapas del Laboratorio 02"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5 pt-1"
        >
          {LAB02_STAGES.map((stage) => {
            const active = currentStage === stage.stageNumber;
            const isComplete = stageCompletion[stage.stageNumber];
            return (
              <button
                key={stage.stageNumber}
                type="button"
                onClick={() => onSelectStage(stage.stageNumber)}
                className={`rounded-md border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? 'border-[#152B47] bg-[#152B47] text-white font-semibold'
                    : isComplete
                      ? 'border-[#16835F]/35 bg-[#16835F]/5 text-[#152B47] hover:bg-[#16835F]/10'
                      : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#172B4D] hover:border-[#28649B]/50 hover:bg-[#DCEAF5]/30'
                }`}
              >
                <span className="flex items-center justify-between gap-1">
                  <span className={`text-[10px] ${active ? 'text-[#DCEAF5]' : 'text-[#64748B]'}`}>
                    Etapa 0{stage.stageNumber} · {stage.recommendedMinutes}m
                  </span>
                  {isComplete && (
                    <CheckCircle2
                      className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#259D9B]' : 'text-[#16835F]'}`}
                      aria-label="Etapa completa"
                    />
                  )}
                </span>
                <span className="truncate block">{stage.shortName}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onSelectStage(6)}
            className={`rounded-md border px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
              currentStage === 6
                ? 'border-[#152B47] bg-[#152B47] text-white font-semibold'
                : allStagesComplete
                  ? 'border-[#28649B]/40 bg-[#DCEAF5]/40 text-[#152B47] hover:bg-[#DCEAF5]/70'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#172B4D] hover:border-[#28649B]/50 hover:bg-[#DCEAF5]/30'
            }`}
          >
            <span
              className={`block text-[10px] ${currentStage === 6 ? 'text-[#DCEAF5]' : 'text-[#64748B]'}`}
            >
              Cierre
            </span>
            <span className="truncate block">Evidencia PDF</span>
          </button>
        </nav>
      </div>

      {/* Controles rápidos de navegación Anterior / Siguiente */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={currentStage === 1}
          className="btn-secondary text-xs py-1.5 px-3"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Anterior
        </button>

        {isOver35Min && (
          <p className="text-xs text-[#D97706] font-medium">
            Se superaron los 35 minutos sugeridos. Puedes continuar trabajando sin restricciones.
          </p>
        )}

        <button
          type="button"
          onClick={onNext}
          disabled={currentStage === 6}
          className="btn-accent text-xs py-1.5 px-3.5"
        >
          {currentStage === 5 ? 'Ir a Resumen y Evidencia' : 'Siguiente'}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
