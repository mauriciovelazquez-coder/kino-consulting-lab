import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDossier } from '../db/DossierContext';
import { getLab02FromDossier, validateLab02Completeness } from '../domain/lab02';
import { Lab02WizardHeader } from '../components/lab02/Lab02WizardHeader';
import { Stage01CompetitiveChallenge } from '../components/lab02/Stage01CompetitiveChallenge';
import { Stage02Paradigms } from '../components/lab02/Stage02Paradigms';
import { Stage03NewParadigms } from '../components/lab02/Stage03NewParadigms';
import { Stage04PotentialValue } from '../components/lab02/Stage04PotentialValue';
import { Stage05OpportunityFormulation } from '../components/lab02/Stage05OpportunityFormulation';
import { Lab02SummaryEvidence } from '../components/lab02/Lab02SummaryEvidence';
import { GlossaryDrawer } from '../components/common/GlossaryDrawer';

export const Lab02Page: React.FC = () => {
  const {
    dossier,
    updateLab02,
    flushSave,
    syncCloudNow,
    authSession,
    isDemoMode,
    saveStatusMessage,
  } = useDossier();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const lab02 = getLab02FromDossier(dossier);
  const checklist = validateLab02Completeness(dossier.organizationProfile, lab02);

  const [displaySeconds, setDisplaySeconds] = useState(lab02.timerSecondsElapsed);
  const [timerRunning, setTimerRunning] = useState(true);
  const [timerVisible, setTimerVisible] = useState(true);
  const [helpOpen, setHelpOpen] = useState(false);

  const displaySecondsRef = useRef(displaySeconds);
  useEffect(() => {
    displaySecondsRef.current = displaySeconds;
  }, [displaySeconds]);

  useEffect(() => {
    setDisplaySeconds(lab02.timerSecondsElapsed);
  }, [dossier.id, lab02.timerSecondsElapsed]);

  useEffect(() => {
    const stageParam = Number(searchParams.get('stage'));
    if (stageParam >= 1 && stageParam <= 6 && stageParam !== lab02.currentStage) {
      updateLab02((prev) => ({
        ...prev,
        currentStage: stageParam as 1 | 2 | 3 | 4 | 5 | 6,
      }));
    }
  }, [searchParams, lab02.currentStage, updateLab02]);

  useEffect(() => {
    if (!timerRunning || lab02.currentStage === 6) return;
    const interval = window.setInterval(() => {
      setDisplaySeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning, lab02.currentStage]);

  const stageCompletion = {
    1: checklist.stage01Complete,
    2: checklist.stage02Complete,
    3: checklist.stage03Complete,
    4: checklist.stage04Complete,
    5: checklist.stage05Complete,
  } as const;

  const prevStageCompletionRef = useRef(stageCompletion);
  useEffect(() => {
    const prev = prevStageCompletionRef.current;
    const newlyCompleted = ([1, 2, 3, 4, 5] as Array<1 | 2 | 3 | 4 | 5>).some(
      (s) => !prev[s] && stageCompletion[s]
    );
    prevStageCompletionRef.current = stageCompletion;
    if (newlyCompleted && authSession?.authorized && !isDemoMode) {
      void syncCloudNow('stage_complete');
    }
  }, [authSession?.authorized, isDemoMode, stageCompletion, syncCloudNow]);

  const syncTimerToDossier = (seconds: number) => {
    if (seconds !== lab02.timerSecondsElapsed) {
      updateLab02((prev) => ({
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

  const goToStage = (stage: 1 | 2 | 3 | 4 | 5 | 6, focusFieldId?: string) => {
    const previousStage = lab02.currentStage;
    updateLab02((prev) => ({
      ...prev,
      currentStage: stage,
      timerSecondsElapsed: displaySecondsRef.current,
    }));
    setSearchParams({ stage: String(stage) });
    scrollToTop();

    if (
      previousStage !== 6 &&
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
      <Lab02WizardHeader
        currentStage={lab02.currentStage}
        progressPercent={lab02.calculated.progressPercent}
        stageCompletion={stageCompletion}
        timerSeconds={displaySeconds}
        timerRunning={timerRunning}
        timerVisible={timerVisible}
        saveStatusMessage={saveStatusMessage}
        onToggleTimer={handleToggleTimer}
        onToggleTimerVisibility={() => setTimerVisible((v) => !v)}
        onSelectStage={(stage) => goToStage(stage)}
        onPrev={() => {
          if (lab02.currentStage > 1) {
            goToStage((lab02.currentStage - 1) as 1 | 2 | 3 | 4 | 5 | 6);
          }
        }}
        onNext={() => {
          if (lab02.currentStage < 6) {
            goToStage((lab02.currentStage + 1) as 1 | 2 | 3 | 4 | 5 | 6);
          }
        }}
        onSaveAndExit={() => void handleSaveAndExit()}
        onOpenHelp={() => setHelpOpen(true)}
      />

      {lab02.currentStage === 1 && <Stage01CompetitiveChallenge />}
      {lab02.currentStage === 2 && <Stage02Paradigms />}
      {lab02.currentStage === 3 && <Stage03NewParadigms />}
      {lab02.currentStage === 4 && <Stage04PotentialValue />}
      {lab02.currentStage === 5 && <Stage05OpportunityFormulation />}
      {lab02.currentStage === 6 && (
        <Lab02SummaryEvidence
          onJumpToField={(stage, fieldId) => goToStage(stage, fieldId)}
          onEditResponses={() => goToStage(1)}
        />
      )}

      {/* Barra inferior de navegación */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-6">
        <button
          type="button"
          onClick={() => {
            if (lab02.currentStage > 1) {
              goToStage((lab02.currentStage - 1) as 1 | 2 | 3 | 4 | 5 | 6);
            }
          }}
          disabled={lab02.currentStage === 1}
          className="btn-secondary text-sm"
        >
          ← Etapa anterior
        </button>

        {lab02.currentStage < 6 && (
          <button
            type="button"
            onClick={() => goToStage((lab02.currentStage + 1) as 1 | 2 | 3 | 4 | 5 | 6)}
            className="btn-primary text-sm"
          >
            {lab02.currentStage === 5 ? 'Ir a Resumen y Evidencia →' : 'Siguiente etapa →'}
          </button>
        )}
      </div>

      <GlossaryDrawer open={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
};
