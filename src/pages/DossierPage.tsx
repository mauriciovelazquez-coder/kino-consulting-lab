import React, { useRef, useState } from 'react';
import {
  Archive,
  Download,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { useDossier } from '../db/DossierContext';
import { parseAndMigrateImportedJson } from '../domain/migrations';
import { getLab02FromDossier } from '../domain/lab02';
import type { DossierRecord } from '../types/dossier';
import { formatDateTimeEsMx } from '../utils/formatters';
import { ConfirmDialog } from '../components/common/ConfirmDialog';

export const DossierPage: React.FC = () => {
  const {
    dossier,
    isDemoMode,
    switchMode,
    resetDemo,
    deletePrimaryDossier,
    replacePrimaryWithImported,
    exportCurrentDossierJson,
  } = useDossier();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [previewImport, setPreviewImport] = useState<DossierRecord | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    setImportSuccess(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const rawJson: unknown = JSON.parse(text);
      const parsed = parseAndMigrateImportedJson(rawJson, 'primary');
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      setPreviewImport(parsed.dossier);
    } catch {
      setImportError(
        'No se pudo leer el archivo JSON. Verifica que sea un respaldo exportado por Kino Consulting Lab sin alteraciones de formato.'
      );
    }
  };

  const handleConfirmImport = async () => {
    if (!previewImport) return;
    await replacePrimaryWithImported(previewImport);
    setPreviewImport(null);
    setImportSuccess('Expediente importado y recalculado correctamente.');
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold text-[#152B47] flex items-center gap-2.5">
          <Archive className="h-6 w-6 text-[#28649B]" aria-hidden="true" />
          Mi expediente digital y Privacidad
        </h1>
        <p className="text-sm text-[#64748B]">
          Administra el almacenamiento en tres niveles (IndexedDB local, sincronización opcional con Google Drive y respaldos JSON), modo demostración y privacidad académica.
        </p>
      </header>

      {/* Estado del expediente actual */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">Resumen del expediente activo</h2>
            <p className="text-xs text-[#64748B]">
              Esquema de datos v{dossier.schemaVersion} · Compatible con futuras actualizaciones de laboratorios
            </p>
          </div>
          <button type="button" onClick={exportCurrentDossierJson} className="btn-primary text-xs">
            <Download className="h-4 w-4" aria-hidden="true" />
            Exportar expediente JSON
          </button>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
            <dt className="text-xs text-[#64748B]">Modo activo</dt>
            <dd className="font-semibold text-[#152B47] mt-0.5">
              {isDemoMode ? 'Modo demostración (ficticio)' : 'Expediente real del estudiante'}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
            <dt className="text-xs text-[#64748B]">Estudiante</dt>
            <dd className="font-semibold text-[#152B47] mt-0.5">
              {dossier.organizationProfile.studentName || 'Sin capturar'}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
            <dt className="text-xs text-[#64748B]">Organización</dt>
            <dd className="font-semibold text-[#152B47] mt-0.5">
              {dossier.organizationProfile.organizationName || 'Sin capturar'}
            </dd>
          </div>
          <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
            <dt className="text-xs text-[#64748B]">Última actualización</dt>
            <dd className="font-semibold text-[#152B47] mt-0.5">
              {formatDateTimeEsMx(dossier.updatedAt)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Importar expediente JSON */}
      <section className="executive-card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#152B47]">Importar expediente desde JSON</h2>
          <p className="text-sm text-[#64748B]">
            Restaura un respaldo previo o continúa en otro equipo. Antes de reemplazar tu expediente actual verás una vista previa y podrás descargar un respaldo.
          </p>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleFileChange(e)}
          className="hidden"
          aria-label="Seleccionar archivo JSON de expediente"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="btn-secondary text-sm"
        >
          <Upload className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
          Seleccionar archivo JSON para importar
        </button>

        {importError && (
          <div
            role="alert"
            className="rounded-lg border border-[#C24141]/30 bg-[#C24141]/5 p-3.5 text-sm text-[#C24141]"
          >
            {importError}
          </div>
        )}

        {importSuccess && (
          <div
            role="status"
            className="rounded-lg border border-[#16835F]/30 bg-[#16835F]/5 p-3.5 text-sm text-[#16835F]"
          >
            {importSuccess}
          </div>
        )}
      </section>

      {/* Modo demostración aislado */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <h2 className="text-lg font-bold text-[#152B47] flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#28649B]" aria-hidden="true" />
              Modo demostración (datos ficticios aislados)
            </h2>
            <p className="text-sm text-[#64748B]">
              Explora un Laboratorio 01 resuelto de principio a fin con una organización educativa ficticia. Este modo utiliza un registro separado y nunca altera ni borra tu expediente real.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            {isDemoMode ? (
              <>
                <button
                  type="button"
                  onClick={() => void resetDemo()}
                  className="btn-secondary text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Restaurar datos demo
                </button>
                <button
                  type="button"
                  onClick={() => void switchMode('primary')}
                  className="btn-primary text-xs"
                >
                  Volver a mi expediente real
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => void switchMode('demo')}
                className="btn-accent text-xs"
              >
                Activar modo demostración
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Privacidad y eliminación */}
      <section className="executive-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#152B47] flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#16835F]" aria-hidden="true" />
          Privacidad y resguardo de la información
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-[#172B4D]">
          <li>
            <strong>Modo local predeterminado:</strong> Mientras no inicies sesión con Google, tus respuestas permanecen únicamente en el almacenamiento local (IndexedDB) de este navegador y la plataforma funciona sin conexión.
          </li>
          <li>
            <strong>Sincronización académica con Google Drive:</strong> Al iniciar sesión con Google y aceptar explícitamente el aviso de privacidad, tu expediente y tus reportes PDF se almacenan de forma privada en la carpeta académica del profesor titular para seguimiento y evaluación, permitiéndote continuar desde cualquier computadora.
          </li>
          <li>
            <strong>Aislamiento y cero rastreo comercial:</strong> El modo demostración jamás se sincroniza con Google Drive. La plataforma no utiliza herramientas de publicidad, analítica comercial ni telemetría de terceros, y permanece independiente de las entregas formales en Google Classroom.
          </li>
          <li>
            <strong>Resguardo responsable:</strong> Utiliza únicamente información autorizada de tu organización (o un seudónimo). Conserva en lugar seguro los archivos PDF y JSON descargados.
          </li>
        </ul>

        <div className="border-t border-[#E2E8F0] pt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#64748B]">
            Si trabajas en una computadora compartida de aula, recuerda exportar tu JSON y limpiar el expediente local al terminar.
          </p>
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#C24141]/40 bg-[#C24141]/5 px-4 py-2 text-xs font-semibold text-[#C24141] hover:bg-[#C24141]/10 transition-colors cursor-pointer"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Eliminar expediente local
          </button>
        </div>
      </section>

      {/* Confirmación de importación con vista previa y respaldo */}
      <ConfirmDialog
        open={previewImport !== null}
        title="Vista previa antes de reemplazar tu expediente"
        description="Estás a punto de reemplazar tu expediente real local con el archivo JSON seleccionado. Todos los cálculos se recalcularán automáticamente."
        confirmLabel="Confirmar reemplazo e importar"
        onConfirm={() => void handleConfirmImport()}
        onCancel={() => setPreviewImport(null)}
      >
        {previewImport && (
          <div className="space-y-3">
            <dl className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs space-y-1.5">
              <div>
                <dt className="text-[#64748B]">Estudiante del archivo:</dt>
                <dd className="font-semibold text-[#152B47]">
                  {previewImport.organizationProfile.studentName || 'Sin nombre'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Organización:</dt>
                <dd className="font-semibold text-[#152B47]">
                  {previewImport.organizationProfile.organizationName || 'Sin organización'}
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Avance Laboratorio 01 recalculado:</dt>
                <dd className="font-semibold text-[#152B47]">
                  {previewImport.labs.lab01.calculated.progressPercent}% (
                  {previewImport.labs.lab01.completed ? 'Completado' : 'En progreso'})
                </dd>
              </div>
              <div>
                <dt className="text-[#64748B]">Avance Laboratorio 02 recalculado:</dt>
                <dd className="font-semibold text-[#152B47]">
                  {getLab02FromDossier(previewImport).calculated.progressPercent}% (
                  {getLab02FromDossier(previewImport).completed ? 'Completado' : 'En progreso'})
                </dd>
              </div>
            </dl>
            <button
              type="button"
              onClick={exportCurrentDossierJson}
              className="btn-secondary w-full text-xs"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar respaldo de mi expediente actual antes de reemplazar
            </button>
          </div>
        )}
      </ConfirmDialog>

      {/* Confirmación de eliminación */}
      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Eliminar expediente local"
        description="Esta acción borrará permanentemente tu expediente real almacenado en este navegador. Si no descargaste tu respaldo JSON, no podrás recuperar las respuestas."
        confirmLabel="Sí, eliminar expediente local"
        variant="danger"
        onConfirm={() => {
          void deletePrimaryDossier();
          setConfirmDeleteOpen(false);
        }}
        onCancel={() => setConfirmDeleteOpen(false)}
      >
        <button
          type="button"
          onClick={exportCurrentDossierJson}
          className="btn-secondary w-full text-xs"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Descargar respaldo JSON antes de eliminar
        </button>
      </ConfirmDialog>
    </div>
  );
};
