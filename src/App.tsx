import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DossierProvider, useDossier } from './db/DossierContext';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { OrganizationPage } from './pages/OrganizationPage';
import { LaboratoriesPage } from './pages/LaboratoriesPage';
import { Lab01Page } from './pages/Lab01Page';
import { Lab02Page } from './pages/Lab02Page';
import { ProjectPage } from './pages/ProjectPage';
import { IndicatorsPage } from './pages/IndicatorsPage';
import { EvidencesPage } from './pages/EvidencesPage';
import { DossierPage } from './pages/DossierPage';
import { HelpPage } from './pages/HelpPage';
import { AccessPage } from './pages/AccessPage';
import { TeacherDashboardPage } from './pages/TeacherDashboardPage';

const AppRoutes: React.FC = () => {
  const { isLoading } = useDossier();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FA] text-[#152B47]">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-bold">Kino Consulting Lab</p>
          <p className="text-sm text-[#64748B]">Cargando expediente...</p>
        </div>
      </div>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/acceso" element={<AccessPage />} />
        <Route path="/panel-docente" element={<TeacherDashboardPage />} />
        <Route path="/mi-organizacion" element={<OrganizationPage />} />
        <Route path="/laboratorios" element={<LaboratoriesPage />} />
        <Route path="/laboratorios/lab-01" element={<Lab01Page />} />
        <Route path="/laboratorios/lab-02" element={<Lab02Page />} />
        <Route path="/proyecto" element={<ProjectPage />} />
        <Route path="/indicadores" element={<IndicatorsPage />} />
        <Route path="/evidencias" element={<EvidencesPage />} />
        <Route path="/expediente" element={<DossierPage />} />
        <Route path="/ayuda" element={<HelpPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};

export function App() {
  return (
    <HashRouter>
      <DossierProvider>
        <AppRoutes />
      </DossierProvider>
    </HashRouter>
  );
}

export default App;
