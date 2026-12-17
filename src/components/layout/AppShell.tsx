import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { GlossaryDrawer } from '../common/GlossaryDrawer';
import { BackupModal } from '../common/BackupModal';
import { GoogleAccessModal } from '../auth/GoogleAccessModal';
import { ConflictResolutionModal } from '../auth/ConflictResolutionModal';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex bg-[#F5F7FA] text-[#172B4D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-[#152B47] focus:px-4 py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Ir al contenido principal
      </a>

      <Sidebar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileMenuOpen}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div id="app-scroll-container" className="flex-1 flex flex-col min-w-0 lg:h-screen lg:overflow-y-auto">
        <Topbar
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenBackup={() => setBackupOpen(true)}
          onOpenGlossary={() => setGlossaryOpen(true)}
        />

        <main id="main-content" className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>

      <GlossaryDrawer open={glossaryOpen} onClose={() => setGlossaryOpen(false)} />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
      <GoogleAccessModal />
      <ConflictResolutionModal />
    </div>
  );
};
