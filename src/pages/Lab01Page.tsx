import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDossier } from '../db/DossierContext';
import { validateLab01Completeness } from '../domain/calculations';
import { Lab01WizardHeader } from '../components/lab01/Lab01WizardHeader';
import { Stage01Organization } from '../components/lab01/Stage01Organization';
import { Stage02Positioning } from '../components/lab01/Stage02Positioning';
import { Stage03Trends } from '../components/lab01/Stage03Trends';
import { Stage04Problems } from '../components/lab01/Stage04Problems';
import { Stage05Prioritization } from '../components/lab01/Stage05Prioritization';
import { Stage06Challenge } from '../components/lab01/Stage06Challenge';
import { Lab01SummaryEvidence } from '../components/lab01/Lab01SummaryEvidence';
import { GlossaryDrawer } from '../components/common/GlossaryDrawer';

export const Lab01Page: React.FC = () => {
  const {
    dossier,
    updateLab01,
    flushSave,
    syncCloudNow,
    authSession,
    isDemoMode,
    saveStatusMessage,
  } = useDossier();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const lab01 = dossier.labs.lab01;
  const checklist = validateLab01Completeness(dossier.organizationProfile, lab01);

  // Estado local para el cronómetro evitando re-renderizados y escrituras a IndexedDB cada segundo
  const [displaySeconds, setDisplaySeconds] = useState(lab01.timerSecondsElapsed);
  const [timerRunning, setTimerRunning] = useState(true);
  const [timerVisible, setTimerVisible] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);

  const displaySecondsRef = useRef(displaySeconds);
  useEffect(() => {
    displaySecondsRef.current = displaySeconds;
  }, [displaySeconds]);

  useEffect(() => {
    setDisplaySeconds(lab01.timerSecondsElapsed);
  }, [dossier.id, lab01.timerSecondsElapsed]);

  // Sincroniza ?stage=1..7 si viene por enlace directo
  useEffect(() => {
    const stageParam = Number(searchParams.get('stage'));
    if (stageParam >= 1 && stageParam <= 7 && stageParam !== lab01.currentStage) {
      updateLab01((prev) => ({
        ...prev,
        currentStage: stageParam as 1 | 2 | 3 | 4 | 5 | 6 | 7,
      }));
    }
  }, [searchParams, lab01.currentStage, updateLab01]);

  // Cronómetro opcional que no bloquea al superar los 35 minutos y no dispara auto-guardado cada segundo
  useEffect(() => {
    if (!timerRunning || lab01.currentStage === 7) return;
    const interval = window.setInterval(() => {
      setDisplaySeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, lab01.currentStage]);

  const stageCompletion = {
    1: checklist.stage01Complete,
    2: checklist.stage02Complete,
    3: checklist.stage03Complete,
    4: checklist.stage04Complete,
    5: checklist.stage05Complete,
    6: checklist.stage06Complete,
  } as const;

  // Sincronizar automáticamente con Google Drive al completar cualquier etapa
  const prevStageCompletionRef = useRef(stageCompletion);
  useEffect(() => {
    const prev = prevStageCompletionRef.current;
    const newlyCompleted = (
      [1, 2, 3, 4, 5, 6] as Array<1 | 2 | 3 | 4 | 5 | 6>
    ).some((s) => !prev[s] && stageCompletion[s]);

    prevStageCompletionRef.current = stageCompletion;

    if (newlyCompleted && authSession?.authorized && !isDemoMode) {
      void syncCloudNow('stage_complete');
    }
  }, [authSession?.authorized, isDemoMode, stageCompletion, syncCloudNow]);

  const syncTimerToDossier = (seconds: number) => {
    if (seconds !== lab01.timerSecondsElapsed) {
      updateLab01((prev) => ({
        ...prev,
        timerSecondsElapsed: seconds,
      }));
    }
  };

  const scrollToTop = () => {
    const scrollContainer = document.getElementById('app-scroll-container');
    if (scrollContainer) {
      scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToStage = (stage: 1 | 2 | 3 | 4 | 5 | 6 | 7, focusFieldId?: string) => {
    const previousStage = lab01.currentStage;
    updateLab01((prev) => ({
      ...prev,
      currentStage: stage,
      timerSecondsElapsed: displaySecondsRef.current,
    }));
    setSearchParams({ stage: String(stage) });
    scrollToTop();

    // Sincronizar al avanzar desde una etapa completada
    if (
      previousStage !== 7 &&
      stageCompletion[previousStage] &&
      authSession?.authorized &&
      !isDemoMode
    ) {
      void syncCloudNow('stage_complete');
    }

    if (focusFieldId) {
      window.setTimeout(() => {
        const el = document.getElementById(focusFieldId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if ('focus' in el && typeof el.focus === 'function') {
            el.focus();
          }
        }
      }, 150);
    }
  };

  const handleToggleTimer = () => {
    setTimerRunning((prevRunning) => {
      if (prevRunning) {
        syncTimerToDossier(displaySecondsRef.current);
      }
      return !prevRunning;
    });
  };

  const handleSaveAndExit = async () => {
    syncTimerToDossier(displaySecondsRef.current);
    await flushSave();
    if (authSession?.authorized && !isDemoMode) {
      await syncCloudNow('save_and_exit');
    }
    navigate('/laboratorios');
  };

  return (
    <div className="space-y-6">
      <Lab01WizardHeader
        currentStage={lab01.currentStage}
        progressPercent={lab01.calculated.progressPercent}
        stageCompletion={stageCompletion}
        timerSeconds={displaySeconds}
        timerRunning={timerRunning}
        timerVisible={timerVisible}
        saveStatusMessage={saveStatusMessage}
        onToggleTimer={handleToggleTimer}
        onToggleTimerVisibility={() => setTimerVisible((v) => !v)}
        onSelectStage={(stage) => goToStage(stage)}
        onPrev={() => {
          if (lab01.currentStage > 1) {
            goToStage((lab01.currentStage - 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7);
          }
        }}
        onNext={() => {
          if (lab01.currentStage < 7) {
            goToStage((lab01.currentStage + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7);
          }
        }}
        onSaveAndExit={() => void handleSaveAndExit()}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {lab01.currentStage === 1 && <Stage01Organization />}
      {lab01.currentStage === 2 && <Stage02Positioning />}
      {lab01.currentStage === 3 && <Stage03Trends />}
      {lab01.currentStage === 4 && <Stage04Problems />}
      {lab01.currentStage === 5 && <Stage05Prioritization />}
      {lab01.currentStage === 6 && <Stage06Challenge />}
      {lab01.currentStage === 7 && (
        <Lab01SummaryEvidence
          onJumpToField={(stage, fieldId) => goToStage(stage, fieldId)}
          onEditResponses={() => goToStage(1)}
        />
      )}

      {/* Barra inferior de navegación de etapa */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-6">
        <button
          type="button"
          onClick={() => {
            if (lab01.currentStage > 1) {
              goToStage((lab01.currentStage - 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7);
            }
          }}
          disabled={lab01.currentStage === 1}
          className="btn-secondary text-sm"
        >
          ← Etapa anterior
        </button>

        {lab01.currentStage < 7 && (
          <button
            type="button"
            onClick={() =>
              goToStage((lab01.currentStage + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
            }
            className="btn-primary text-sm"
          >
            {lab01.currentStage === 6 ? 'Ir a Resumen y Evidencia →' : 'Siguiente etapa →'}
          </button>
        )}
      </div>

      <GlossaryDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};
