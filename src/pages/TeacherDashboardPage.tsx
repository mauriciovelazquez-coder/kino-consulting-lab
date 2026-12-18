import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Cloud,
  ExternalLink,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FolderOpen,
  GraduationCap,
  Loader2,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { COURSE_CONFIG } from '../config/course';
import { useDossier } from '../db/DossierContext';
import { validateLab01Completeness } from '../domain/calculations';
import {
  getEconomicBenefitLabel,
  getLab02FromDossier,
  getPerspectiveTitle,
  UNIT2_PERSPECTIVES,
  validateLab02Completeness,
} from '../domain/lab02';
import { parseAndMigrateImportedJson } from '../domain/migrations';
import { generateLab01PdfBlob } from '../pdf/generateLab01Pdf';
import { generateLab02PdfBlob } from '../pdf/generateLab02Pdf';
import {
  fetchTeacherDashboard,
  fetchTeacherStudentDetail,
  manageTeacherAuthorizations,
  updateTeacherAuthPolicy,
} from '../services/googleCloudClient';
import type {
  AuthPolicyMode,
  TeacherDashboardData,
  TeacherStudentDetailData,
  TeacherStudentLabRow,
} from '../types/cloud';
import type { DossierRecord } from '../types/dossier';
import { formatCurrencyMxn, formatDateTimeEsMx, formatNumber2 } from '../utils/formatters';

type StudentDetailTab = 'progreso' | 'respuestas' | 'matrices' | 'indicadores' | 'historial';
type Lab02DetailTab = 'progreso' | 'reto_paradigmas' | 'unidad2' | 'valor_declaracion' | 'historial';

export const TeacherDashboardPage: React.FC = () => {
  const { authSession, isProfessor, googleConfig, isGoogleConfigured, openAccessModal } =
    useDossier();
  const navigate = useNavigate();

  const [dashboard, setDashboard] = useState<TeacherDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filtros exigidos: Estudiante, Número de laboratorio, Estado de avance
  const [studentFilter, setStudentFilter] = useState('');
  const [labFilter, setLabFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Vista detallada de un estudiante seleccionado
  const [selectedRow, setSelectedRow] = useState<TeacherStudentLabRow | null>(null);
  const [studentDetail, setStudentDetail] = useState<TeacherStudentDetailData | null>(null);
  const [parsedStudentDossier, setParsedStudentDossier] = useState<DossierRecord | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [activeDetailTab, setActiveDetailTab] = useState<StudentDetailTab>('progreso');
  const [inspectorLab, setInspectorLab] = useState<'01' | '02'>('01');
  const [activeLab02Tab, setActiveLab02Tab] = useState<Lab02DetailTab>('progreso');
  const [inlinePdfUrl, setInlinePdfUrl] = useState<string | null>(null);
  const [generatingInlinePdf, setGeneratingInlinePdf] = useState(false);

  // Gestión de correos autorizados
  const [emailsInput, setEmailsInput] = useState('');
  const [authSaving, setAuthSaving] = useState(false);
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (inlinePdfUrl) {
        URL.revokeObjectURL(inlinePdfUrl);
      }
    };
  }, [inlinePdfUrl]);

  const loadDashboard = useCallback(async () => {
    if (!authSession || !isProfessor || !isGoogleConfigured) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTeacherDashboard(googleConfig.appsScriptUrl, {
        sessionToken: authSession.sessionToken,
        idToken: authSession.idToken,
      });
      setDashboard(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No fue posible consultar el seguimiento docente.'
      );
    } finally {
      setLoading(false);
    }
  }, [authSession, googleConfig.appsScriptUrl, isGoogleConfigured, isProfessor]);

  useEffect(() => {
    if (isProfessor && isGoogleConfigured) {
      void loadDashboard();
    }
  }, [isGoogleConfigured, isProfessor, loadDashboard]);

  const handleSelectStudent = async (row: TeacherStudentLabRow) => {
    if (!authSession || !isProfessor) return;
    setSelectedRow(row);
    setStudentDetail(null);
    setParsedStudentDossier(null);
    setDetailError(null);
    setActiveDetailTab('progreso');
    setActiveLab02Tab('progreso');
    setInspectorLab(row.labNumber === '02' ? '02' : '01');
    if (inlinePdfUrl) {
      URL.revokeObjectURL(inlinePdfUrl);
      setInlinePdfUrl(null);
    }
    setDetailLoading(true);

    try {
      const detail = await fetchTeacherStudentDetail(
        googleConfig.appsScriptUrl,
        {
          sessionToken: authSession.sessionToken,
          idToken: authSession.idToken,
        },
        row.studentId
      );
      setStudentDetail(detail);
      if (detail.dossier) {
        const migrated = parseAndMigrateImportedJson(detail.dossier, 'primary');
        if (migrated.ok) {
          setParsedStudentDossier(migrated.dossier);
        }
      }
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : 'No se pudo recuperar el expediente detallado del estudiante.'
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleRenderStudentPdfInline = async () => {
    if (!parsedStudentDossier) return;
    setGeneratingInlinePdf(true);
    try {
      const blob =
        inspectorLab === '02'
          ? await generateLab02PdfBlob(parsedStudentDossier)
          : await generateLab01PdfBlob(parsedStudentDossier);
      if (inlinePdfUrl) {
        URL.revokeObjectURL(inlinePdfUrl);
      }
      setInlinePdfUrl(URL.createObjectURL(blob));
    } catch (err) {
      console.error(err);
      setDetailError('No fue posible renderizar la vista previa del reporte PDF.');
    } finally {
      setGeneratingInlinePdf(false);
    }
  };

  const handleAuthorizeBulkEmails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authSession || !isProfessor) return;
    const emails = emailsInput
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.includes('@'));
    if (emails.length === 0) return;

    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      const res = await manageTeacherAuthorizations(
        googleConfig.appsScriptUrl,
        { sessionToken: authSession.sessionToken, idToken: authSession.idToken },
        emails,
        'ACTIVO'
      );
      setEmailsInput('');
      setAuthFeedback(`Se autorizaron ${res.updatedCount} correo(s) correctamente.`);
      await loadDashboard();
    } catch (err) {
      setAuthFeedback(
        err instanceof Error ? err.message : 'Error al actualizar autorizaciones.'
      );
    } finally {
      setAuthSaving(false);
    }
  };

  const handleToggleSingleAuthorization = async (
    email: string,
    targetStatus: 'ACTIVO' | 'REVOCADO'
  ) => {
    if (!authSession || !isProfessor) return;
    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      await manageTeacherAuthorizations(
        googleConfig.appsScriptUrl,
        { sessionToken: authSession.sessionToken, idToken: authSession.idToken },
        [email],
        targetStatus
      );
      await loadDashboard();
    } catch (err) {
      setAuthFeedback(
        err instanceof Error ? err.message : 'No se pudo cambiar el estado del correo.'
      );
    } finally {
      setAuthSaving(false);
    }
  };

  const handlePolicyChange = async (mode: AuthPolicyMode) => {
    if (!authSession || !isProfessor) return;
    setAuthSaving(true);
    setAuthFeedback(null);
    try {
      await updateTeacherAuthPolicy(
        googleConfig.appsScriptUrl,
        { sessionToken: authSession.sessionToken, idToken: authSession.idToken },
        mode
      );
      await loadDashboard();
    } catch (err) {
      setAuthFeedback(
        err instanceof Error ? err.message : 'No se pudo actualizar la política.'
      );
    } finally {
      setAuthSaving(false);
    }
  };

  const filteredRows = useMemo(() => {
    if (!dashboard) return [];
    const q = studentFilter.trim().toLowerCase();
    return dashboard.rows.filter((r) => {
      const matchesStudent =
        !q ||
        r.studentName.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.organizationName.toLowerCase().includes(q);
      const matchesLab = labFilter === 'ALL' || r.labNumber === labFilter;
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      return matchesStudent && matchesLab && matchesStatus;
    });
  }, [dashboard, labFilter, statusFilter, studentFilter]);

  // Guardia de seguridad: estudiante o usuario no autenticado jamás puede ver el Panel Docente
  if (!authSession) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <section className="executive-card p-8 text-center space-y-4">
          <Lock className="h-10 w-10 text-[#152B47] mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#152B47]">PANEL DOCENTE</h1>
          <p className="text-sm text-[#64748B]">
            Esta sección es exclusiva para el profesor titular de la materia ({COURSE_CONFIG.professor}). Inicia sesión con la cuenta docente autorizada para consultar los avances y evidencias.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={openAccessModal}
              className="btn-primary text-sm font-bold"
            >
              <Cloud className="h-4 w-4" aria-hidden="true" />
              CONTINUAR CON GOOGLE
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-secondary text-sm"
            >
              Volver al inicio
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (!isProfessor) {
    return (
      <div className="max-w-2xl mx-auto py-10">
        <section
          role="alert"
          data-testid="teacher-panel-forbidden"
          className="executive-card p-8 text-center space-y-4 border-[#C24141]/30"
        >
          <Lock className="h-10 w-10 text-[#C24141] mx-auto" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-[#152B47]">Acceso restringido al profesor</h1>
          <p className="text-sm text-[#172B4D]">
            Has iniciado sesión como <strong>{authSession.user.email}</strong> (perfil{' '}
            <strong>ESTUDIANTE</strong>). El Panel Docente está reservado exclusivamente para el profesor titular autorizado desde el servidor.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="btn-primary text-sm"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Regresar a mi expediente de estudiante
            </button>
          </div>
        </section>
      </div>
    );
  }

  const metrics = dashboard?.metrics ?? {
    registeredStudents: 0,
    labsStarted: 0,
    labsCompleted: 0,
    evidencesReceived: 0,
    averageProgressPercent: 0,
    pendingActivities: 0,
  };

  return (
    <div className="space-y-6">
      {/* Encabezado del Panel Docente */}
      <header className="executive-card p-6 border-l-4 border-l-[#152B47]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#DCEAF5] px-3 py-0.5 text-xs font-bold text-[#152B47]">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Acceso docente verificado · {authSession.user.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#152B47]">PANEL DOCENTE</h1>
            <p className="text-sm text-[#64748B]">
              Seguimiento académico en tiempo real de expedientes, matrices, indicadores y evidencias PDF — {COURSE_CONFIG.courseName}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {dashboard?.links.spreadsheetUrl && (
              <a
                href={dashboard.links.spreadsheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <FileSpreadsheet className="h-4 w-4 text-[#16835F]" aria-hidden="true" />
                Abrir Google Sheets
              </a>
            )}
            {dashboard?.links.dossiersFolderUrl && (
              <a
                href={dashboard.links.dossiersFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs"
              >
                <FolderOpen className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
                Carpeta Expedientes en Drive
              </a>
            )}
            <button
              type="button"
              data-testid="teacher-refresh-btn"
              onClick={() => void loadDashboard()}
              disabled={loading}
              className="btn-primary text-xs"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              )}
              Actualizar información
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#C24141]/30 bg-[#C24141]/5 p-4 text-sm text-[#C24141] flex items-center gap-2.5"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* 6 Indicadores requeridos del Panel Docente */}
      <section aria-label="Indicadores generales de seguimiento">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Estudiantes registrados
              </span>
              <Users className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-registered-students"
              className="font-display text-2xl font-bold text-[#152B47]"
            >
              {metrics.registeredStudents}
            </p>
          </div>

          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Laboratorios iniciados
              </span>
              <Activity className="h-4 w-4 text-[#28649B]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-labs-started"
              className="font-display text-2xl font-bold text-[#152B47]"
            >
              {metrics.labsStarted}
            </p>
          </div>

          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Laboratorios completados
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#16835F]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-labs-completed"
              className="font-display text-2xl font-bold text-[#16835F]"
            >
              {metrics.labsCompleted}
            </p>
          </div>

          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Evidencias recibidas
              </span>
              <FileCheck2 className="h-4 w-4 text-[#259D9B]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-evidences-received"
              className="font-display text-2xl font-bold text-[#259D9B]"
            >
              {metrics.evidencesReceived}
            </p>
          </div>

          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Avance promedio
              </span>
              <Activity className="h-4 w-4 text-[#152B47]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-average-progress"
              className="font-display text-2xl font-bold text-[#152B47]"
            >
              {metrics.averageProgressPercent}%
            </p>
          </div>

          <div className="executive-card p-4 space-y-1">
            <div className="flex items-center justify-between text-[#64748B]">
              <span className="text-[11px] font-bold uppercase tracking-wider">
                Actividades pendientes
              </span>
              <Clock className="h-4 w-4 text-[#D97706]" aria-hidden="true" />
            </div>
            <p
              data-testid="kpi-pending-activities"
              className="font-display text-2xl font-bold text-[#D97706]"
            >
              {metrics.pendingActivities}
            </p>
          </div>
        </div>
      </section>

      {/* Filtros y Tabla Principal de Estudiantes */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <div>
            <h2 className="text-lg font-bold text-[#152B47]">
              Seguimiento por estudiante y laboratorio
            </h2>
            <p className="text-xs text-[#64748B]">
              Selecciona cualquier estudiante para inspeccionar sus respuestas, matrices, indicadores, reporte PDF e historial de entregas.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
            <div>
              <label
                htmlFor="filter-student"
                className="block text-[11px] font-bold uppercase text-[#64748B] mb-1"
              >
                Filtrar por estudiante
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B]"
                  aria-hidden="true"
                />
                <input
                  id="filter-student"
                  type="search"
                  value={studentFilter}
                  onChange={(e) => setStudentFilter(e.target.value)}
                  placeholder="Nombre, correo u organización..."
                  className="input-field pl-8 py-1.5 text-xs"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="filter-lab"
                className="block text-[11px] font-bold uppercase text-[#64748B] mb-1"
              >
                Número de laboratorio
              </label>
              <select
                id="filter-lab"
                value={labFilter}
                onChange={(e) => setLabFilter(e.target.value)}
                className="input-field py-1.5 text-xs"
              >
                <option value="ALL">Todos los laboratorios</option>
                <option value="01">Laboratorio 01</option>
                <option value="02">Laboratorio 02</option>
                <option value="03">Laboratorio 03</option>
                <option value="04">Laboratorio 04</option>
                <option value="05">Laboratorio 05</option>
                <option value="06">Laboratorio 06</option>
                <option value="07">Laboratorio 07</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="filter-status"
                className="block text-[11px] font-bold uppercase text-[#64748B] mb-1"
              >
                Estado de avance
              </label>
              <select
                id="filter-status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field py-1.5 text-xs"
              >
                <option value="ALL">Todos los estados</option>
                <option value="Completado">Completado</option>
                <option value="En progreso">En progreso</option>
                <option value="Disponible">Disponible</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table
            data-testid="teacher-students-table"
            className="w-full text-left border-collapse text-xs sm:text-sm"
          >
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                <th className="px-3.5 py-3">Estudiante</th>
                <th className="px-3.5 py-3">Organización</th>
                <th className="px-3.5 py-3">Laboratorio</th>
                <th className="px-3.5 py-3">Avance</th>
                <th className="px-3.5 py-3">Estado</th>
                <th className="px-3.5 py-3">Última actualización</th>
                <th className="px-3.5 py-3 text-right">Evidencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#64748B]">
                    {loading
                      ? 'Consultando expedientes sincronizados en Google Drive...'
                      : 'No se encontraron registros que coincidan con los filtros actuales.'}
                  </td>
                </tr>
              ) : (
                filteredRows.map((row) => {
                  const isSelected =
                    selectedRow?.studentId === row.studentId &&
                    selectedRow?.labNumber === row.labNumber;
                  return (
                    <tr
                      key={`${row.studentId}-${row.labNumber}`}
                      onClick={() => void handleSelectStudent(row)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[#DCEAF5]/55'
                          : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="px-3.5 py-3">
                        <p className="font-bold text-[#152B47]">{row.studentName}</p>
                        <p className="text-[11px] text-[#64748B]">{row.email}</p>
                      </td>
                      <td className="px-3.5 py-3 text-[#172B4D] font-medium">
                        {row.organizationName}
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap text-[#152B47]">
                        <span className="font-semibold">Lab {row.labNumber}</span>
                        <span className="block text-[11px] text-[#64748B]">
                          {row.currentStage}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 rounded-full bg-[#DCEAF5] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#259D9B]"
                              style={{ width: `${row.progressPercent}%` }}
                            />
                          </div>
                          <span className="font-display font-bold text-[#152B47] text-xs">
                            {row.progressPercent}%
                          </span>
                        </div>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            row.status === 'Completado'
                              ? 'border-[#16835F]/30 bg-[#16835F]/10 text-[#16835F]'
                              : row.status === 'En progreso'
                                ? 'border-[#28649B]/30 bg-[#28649B]/10 text-[#28649B]'
                                : 'border-[#CBD5E1] bg-[#F1F5F9] text-[#64748B]'
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="px-3.5 py-3 whitespace-nowrap text-xs text-[#64748B]">
                        {formatDateTimeEsMx(row.updatedAt)}
                      </td>
                      <td
                        className="px-3.5 py-3 whitespace-nowrap text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-2">
                          {row.pdfUrl ? (
                            <a
                              href={row.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-[#16835F]/10 border border-[#16835F]/30 px-2.5 py-1 text-xs font-bold text-[#16835F] hover:bg-[#16835F]/20"
                            >
                              PDF
                              <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                          ) : (
                            <span className="text-[11px] text-[#64748B]">Pendiente</span>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleSelectStudent(row)}
                            className="btn-secondary py-1 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                            Consultar
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inspector detallado del estudiante seleccionado */}
      {selectedRow && (
        <section
          data-testid="teacher-student-inspector"
          className="executive-card p-6 space-y-5 border-2 border-[#28649B]/35"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#28649B]">
                Expediente académico individual
              </p>
              <h2 className="text-xl font-bold text-[#152B47]">
                {selectedRow.studentName} — {selectedRow.organizationName}
              </h2>
              <p className="text-xs text-[#64748B]">
                {selectedRow.email} · Lab {selectedRow.labNumber}: {selectedRow.progressPercent}% (
                {selectedRow.status})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(() => {
                const labEvidence = studentDetail?.evidences.find(
                  (e) => e.labNumber === inspectorLab
                );
                return labEvidence?.url ? (
                  <a
                    href={labEvidence.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Abrir Laboratorio {inspectorLab}.pdf en Drive
                  </a>
                ) : null;
              })()}
              {parsedStudentDossier && (
                <button
                  type="button"
                  onClick={() => void handleRenderStudentPdfInline()}
                  disabled={generatingInlinePdf}
                  className="btn-secondary text-xs"
                >
                  {generatingInlinePdf ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-[#28649B]" aria-hidden="true" />
                  )}
                  Vista previa PDF aquí
                </button>
              )}
              {studentDetail?.studentFolderUrl && (
                <a
                  href={studentDetail.studentFolderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-xs"
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Carpeta del estudiante
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedRow(null);
                  setStudentDetail(null);
                  setParsedStudentDossier(null);
                }}
                aria-label="Cerrar detalle del estudiante"
                className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#64748B] hover:bg-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {detailLoading && (
            <div className="py-8 text-center text-sm text-[#64748B] flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-[#28649B]" />
              Recuperando respuestas, matrices e historial del estudiante...
            </div>
          )}

          {detailError && (
            <p role="alert" className="text-xs font-semibold text-[#C24141]">
              {detailError}
            </p>
          )}

          {inlinePdfUrl && (
            <div className="rounded-lg border border-[#E2E8F0] overflow-hidden">
              <div className="flex items-center justify-between bg-[#F8FAFC] px-4 py-2 border-b border-[#E2E8F0]">
                <span className="text-xs font-bold text-[#152B47]">
                  Reporte Ejecutivo PDF — {selectedRow.studentName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(inlinePdfUrl);
                    setInlinePdfUrl(null);
                  }}
                  className="text-xs font-semibold text-[#64748B] hover:text-[#152B47]"
                >
                  Cerrar visor
                </button>
              </div>
              <iframe
                title={`Reporte PDF de ${selectedRow.studentName}`}
                src={inlinePdfUrl}
                className="h-[600px] w-full border-0"
              />
            </div>
          )}

          {parsedStudentDossier && !detailLoading && (
            <div className="space-y-4">
              {/* Selector de laboratorio en el Inspector */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5">
                <span className="text-xs font-bold text-[#152B47]">
                  Laboratorio inspeccionado:
                </span>
                <div className="inline-flex rounded-lg border border-[#CBD5E1] bg-white p-0.5 text-xs">
                  {(['01', '02'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      data-testid={`inspector-lab-toggle-${code}`}
                      onClick={() => {
                        setInspectorLab(code);
                        if (inlinePdfUrl) {
                          URL.revokeObjectURL(inlinePdfUrl);
                          setInlinePdfUrl(null);
                        }
                      }}
                      className={`rounded-md px-3 py-1 font-semibold cursor-pointer ${
                        inspectorLab === code
                          ? 'bg-[#28649B] text-white'
                          : 'text-[#64748B] hover:text-[#152B47]'
                      }`}
                    >
                      Laboratorio {code}
                    </button>
                  ))}
                </div>
              </div>

              {inspectorLab === '01' ? (
                <>
                  {/* Pestañas de inspección docente Lab 01 */}
                  <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
                    {(
                      [
                        ['progreso', 'Progreso por etapas'],
                        ['respuestas', 'Respuestas y problemas'],
                        ['matrices', 'Matrices estratégicas'],
                        ['indicadores', 'Indicadores preliminares'],
                        ['historial', 'Entregas anteriores'],
                      ] as Array<[StudentDetailTab, string]>
                    ).map(([tabKey, label]) => (
                      <button
                        key={tabKey}
                        type="button"
                        onClick={() => setActiveDetailTab(tabKey)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          activeDetailTab === tabKey
                            ? 'bg-[#152B47] text-white'
                            : 'bg-[#F8FAFC] text-[#172B4D] border border-[#E2E8F0] hover:bg-[#DCEAF5]/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {activeDetailTab === 'progreso' && (
                    <StudentProgressSection dossier={parsedStudentDossier} detail={studentDetail} />
                  )}

                  {activeDetailTab === 'respuestas' && (
                    <StudentResponsesSection dossier={parsedStudentDossier} />
                  )}

                  {activeDetailTab === 'matrices' && (
                    <StudentMatricesSection dossier={parsedStudentDossier} />
                  )}

                  {activeDetailTab === 'indicadores' && (
                    <StudentIndicatorsSection dossier={parsedStudentDossier} />
                  )}

                  {activeDetailTab === 'historial' && (
                    <StudentHistorySection detail={studentDetail} />
                  )}
                </>
              ) : (
                <>
                  {/* Pestañas de inspección docente Lab 02 */}
                  <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
                    {(
                      [
                        ['progreso', 'Progreso por etapas (5)'],
                        ['reto_paradigmas', 'Reto y paradigmas'],
                        ['unidad2', 'Unidad 2 y alternativas'],
                        ['valor_declaracion', 'Valor y declaración'],
                        ['historial', 'Entregas anteriores'],
                      ] as Array<[Lab02DetailTab, string]>
                    ).map(([tabKey, label]) => (
                      <button
                        key={tabKey}
                        type="button"
                        onClick={() => setActiveLab02Tab(tabKey)}
                        className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                          activeLab02Tab === tabKey
                            ? 'bg-[#152B47] text-white'
                            : 'bg-[#F8FAFC] text-[#172B4D] border border-[#E2E8F0] hover:bg-[#DCEAF5]/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {activeLab02Tab === 'progreso' && (
                    <StudentLab02ProgressSection
                      dossier={parsedStudentDossier}
                      detail={studentDetail}
                    />
                  )}
                  {activeLab02Tab === 'reto_paradigmas' && (
                    <StudentLab02ParadigmsSection dossier={parsedStudentDossier} />
                  )}
                  {activeLab02Tab === 'unidad2' && (
                    <StudentLab02Unit2Section dossier={parsedStudentDossier} />
                  )}
                  {activeLab02Tab === 'valor_declaracion' && (
                    <StudentLab02ValueSection dossier={parsedStudentDossier} />
                  )}
                  {activeLab02Tab === 'historial' && (
                    <StudentHistorySection detail={studentDetail} />
                  )}
                </>
              )}
            </div>
          )}
        </section>
      )}

      {/* Control de autorización de correos de estudiantes */}
      <section className="executive-card p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-[#152B47] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#16835F]" aria-hidden="true" />
              Autorización de correos de estudiantes
            </h2>
            <p className="text-xs text-[#64748B]">
              Define qué estudiantes pueden sincronizar su expediente con tu carpeta privada de Google Drive.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#64748B]">Política activa:</span>
            <select
              aria-label="Política de autorización de estudiantes"
              value={dashboard?.authPolicyMode ?? 'ALLOWLIST'}
              disabled={authSaving}
              onChange={(e) => void handlePolicyChange(e.target.value as AuthPolicyMode)}
              className="input-field py-1.5 text-xs w-auto"
            >
              <option value="ALLOWLIST">
                Solo lista autorizada por el profesor (recomendado)
              </option>
              <option value="OPEN_AUTHENTICATED">
                Autorizar automáticamente cuentas Google verificadas en clase
              </option>
            </select>
          </div>
        </div>

        <form onSubmit={(e) => void handleAuthorizeBulkEmails(e)} className="space-y-3">
          <label
            htmlFor="bulk-student-emails"
            className="block text-xs font-semibold text-[#152B47]"
          >
            Agregar correos autorizados (puedes pegar una lista de Google Classroom separada por comas o saltos de línea)
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <textarea
              id="bulk-student-emails"
              rows={2}
              value={emailsInput}
              onChange={(e) => setEmailsInput(e.target.value)}
              placeholder="ejemplo.estudiante@unikino.mx, maria.lopez@gmail.com"
              className="input-field text-xs flex-1"
            />
            <button
              type="submit"
              disabled={authSaving || !emailsInput.trim()}
              className="btn-primary text-xs shrink-0 self-start sm:self-stretch"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Autorizar correos
            </button>
          </div>
          {authFeedback && (
            <p className="text-xs font-semibold text-[#16835F]">{authFeedback}</p>
          )}
        </form>

        {dashboard && dashboard.authorizations.length > 0 && (
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold uppercase text-[#64748B]">
                  <th className="px-3 py-2">Correo electrónico</th>
                  <th className="px-3 py-2">Nombre registrado</th>
                  <th className="px-3 py-2">Estado</th>
                  <th className="px-3 py-2 text-right">Acción docente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {dashboard.authorizations.map((entry) => (
                  <tr key={entry.email}>
                    <td className="px-3 py-2 font-mono text-[#152B47]">{entry.email}</td>
                    <td className="px-3 py-2 text-[#172B4D]">{entry.name || '—'}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          entry.status === 'ACTIVO'
                            ? 'bg-[#16835F]/10 text-[#16835F]'
                            : entry.status === 'PENDIENTE'
                              ? 'bg-[#D97706]/15 text-[#D97706]'
                              : 'bg-[#C24141]/10 text-[#C24141]'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {entry.status !== 'ACTIVO' ? (
                        <button
                          type="button"
                          disabled={authSaving}
                          onClick={() =>
                            void handleToggleSingleAuthorization(entry.email, 'ACTIVO')
                          }
                          className="font-bold text-[#16835F] hover:underline cursor-pointer"
                        >
                          Aprobar acceso
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={authSaving}
                          onClick={() =>
                            void handleToggleSingleAuthorization(entry.email, 'REVOCADO')
                          }
                          className="font-semibold text-[#C24141] hover:underline cursor-pointer"
                        >
                          Revocar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

const StudentProgressSection: React.FC<{
  dossier: DossierRecord;
  detail: TeacherStudentDetailData | null;
}> = ({ dossier, detail }) => {
  const lab01 = dossier.labs.lab01;
  const check = validateLab01Completeness(dossier.organizationProfile, lab01);
  const stages = [
    { num: 1, title: 'Etapa 01 — Conoce tu organización', ok: check.stage01Complete },
    { num: 2, title: 'Etapa 02 — Posición competitiva', ok: check.stage02Complete },
    { num: 3, title: 'Etapa 03 — Tendencias del entorno', ok: check.stage03Complete },
    { num: 4, title: 'Etapa 04 — Identificación de problemas', ok: check.stage04Complete },
    { num: 5, title: 'Etapa 05 — Priorización del reto', ok: check.stage05Complete },
    { num: 6, title: 'Etapa 06 — Reto de consultoría', ok: check.stage06Complete },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {stages.map((s) => (
          <div
            key={s.num}
            className={`rounded-lg border p-3 text-xs flex items-center justify-between ${
              s.ok
                ? 'border-[#16835F]/30 bg-[#16835F]/5 text-[#152B47]'
                : 'border-[#D97706]/35 bg-[#D97706]/5 text-[#152B47]'
            }`}
          >
            <span className="font-semibold">{s.title}</span>
            {s.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#16835F] shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-[#D97706] shrink-0" />
            )}
          </div>
        ))}
      </div>

      {detail && detail.evidences.length > 0 && (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2 text-xs">
          <p className="font-bold text-[#152B47]">Reportes PDF almacenados en Drive:</p>
          <ul className="space-y-1.5">
            {detail.evidences.map((ev) => (
              <li key={ev.fileId} className="flex items-center justify-between">
                <span>
                  <strong>{ev.fileName}</strong> · Actualizado:{' '}
                  {formatDateTimeEsMx(ev.updatedAt)}
                </span>
                <a
                  href={ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#28649B] hover:underline inline-flex items-center gap-1"
                >
                  Abrir PDF <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const StudentResponsesSection: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const org = dossier.organizationProfile;
  const lab01 = dossier.labs.lab01;

  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#152B47]">Perfil de la organización</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <p>
            <strong>Sector:</strong> {org.sector || '—'} ({org.organizationType || '—'})
          </p>
          <p>
            <strong>Colaboradores / Ubicación:</strong> {org.collaboratorsRange || '—'} ·{' '}
            {[org.city, org.state].filter(Boolean).join(', ') || '—'}
          </p>
          <p>
            <strong>Productos o servicios:</strong> {org.productsServices || '—'}
          </p>
          <p>
            <strong>Clientes / Competidores:</strong> {org.customersUsers || '—'} /{' '}
            {org.competitors || '—'}
          </p>
        </div>
        <p className="pt-1 border-t border-[#E2E8F0]">
          <strong>Propuesta de valor:</strong> {org.valueProposal || '—'}
        </p>
      </div>

      <div className="space-y-2.5">
        <h3 className="font-bold text-sm text-[#152B47]">
          Tres problemas organizacionales identificados (Etapa 04)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {lab01.stage04.problems.map((prob, i) => (
            <div
              key={prob.id}
              className="rounded-lg border border-[#E2E8F0] p-3.5 space-y-1.5 bg-white"
            >
              <p className="font-bold text-[#152B47]">
                Problema {i + 1}: {prob.name || 'Sin título'}
              </p>
              <p>
                <strong>Descripción:</strong> {prob.description || '—'}
              </p>
              <p>
                <strong>Síntoma observable:</strong> {prob.symptom || '—'}
              </p>
              <p>
                <strong>Posible causa:</strong> {prob.possibleCause || '—'}
              </p>
              <p>
                <strong>Consecuencia:</strong> {prob.consequence || '—'}
              </p>
              <p>
                <strong>Evidencia ({prob.evidenceStatus}):</strong> {prob.evidence || '—'}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#152B47]">
          Planteamiento ejecutivo y reflexión final (Etapa 06)
        </h3>
        <p className="leading-relaxed">
          <strong>Planteamiento ejecutivo:</strong>{' '}
          {lab01.stage06.executiveStatement || '—'}
        </p>
        <p>
          <strong>Aprendizaje sobre competitividad:</strong>{' '}
          {lab01.stage06.reflectionLearning || '—'}
        </p>
        <p>
          <strong>Información pendiente de obtener:</strong>{' '}
          {lab01.stage06.reflectionPendingInfo || '—'}
        </p>
      </div>
    </div>
  );
};

const StudentMatricesSection: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const lab01 = dossier.labs.lab01;
  const pos = lab01.calculated.positioning;
  const trends = lab01.calculated.trends.sortedItems;
  const prio = lab01.calculated.prioritization.rows;

  return (
    <div className="space-y-5 text-xs">
      {/* Matriz 1: Productividad vs Competitividad */}
      <div className="rounded-lg border border-[#E2E8F0] p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#152B47]">
          1. Matriz de Posicionamiento Competitivo (Etapa 02)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F8FAFC] p-3 rounded-lg">
          <div>
            <span className="text-[#64748B]">Productividad promedio:</span>
            <p className="font-display text-base font-bold text-[#152B47]">
              {formatNumber2(pos.productivityAverage)} / 5.00
            </p>
          </div>
          <div>
            <span className="text-[#64748B]">Competitividad promedio:</span>
            <p className="font-display text-base font-bold text-[#28649B]">
              {formatNumber2(pos.competitivenessAverage)} / 5.00
            </p>
          </div>
          <div>
            <span className="text-[#64748B]">Cuadrante estratégico (corte 3.5):</span>
            <p className="font-bold text-[#152B47]">{pos.quadrant ?? 'Pendiente'}</p>
          </div>
        </div>
        <p>
          <strong>Justificación Productividad:</strong>{' '}
          {lab01.stage02.productivityJustification || '—'}
        </p>
        <p>
          <strong>Justificación Competitividad:</strong>{' '}
          {lab01.stage02.competitivenessJustification || '—'}
        </p>
      </div>

      {/* Matriz 2: Tendencias del entorno */}
      <div className="rounded-lg border border-[#E2E8F0] p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#152B47]">
          2. Matriz de Impacto y Probabilidad de Tendencias (Etapa 03)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
                <th className="px-2.5 py-2">Tendencia</th>
                <th className="px-2.5 py-2">Impacto</th>
                <th className="px-2.5 py-2">Probabilidad</th>
                <th className="px-2.5 py-2">Exposición</th>
                <th className="px-2.5 py-2">Clasificación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {trends.map((t) => (
                <tr key={t.id}>
                  <td className="px-2.5 py-1.5 font-semibold text-[#152B47]">{t.name}</td>
                  <td className="px-2.5 py-1.5">{t.impact ?? '—'}</td>
                  <td className="px-2.5 py-1.5">{t.probability ?? '—'}</td>
                  <td className="px-2.5 py-1.5 font-bold">
                    {t.exposure !== null ? `${t.exposure} (${t.exposureLevel})` : '—'}
                  </td>
                  <td className="px-2.5 py-1.5 capitalize">{t.classification ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="pt-1">
          <strong>Análisis de impacto en la organización:</strong>{' '}
          {lab01.stage03.impactExplanation || '—'}
        </p>
      </div>

      {/* Matriz 3: Priorización ponderada */}
      <div className="rounded-lg border border-[#E2E8F0] p-4 space-y-2">
        <h3 className="font-bold text-sm text-[#152B47]">
          3. Matriz Ponderada de Priorización del Reto (Etapa 05)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
                <th className="px-2.5 py-2">Ranking</th>
                <th className="px-2.5 py-2">Problema</th>
                <th className="px-2.5 py-2">Comp. (30%)</th>
                <th className="px-2.5 py-2">Econ. (25%)</th>
                <th className="px-2.5 py-2">Urg. (15%)</th>
                <th className="px-2.5 py-2">Viab. (15%)</th>
                <th className="px-2.5 py-2">Info. (15%)</th>
                <th className="px-2.5 py-2 text-right">Ponderado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {prio.map((row) => {
                const chosen = lab01.stage05.selectedProblemId === row.problemId;
                return (
                  <tr
                    key={row.problemId}
                    className={chosen ? 'bg-[#16835F]/10 font-semibold' : ''}
                  >
                    <td className="px-2.5 py-1.5">#{row.rank ?? '—'}</td>
                    <td className="px-2.5 py-1.5 text-[#152B47]">
                      {row.problemName || row.problemId}{' '}
                      {chosen && (
                        <span className="ml-1 rounded bg-[#16835F] px-1.5 py-0.5 text-[10px] text-white">
                          Seleccionado
                        </span>
                      )}
                    </td>
                    <td className="px-2.5 py-1.5">{row.scores.competitiveness ?? '—'}</td>
                    <td className="px-2.5 py-1.5">{row.scores.economic ?? '—'}</td>
                    <td className="px-2.5 py-1.5">{row.scores.urgency ?? '—'}</td>
                    <td className="px-2.5 py-1.5">{row.scores.feasibility ?? '—'}</td>
                    <td className="px-2.5 py-1.5">{row.scores.information ?? '—'}</td>
                    <td className="px-2.5 py-1.5 text-right font-display font-bold">
                      {formatNumber2(row.weightedScore)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="pt-1">
          <strong>Justificación de la selección:</strong>{' '}
          {lab01.stage05.selectionJustification || '—'}
        </p>
      </div>
    </div>
  );
};

const StudentIndicatorsSection: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const indicators = dossier.labs.lab01.stage06.indicators;
  const gaps = dossier.labs.lab01.calculated.indicatorGaps;

  return (
    <div className="overflow-x-auto text-xs">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
            <th className="px-3 py-2">Indicador y fórmula</th>
            <th className="px-3 py-2">Línea base</th>
            <th className="px-3 py-2">Meta</th>
            <th className="px-3 py-2">Brecha calculada</th>
            <th className="px-3 py-2">Fuente / Frecuencia / Responsable</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {indicators.map((ind, idx) => {
            const gap = gaps[idx];
            return (
              <tr key={ind.id}>
                <td className="px-3 py-2.5">
                  <p className="font-bold text-[#152B47]">{ind.name || `Indicador ${idx + 1}`}</p>
                  <p className="text-[#64748B]">{ind.formula || '—'}</p>
                </td>
                <td className="px-3 py-2.5">
                  {ind.isCurrentValuePending
                    ? `Pendiente (${ind.howToObtain || 'por definir'})`
                    : ind.currentValue !== null
                      ? `${ind.currentValue} ${ind.unit}`
                      : '—'}
                </td>
                <td className="px-3 py-2.5">
                  {ind.direction === 'mantener_intervalo'
                    ? `${ind.targetMin ?? '—'} a ${ind.targetMax ?? '—'} ${ind.unit}`
                    : ind.targetValue !== null
                      ? `${ind.targetValue} ${ind.unit}`
                      : '—'}
                </td>
                <td className="px-3 py-2.5 font-semibold text-[#152B47]">
                  {gap?.label || '—'}
                </td>
                <td className="px-3 py-2.5 text-[#64748B]">
                  {ind.source || '—'} · {ind.frequency || '—'} · {ind.responsible || '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

const StudentHistorySection: React.FC<{ detail: TeacherStudentDetailData | null }> = ({
  detail,
}) => {
  const deliveries = detail?.previousDeliveries ?? [];
  if (deliveries.length === 0) {
    return (
      <p className="text-xs text-[#64748B] py-4">
        Aún no existen entregas históricas registradas en la subcarpeta{' '}
        <em>Historial de versiones</em> de este estudiante.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto text-xs">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
            <th className="px-3 py-2">Archivo en Historial de versiones</th>
            <th className="px-3 py-2">Fecha y hora</th>
            <th className="px-3 py-2 text-right">Consulta</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {deliveries.map((item) => (
            <tr key={item.fileId}>
              <td className="px-3 py-2 font-medium text-[#152B47]">{item.fileName}</td>
              <td className="px-3 py-2 text-[#64748B]">
                {formatDateTimeEsMx(item.updatedAt)}
              </td>
              <td className="px-3 py-2 text-right">
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#28649B] hover:underline inline-flex items-center gap-1"
                >
                  Abrir en Drive <ExternalLink className="h-3 w-3" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

/* ==================== SECCIONES DOCENTES LABORATORIO 02 ==================== */

const StudentLab02ProgressSection: React.FC<{
  dossier: DossierRecord;
  detail: TeacherStudentDetailData | null;
}> = ({ dossier, detail }) => {
  const lab02 = getLab02FromDossier(dossier);
  const check = validateLab02Completeness(dossier.organizationProfile, lab02);
  const stages = [
    { num: 1, title: 'Etapa 01 — El reto competitivo', ok: check.stage01Complete },
    { num: 2, title: 'Etapa 02 — Identificación de paradigmas', ok: check.stage02Complete },
    { num: 3, title: 'Etapa 03 — Nuevos paradigmas (Unidad 2)', ok: check.stage03Complete },
    { num: 4, title: 'Etapa 04 — Estimación del valor potencial', ok: check.stage04Complete },
    { num: 5, title: 'Etapa 05 — Oportunidad de consultoría', ok: check.stage05Complete },
  ];
  const lab02Evidence = detail?.evidences.find((e) => e.labId === 'lab-02');

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[#28649B]/30 bg-[#DCEAF5]/30 p-3 text-xs text-[#152B47]">
        <strong>Criterio de evaluación:</strong> Entrega completa / no entrega (5%). Avance Lab 02:{' '}
        <strong>{lab02.calculated.progressPercent}%</strong>{' '}
        {lab02.completed ? '· Finalizado' : '· En progreso'}.
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {stages.map((s) => (
          <div
            key={s.num}
            className={`rounded-lg border p-3 text-xs flex items-center justify-between ${
              s.ok
                ? 'border-[#16835F]/30 bg-[#16835F]/5 text-[#152B47]'
                : 'border-[#D97706]/35 bg-[#D97706]/5 text-[#152B47]'
            }`}
          >
            <span className="font-semibold">{s.title}</span>
            {s.ok ? (
              <CheckCircle2 className="h-4 w-4 text-[#16835F] shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-[#D97706] shrink-0" />
            )}
          </div>
        ))}
      </div>
      {lab02Evidence && (
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs flex items-center justify-between">
          <span>
            <strong>{lab02Evidence.fileName}</strong> · Actualizado:{' '}
            {formatDateTimeEsMx(lab02Evidence.updatedAt)}
          </span>
          <a
            href={lab02Evidence.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#28649B] hover:underline inline-flex items-center gap-1"
          >
            Abrir PDF <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
};

const StudentLab02ParadigmsSection: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const lab02 = getLab02FromDossier(dossier);
  return (
    <div className="space-y-4 text-xs">
      <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-1.5">
        <h3 className="font-bold text-sm text-[#152B47]">Reto competitivo (Etapa 01)</h3>
        <p>
          <strong>Empresa / Área:</strong> {lab02.stage01.companyName || '—'} ·{' '}
          {lab02.stage01.interventionArea || '—'}
        </p>
        <p>
          <strong>Necesidad:</strong> {lab02.stage01.identifiedNeed || '—'}
        </p>
        <p>
          <strong>Atributos competitivos:</strong>{' '}
          {lab02.stage01.competitiveAttributes.join(', ') || '—'}
        </p>
        <p>
          <strong>Impacto en lo que valoran los clientes:</strong>{' '}
          {lab02.stage01.problemImpactOnCustomerValue || '—'}
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
              <th className="px-3 py-2">Paradigma actual</th>
              <th className="px-3 py-2">Clasificación</th>
              <th className="px-3 py-2">¿Por qué existe?</th>
              <th className="px-3 py-2">Consecuencia</th>
              <th className="px-3 py-2">Evidencia / Comprobación</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {lab02.stage02.paradigms.map((p, idx) => (
              <tr key={p.id}>
                <td className="px-3 py-2 font-semibold text-[#152B47]">
                  P{idx + 1}: {p.currentParadigm || '—'}
                </td>
                <td className="px-3 py-2 whitespace-nowrap">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      p.evidenceClassification === 'hecho_comprobado'
                        ? 'bg-[#16835F]/10 text-[#16835F]'
                        : 'bg-[#D97706]/10 text-[#D97706]'
                    }`}
                  >
                    {p.evidenceClassification === 'hecho_comprobado'
                      ? 'Hecho comprobado'
                      : 'Supuesto pendiente'}
                  </span>
                </td>
                <td className="px-3 py-2">{p.whyItExists || '—'}</td>
                <td className="px-3 py-2">{p.competitiveConsequence || '—'}</td>
                <td className="px-3 py-2">
                  <p>{p.availableEvidence || '—'}</p>
                  <p className="text-[#64748B] mt-0.5">Verificar: {p.howToVerify || '—'}</p>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentLab02Unit2Section: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const lab02 = getLab02FromDossier(dossier);
  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {UNIT2_PERSPECTIVES.map((meta) => {
          const item = lab02.stage03.perspectives.find((p) => p.id === meta.id);
          return (
            <div key={meta.id} className="rounded-lg border border-[#E2E8F0] p-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-bold text-[#152B47]">
                  {meta.number}. {meta.title}
                </p>
                {item?.notApplicable && (
                  <span className="rounded bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-bold text-[#64748B]">
                    No aplicable
                  </span>
                )}
              </div>
              <p className="text-[#172B4D]">
                {item?.notApplicable
                  ? `Justificación: ${item.notApplicableJustification || '—'}`
                  : item?.opportunity || '—'}
              </p>
            </div>
          );
        })}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-bold text-[#64748B]">
              <th className="px-3 py-2">Alternativa prioritaria</th>
              <th className="px-3 py-2">Paradigma que transforma</th>
              <th className="px-3 py-2">Atributo</th>
              <th className="px-3 py-2">Beneficio potencial</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {lab02.stage03.priorityAlternatives.map((alt, idx) => (
              <tr key={alt.id}>
                <td className="px-3 py-2 font-semibold text-[#152B47]">
                  {idx + 1}. {alt.alternative || '—'}
                  {alt.sourcePerspectiveId && (
                    <span className="block text-[10px] text-[#64748B]">
                      {getPerspectiveTitle(alt.sourcePerspectiveId)}
                    </span>
                  )}
                </td>
                <td className="px-3 py-2">{alt.paradigmTransformed || '—'}</td>
                <td className="px-3 py-2 font-bold text-[#28649B]">
                  {alt.competitiveAttribute || '—'}
                </td>
                <td className="px-3 py-2">{alt.potentialBenefit || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const StudentLab02ValueSection: React.FC<{ dossier: DossierRecord }> = ({ dossier }) => {
  const lab02 = getLab02FromDossier(dossier);
  const s4 = lab02.stage04;
  const s5 = lab02.stage05;
  const econ = lab02.calculated.economicValue;

  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="font-bold text-[#152B47]">Valor para el cliente</p>
          <p className="mt-1">{s4.customerValue || '—'}</p>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="font-bold text-[#152B47]">Valor competitivo</p>
          <p className="mt-1">{s4.competitiveValue || '—'}</p>
        </div>
        <div className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3">
          <p className="font-bold text-[#152B47]">Valor económico</p>
          <p className="mt-1">{s4.economicValueDescription || '—'}</p>
        </div>
      </div>

      <div className="rounded-lg border border-[#28649B]/30 bg-[#F5F9FC] p-4 space-y-2">
        <p className="font-bold text-[#152B47]">
          Calculadora económica ({getEconomicBenefitLabel(s4.benefitType)})
        </p>
        <p>
          <strong>Indicador:</strong> {s4.indicatorName || '—'} ·{' '}
          <strong>Fecha estimada:</strong> {s4.targetDate || '—'}
        </p>
        <p className="font-semibold text-[#16835F]">
          {econ.status === 'calculated'
            ? `Valor económico potencial: ${formatCurrencyMxn(econ.totalPotentialValue)} (${formatCurrencyMxn(econ.valuePerPeriod)} / periodo × ${s4.periodCount} ${s4.periodUnit})`
            : econ.summaryLabel}
        </p>
        <p className="text-[#64748B]">
          <strong>Supuestos pendientes:</strong> {s4.pendingAssumptions || '—'}
        </p>
      </div>

      <div className="rounded-lg border border-[#E2E8F0] p-4 space-y-2">
        <p className="font-bold text-sm text-[#152B47]">
          Declaración ejecutiva de oportunidad (Etapa 05)
        </p>
        <p className="leading-relaxed font-medium text-[#152B47]">
          {s5.executiveOpportunityStatement || '—'}
        </p>
        <p>
          <strong>Información a validar con el cliente:</strong>{' '}
          {s5.infoToValidateWithClient || '—'}
        </p>
        <p>
          <strong>Aspectos para la propuesta:</strong> {s5.aspectsForProposal || '—'}
        </p>
        <p>
          <strong>Responsabilidad profesional:</strong> {s5.professionalResponsibility || '—'}
        </p>
      </div>
    </div>
  );
};
