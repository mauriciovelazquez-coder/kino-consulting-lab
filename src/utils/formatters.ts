export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function sanitizeFileNamePart(raw: string, fallback = 'Estudiante'): string {
  const normalized = raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');

  return normalized || fallback;
}

export function buildPdfFileName(studentName: string): string {
  return buildLabPdfFileName(studentName, '01');
}

export function buildLabPdfFileName(studentName: string, labCode: string): string {
  const safeName = sanitizeFileNamePart(studentName, 'Estudiante');
  return `Laboratorio_${labCode}_${safeName}.pdf`;
}

export function formatCurrencyMxn(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value) || !Number.isFinite(value)) {
    return '—';
  }
  const hasDecimals = Math.abs(value - Math.round(value)) > 0.001;
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(value);
}

export function buildDossierJsonFileName(studentName: string): string {
  const safeName = sanitizeFileNamePart(studentName, 'Estudiante');
  return `Expediente_Consultoria_${safeName}.json`;
}

export function formatDateTimeEsMx(isoString: string | null | undefined): string {
  if (!isoString) return 'Sin registro';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Sin registro';
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatDateEsMx(isoString: string | null | undefined): string {
  if (!isoString) return 'Sin registro';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Sin registro';
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatNumber2(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return value.toFixed(2);
}
