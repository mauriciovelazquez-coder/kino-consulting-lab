import React from 'react';
import { Cloud, HardDrive, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { COURSE_CONFIG } from '../config/course';
import { GoogleSignInPanel } from '../components/auth/GoogleSignInPanel';

export const AccessPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="space-y-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#DCEAF5] px-3 py-1 text-xs font-semibold text-[#152B47]">
          <span>{COURSE_CONFIG.institution}</span>
          <span aria-hidden="true">·</span>
          <span>{COURSE_CONFIG.courseName}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#152B47] flex items-center gap-2.5 pt-1">
          <Cloud className="h-7 w-7 text-[#28649B]" aria-hidden="true" />
          Acceso y Sincronización con Google Drive
        </h1>
        <p className="text-sm text-[#64748B]">
          Inicia sesión con tu cuenta de Google para respaldar automáticamente tu expediente de consultoría y tus reportes ejecutivos PDF, o continúa en modo local desde este dispositivo.
        </p>
      </header>

      <section className="executive-card p-6 lg:p-8">
        <GoogleSignInPanel
          compact
          onContinueLocal={() => navigate('/')}
          onLoginSuccess={(role) => {
            if (role === 'PROFESOR') {
              navigate('/panel-docente');
            } else {
              navigate('/');
            }
          }}
        />
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        <div className="executive-card p-5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-[#152B47] text-sm">
            <HardDrive className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            Almacenamiento en tres niveles
          </div>
          <p className="text-[#64748B] leading-relaxed">
            <strong>1. Local (IndexedDB):</strong> guarda cada cambio de inmediato incluso sin internet.{' '}
            <strong>2. Google Drive:</strong> sincroniza cada etapa, cada 60 s con cambios pendientes y al finalizar.{' '}
            <strong>3. Respaldo JSON:</strong> descarga manual disponible en todo momento.
          </p>
        </div>

        <div className="executive-card p-5 space-y-2">
          <div className="flex items-center gap-2 font-bold text-[#152B47] text-sm">
            <ShieldCheck className="h-4 w-4 text-[#16835F]" aria-hidden="true" />
            Compatibilidad con Google Classroom
          </div>
          <p className="text-[#64748B] leading-relaxed">
            El resguardo automático en Google Drive facilita el seguimiento docente continuo y la recuperación entre computadoras, manteniendo independiente la entrega formal y calificación en Google Classroom.
          </p>
        </div>
      </section>
    </div>
  );
};
