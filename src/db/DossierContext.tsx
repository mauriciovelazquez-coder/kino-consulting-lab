import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { DossierRecord, Lab01Data, OrganizationProfile, SaveStatus } from '../types/dossier';
import { recalculateDossier } from '../domain/calculations';
import { buildExportableJson, createEmptyDossier } from '../domain/migrations';
import { buildDossierJsonFileName } from '../utils/formatters';
import {
  getActiveMode,
  loadOrCreateDossier,
  resetDemoDossier,
  resetPrimaryDossier,
  saveDossierRecord,
  setActiveMode,
} from '../db/database';

interface DossierContextValue {
  dossier: DossierRecord;
  mode: 'primary' | 'demo';
  isDemoMode: boolean;
  isLoading: boolean;
  saveStatus: SaveStatus;
  saveStatusMessage: string;
  lastSavedAt: string | null;
  updateOrganizationProfile: (patch: Partial<OrganizationProfile>) => void;
  updateProjectTitle: (title: string) => void;
  updateLab01: (updater: (prev: Lab01Data) => Lab01Data) => void;
  flushSave: () => Promise<void>;
  switchMode: (targetMode: 'primary' | 'demo') => Promise<void>;
  resetDemo: () => Promise<void>;
  deletePrimaryDossier: () => Promise<void>;
  replacePrimaryWithImported: (imported: DossierRecord) => Promise<void>;
  exportCurrentDossierJson: () => void;
}

const DossierContext = createContext<DossierContextValue | null>(null);

export const DossierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<'primary' | 'demo'>('primary');
  const [dossier, setDossier] = useState<DossierRecord>(() => createEmptyDossier('primary'));
  const [isLoading, setIsLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const pendingTimerRef = useRef<number | null>(null);
  const latestDossierRef = useRef<DossierRecord>(dossier);

  useEffect(() => {
    latestDossierRef.current = dossier;
  }, [dossier]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const storedMode = await getActiveMode();
        const loaded = await loadOrCreateDossier(storedMode);
        if (!cancelled) {
          setMode(storedMode);
          setDossier(loaded);
          latestDossierRef.current = loaded;
          setLastSavedAt(loaded.updatedAt);
          setSaveStatus('saved');
        }
      } catch (err) {
        console.error('Error al inicializar IndexedDB:', err);
        if (!cancelled) {
          setSaveStatus('error');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void init();
    return () => {
      cancelled = true;
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
    };
  }, []);

  const persistNow = useCallback(async (recordToSave: DossierRecord) => {
    setSaveStatus('saving');
    try {
      const saved = await saveDossierRecord(recordToSave);
      setLastSavedAt(saved.updatedAt);
      setSaveStatus('saved');
    } catch (err) {
      console.error('Error al guardar en IndexedDB:', err);
      setSaveStatus('error');
    }
  }, []);

  const scheduleSave = useCallback(
    (nextRecord: DossierRecord) => {
      latestDossierRef.current = nextRecord;
      setSaveStatus('saving');
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
      }
      pendingTimerRef.current = window.setTimeout(() => {
        pendingTimerRef.current = null;
        void persistNow(latestDossierRef.current);
      }, 300);
    },
    [persistNow]
  );

  const flushSave = useCallback(async () => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    await persistNow(latestDossierRef.current);
  }, [persistNow]);

  const updateOrganizationProfile = useCallback(
    (patch: Partial<OrganizationProfile>) => {
      setDossier((prev) => {
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          organizationProfile: {
            ...prev.organizationProfile,
            ...patch,
          },
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateProjectTitle = useCallback(
    (projectTitle: string) => {
      setDossier((prev) => {
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          projectTitle,
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const updateLab01 = useCallback(
    (updater: (prev: Lab01Data) => Lab01Data) => {
      setDossier((prev) => {
        const nextLab01 = updater(prev.labs.lab01);
        const next = recalculateDossier({
          ...prev,
          updatedAt: new Date().toISOString(),
          labs: {
            ...prev.labs,
            lab01: nextLab01,
          },
        });
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const switchMode = useCallback(
    async (targetMode: 'primary' | 'demo') => {
      await flushSave();
      setIsLoading(true);
      try {
        await setActiveMode(targetMode);
        const loaded = await loadOrCreateDossier(targetMode);
        setMode(targetMode);
        setDossier(loaded);
        latestDossierRef.current = loaded;
        setLastSavedAt(loaded.updatedAt);
        setSaveStatus('saved');
      } catch (err) {
        console.error('Error al cambiar de modo:', err);
        setSaveStatus('error');
      } finally {
        setIsLoading(false);
      }
    },
    [flushSave]
  );

  const resetDemo = useCallback(async () => {
    const freshDemo = await resetDemoDossier();
    if (mode === 'demo') {
      setDossier(freshDemo);
      latestDossierRef.current = freshDemo;
      setLastSavedAt(freshDemo.updatedAt);
      setSaveStatus('saved');
    }
  }, [mode]);

  const deletePrimaryDossier = useCallback(async () => {
    if (pendingTimerRef.current !== null) {
      window.clearTimeout(pendingTimerRef.current);
      pendingTimerRef.current = null;
    }
    const fresh = await resetPrimaryDossier();
    if (mode === 'primary') {
      setDossier(fresh);
      latestDossierRef.current = fresh;
      setLastSavedAt(fresh.updatedAt);
      setSaveStatus('saved');
    }
  }, [mode]);

  const replacePrimaryWithImported = useCallback(
    async (imported: DossierRecord) => {
      if (pendingTimerRef.current !== null) {
        window.clearTimeout(pendingTimerRef.current);
        pendingTimerRef.current = null;
      }
      const normalized: DossierRecord = recalculateDossier({
        ...imported,
        id: 'primary',
      });
      const saved = await saveDossierRecord(normalized);
      await setActiveMode('primary');
      setMode('primary');
      setDossier(saved);
      latestDossierRef.current = saved;
      setLastSavedAt(saved.updatedAt);
      setSaveStatus('saved');
    },
    []
  );

  const exportCurrentDossierJson = useCallback(() => {
    const exportPayload = buildExportableJson(latestDossierRef.current);
    const jsonString = JSON.stringify(exportPayload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildDossierJsonFileName(latestDossierRef.current.organizationProfile.studentName);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const saveStatusMessage =
    saveStatus === 'saving'
      ? 'Guardando...'
      : saveStatus === 'error'
        ? 'Error al guardar.'
        : 'Guardado en este dispositivo.';

  return (
    <DossierContext.Provider
      value={{
        dossier,
        mode,
        isDemoMode: mode === 'demo',
        isLoading,
        saveStatus,
        saveStatusMessage,
        lastSavedAt,
        updateOrganizationProfile,
        updateProjectTitle,
        updateLab01,
        flushSave,
        switchMode,
        resetDemo,
        deletePrimaryDossier,
        replacePrimaryWithImported,
        exportCurrentDossierJson,
      }}
    >
      {children}
    </DossierContext.Provider>
  );
};

export function useDossier(): DossierContextValue {
  const ctx = useContext(DossierContext);
  if (!ctx) {
    throw new Error('useDossier debe usarse dentro de DossierProvider.');
  }
  return ctx;
}
