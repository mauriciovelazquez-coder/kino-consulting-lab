/**
 * Kino Consulting Lab - Backend
 * Archivo: Config.gs
 * Configuración institucional, constantes de carpetas y propiedades del servicio.
 */

var KINO_CONFIG = {
  SERVICE_NAME: 'Kino Consulting Lab - Backend',
  SERVICE_VERSION: '1.2.0',
  PROFESSOR_NAME: 'MC Carlos Mauricio Velázquez Camargo',
  PROFESSOR_EMAIL: 'mauriciovelazquez@espacio3i.com',
  PARENT_COURSE_FOLDER_ID: '1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf',
  ROOT_APP_FOLDER_NAME: 'Kino Consulting Lab',
  SUBFOLDERS: {
    DATABASE: 'Base de datos de laboratorios',
    TRACKING: 'Seguimiento académico',
    DOSSIERS: 'Expedientes',
    VERSIONS: 'Historial de versiones'
  },
  TRACKING_SPREADSHEET_NAME: 'Seguimiento académico - Kino Consulting Lab',
  STUDENT_INDEX_FILENAME: 'indice_estudiantes.json',
  DOSSIER_JSON_FILENAME: 'Expediente de consultoría.json',
  SHEETS: {
    STUDENTS: 'ESTUDIANTES',
    LABS: 'LABORATORIOS',
    INDICATORS: 'INDICADORES',
    LAB01_RESULTS: 'RESULTADOS LABORATORIO 01',
    LAB02_RESULTS: 'RESULTADOS LABORATORIO 02',
    AUTHORIZATIONS: 'AUTORIZACIONES'
  },
  ALLOWED_ORIGINS: [
    'https://mauriciovelazquez-coder.github.io',
    'http://localhost:5173',
    'http://127.0.0.1:4173'
  ],
  SESSION_TTL_MS: 8 * 60 * 60 * 1000, // 8 horas para cubrir jornadas académicas completas
  VERSION_SNAPSHOT_MIN_INTERVAL_MS: 10 * 60 * 1000 // Evita duplicados excesivos en Historial de versiones
};

var LAB_CATALOG = {
  'lab-01': { number: '01', name: 'Identificación de un reto de competitividad organizacional', pdfName: 'Laboratorio 01.pdf' },
  'lab-02': { number: '02', name: 'Transformación de paradigmas y generación de valor competitivo', pdfName: 'Laboratorio 02.pdf' },
  'lab-03': { number: '03', name: 'Nuevos conceptos del trabajo', pdfName: 'Laboratorio 03.pdf' },
  'lab-04': { number: '04', name: 'Procesos de negocio', pdfName: 'Laboratorio 04.pdf' },
  'lab-05': { number: '05', name: 'Consultoría y cambio organizacional', pdfName: 'Laboratorio 05.pdf' },
  'lab-06': { number: '06', name: 'Posicionamiento y aprendizaje continuo', pdfName: 'Laboratorio 06.pdf' },
  'lab-07': { number: '07', name: 'Evaluación de resultados de la intervención', pdfName: 'Laboratorio 07.pdf' }
};

/**
 * Obtiene las propiedades privadas del script (nunca expuestas en GitHub ni en el frontend).
 */
function getScriptProps_() {
  return PropertiesService.getScriptProperties();
}

/**
 * Obtiene el OAuth Client ID público configurado para validar la audiencia (`aud`) de los tokens de Google.
 */
function getConfiguredGoogleClientId_() {
  var val = getScriptProps_().getProperty('GOOGLE_CLIENT_ID');
  return val ? String(val).trim() : '';
}

/**
 * Política de autorización de estudiantes:
 * - 'ALLOWLIST' (predeterminado): solo correos autorizados explícitamente por el profesor pueden sincronizar.
 * - 'OPEN_AUTHENTICATED': cualquier cuenta de Google verificada que acepte el aviso queda autorizada automáticamente (a menos que haya sido revocada).
 */
function getAuthPolicyMode_() {
  var mode = getScriptProps_().getProperty('AUTH_POLICY_MODE');
  return mode === 'OPEN_AUTHENTICATED' ? 'OPEN_AUTHENTICATED' : 'ALLOWLIST';
}

function setAuthPolicyMode_(mode) {
  var normalized = mode === 'OPEN_AUTHENTICATED' ? 'OPEN_AUTHENTICATED' : 'ALLOWLIST';
  getScriptProps_().setProperty('AUTH_POLICY_MODE', normalized);
  return normalized;
}

/**
 * Obtiene o genera un secreto criptográfico de 256 bits exclusivo del servidor para firmar sesiones temporales.
 */
function getOrCreateSessionSecret_() {
  var props = getScriptProps_();
  var existing = props.getProperty('SESSION_HMAC_SECRET');
  if (existing && existing.length >= 32) {
    return existing;
  }
  var secret = Utilities.getUuid() + '-' + Utilities.getUuid() + '-' + new Date().getTime();
  props.setProperty('SESSION_HMAC_SECRET', secret);
  return secret;
}

/**
 * Crea un error estructurado con código semántico para que el frontend distinga expiración, permisos o validación.
 */
function createServiceError_(errorCode, message) {
  var err = new Error(message);
  err.errorCode = errorCode;
  return err;
}
