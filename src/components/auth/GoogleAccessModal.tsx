import React from 'react';
import { Cloud, X } from 'lucide-react';
import { useDossier } from '../../db/DossierContext';
import { GoogleSignInPanel } from './GoogleSignInPanel';

export const GoogleAccessModal: React.FC = () => {
  const { accessModalOpen, closeAccessModal } = useDossier();

  if (!accessModalOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="google-access-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#152B47]/55 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-xl border border-[#E2E8F0] bg-white shadow-xl my-8">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
            <h2 id="google-access-modal-title" className="text-lg font-bold text-[#152B47]">
              Acceso con Google y Sincronización Académica
            </h2>
          </div>
          <button
            type="button"
            onClick={closeAccessModal}
            aria-label="Cerrar ventana de acceso con Google"
            className="rounded-md p-1 text-[#64748B] hover:bg-[#F5F7FA]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          <GoogleSignInPanel
            compact
            onContinueLocal={closeAccessModal}
            onLoginSuccess={() => {
              closeAccessModal();
            }}
          />
        </div>
      </div>
    </div>
  );
};
