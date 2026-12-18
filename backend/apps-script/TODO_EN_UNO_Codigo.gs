/**
 * ============================================================================
 * KINO CONSULTING LAB - BACKEND (ARCHIVO ÚNICO LISTO PARA PEGAR EN Código.gs)
 * ============================================================================
 * INSTRUCCIONES RÁPIDAS:
 * 1. Verifica que PEGA_AQUI_TU_GOOGLE_CLIENT_ID conserve tu Client ID abajo.
 * 2. Arriba selecciona la función "inicializarKinoConsultingLab" y pulsa Ejecutar
 *    (esto creará la nueva pestaña "RESULTADOS LABORATORIO 02" sin borrar datos).
 * 3. Haz clic en Implementar -> Administrar implementaciones -> Editar (lápiz) ->
 *    Versión: Nueva versión -> Implementar (mantiene intacta la URL /exec).
 */

var PEGA_AQUI_TU_GOOGLE_CLIENT_ID = "302943662129-b8qup9vcl0ogenbscktr9uubbq2rkr90.apps.googleusercontent.com";

// ==================== Config.gs ====================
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
  var fromTop = typeof PEGA_AQUI_TU_GOOGLE_CLIENT_ID === 'string' ? PEGA_AQUI_TU_GOOGLE_CLIENT_ID.trim() : '';
  if (fromTop) return fromTop;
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


// ==================== Auth.gs ====================
/**
 * Kino Consulting Lab - Backend
 * Archivo: Auth.gs
 * Verificación criptográfica de Google ID Tokens, emisión de sesión temporal HMAC y control de autorización docente/estudiantil.
 */

/**
 * Verifica que la implementación Web App esté ejecutándose bajo la cuenta oficial del profesor.
 */
function assertDeployerIsProfessor_() {
  var effectiveEmail = String(Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  if (effectiveEmail && effectiveEmail !== KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase()) {
    throw createServiceError_(
      'INVALID_DEPLOYER',
      'El backend debe ejecutarse exclusivamente bajo la cuenta autorizada del profesor (' + KINO_CONFIG.PROFESSOR_EMAIL + ').'
    );
  }
}

/**
 * Verifica un Google ID Token (JWT emitido por Google Identity Services) directamente contra el endpoint oficial de Google OAuth2.
 */
function verifyGoogleIdToken_(idToken) {
  if (!idToken || typeof idToken !== 'string' || idToken.length < 40) {
    throw createServiceError_('AUTH_REQUIRED', 'No se proporcionó una credencial válida de Google.');
  }

  var expectedClientId = getConfiguredGoogleClientId_();
  if (!expectedClientId) {
    throw createServiceError_(
      'BACKEND_MISCONFIGURED',
      'Falta configurar la propiedad GOOGLE_CLIENT_ID en Google Apps Script. Consulta CONFIGURACION_GOOGLE.md.'
    );
  }

  var url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
  var response = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });

  var status = response.getResponseCode();
  if (status !== 200) {
    throw createServiceError_('AUTH_EXPIRED', 'La sesión de Google expiró o el token no es válido. Inicia sesión nuevamente.');
  }

  var payload = JSON.parse(response.getContentText());
  var iss = String(payload.iss || '');
  if (iss !== 'accounts.google.com' && iss !== 'https://accounts.google.com') {
    throw createServiceError_('AUTH_INVALID_ISSUER', 'Emisor del token OAuth no reconocido.');
  }

  if (String(payload.aud || '').trim() !== expectedClientId) {
    throw createServiceError_(
      'AUTH_AUDIENCE_MISMATCH',
      'El Client ID del token no coincide con GOOGLE_CLIENT_ID configurado en el servidor.'
    );
  }

  var emailVerified = payload.email_verified === true || String(payload.email_verified).toLowerCase() === 'true';
  var email = String(payload.email || '').toLowerCase().trim();
  var sub = String(payload.sub || '').trim();
  if (!emailVerified || !email || !sub) {
    throw createServiceError_('AUTH_UNVERIFIED_EMAIL', 'La cuenta de Google no cuenta con correo verificado.');
  }

  var expSeconds = Number(payload.exp || 0);
  var nowSeconds = Math.floor(new Date().getTime() / 1000);
  if (expSeconds <= nowSeconds) {
    throw createServiceError_('AUTH_EXPIRED', 'La credencial de Google ha expirado. Vuelve a iniciar sesión.');
  }

  var name = String(payload.name || email.split('@')[0] || 'Estudiante').trim();
  var picture = String(payload.picture || '').trim();
  var role = email === KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase() ? 'PROFESOR' : 'ESTUDIANTE';

  return {
    sub: sub,
    email: email,
    name: name,
    picture: picture,
    role: role
  };
}

/**
 * Codifica bytes o texto en Base64 URL-safe sin relleno.
 */
function base64UrlEncodeBytes_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function base64UrlEncodeText_(text) {
  return base64UrlEncodeBytes_(Utilities.newBlob(text, 'text/plain').getBytes());
}

function base64UrlDecodeText_(encoded) {
  var padded = encoded;
  while (padded.length % 4 !== 0) {
    padded += '=';
  }
  var bytes = Utilities.base64DecodeWebSafe(padded);
  return Utilities.newBlob(bytes).getDataAsString('UTF-8');
}

/**
 * Emite un token de sesión temporal firmado con HMAC-SHA256 usando el secreto privado del servidor.
 */
function issueServerSessionToken_(verifiedUser) {
  var now = new Date().getTime();
  var expiresAt = now + KINO_CONFIG.SESSION_TTL_MS;
  var claims = {
    sub: verifiedUser.sub,
    email: verifiedUser.email,
    name: verifiedUser.name,
    picture: verifiedUser.picture || '',
    iat: now,
    exp: expiresAt
  };
  var encodedClaims = base64UrlEncodeText_(JSON.stringify(claims));
  var signatureBytes = Utilities.computeHmacSha256Signature(encodedClaims, getOrCreateSessionSecret_());
  var encodedSig = base64UrlEncodeBytes_(signatureBytes);
  return {
    token: encodedClaims + '.' + encodedSig,
    expiresAt: new Date(expiresAt).toISOString()
  };
}

/**
 * Valida un token de sesión temporal firmado por el servidor y recalcula el rol dinámicamente.
 */
function verifyServerSessionToken_(sessionToken) {
  if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.indexOf('.') === -1) {
    throw createServiceError_('AUTH_REQUIRED', 'Sesión no iniciada.');
  }

  var parts = sessionToken.split('.');
  if (parts.length !== 2) {
    throw createServiceError_('AUTH_EXPIRED', 'Formato de sesión inválido.');
  }

  var encodedClaims = parts[0];
  var providedSig = parts[1];
  var expectedSigBytes = Utilities.computeHmacSha256Signature(encodedClaims, getOrCreateSessionSecret_());
  var expectedSig = base64UrlEncodeBytes_(expectedSigBytes);

  if (!constantTimeEquals_(providedSig, expectedSig)) {
    throw createServiceError_('AUTH_EXPIRED', 'Firma de sesión inválida o revocada. Vuelve a iniciar sesión.');
  }

  var claims = JSON.parse(base64UrlDecodeText_(encodedClaims));
  var now = new Date().getTime();
  if (!claims || !claims.exp || Number(claims.exp) <= now) {
    throw createServiceError_('AUTH_EXPIRED', 'Es necesario volver a iniciar sesión.');
  }

  var email = String(claims.email || '').toLowerCase().trim();
  var sub = String(claims.sub || '').trim();
  if (!email || !sub) {
    throw createServiceError_('AUTH_EXPIRED', 'Datos de sesión incompletos.');
  }

  var role = email === KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase() ? 'PROFESOR' : 'ESTUDIANTE';
  return {
    sub: sub,
    email: email,
    name: String(claims.name || email.split('@')[0]).trim(),
    picture: String(claims.picture || '').trim(),
    role: role
  };
}

/**
 * Comparación en tiempo constante para evitar ataques de temporización sobre firmas HMAC.
 */
function constantTimeEquals_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Autentica una solicitud entrante mediante `idToken` de Google o `sessionToken` emitido por este backend,
 * y verifica la autorización del usuario en la hoja `AUTORIZACIONES`.
 */
function authenticateAndAuthorize_(reqBody, allowPendingStudentForLogin) {
  assertDeployerIsProfessor_();

  var verifiedUser = null;
  var freshSession = null;

  if (reqBody && reqBody.idToken) {
    verifiedUser = verifyGoogleIdToken_(String(reqBody.idToken));
    freshSession = issueServerSessionToken_(verifiedUser);
  } else if (reqBody && reqBody.sessionToken) {
    verifiedUser = verifyServerSessionToken_(String(reqBody.sessionToken));
  } else {
    throw createServiceError_('AUTH_REQUIRED', 'Es necesario iniciar sesión con Google.');
  }

  if (verifiedUser.role === 'PROFESOR') {
    return {
      user: verifiedUser,
      authorized: true,
      authorizationStatus: 'ACTIVO',
      session: freshSession
    };
  }

  // Verificar autorización del estudiante en el registro docente
  var infra = ensureInfrastructure_();
  var authStatus = checkAndRegisterStudentAuthorization_(infra.spreadsheet, verifiedUser);

  if (authStatus !== 'ACTIVO' && !allowPendingStudentForLogin) {
    var msg =
      authStatus === 'REVOCADO'
        ? 'Tu acceso a la sincronización con Google Drive fue revocado por el profesor. Tus avances siguen resguardados localmente.'
        : 'Tu correo (' +
          verifiedUser.email +
          ') quedó registrado como pendiente de autorización docente. Puedes trabajar en modo local mientras el profesor autoriza tu cuenta.';
    throw createServiceError_('STUDENT_NOT_AUTHORIZED', msg);
  }

  return {
    user: verifiedUser,
    authorized: authStatus === 'ACTIVO',
    authorizationStatus: authStatus,
    session: freshSession
  };
}

/**
 * Exige explícitamente que el solicitante autenticado sea el profesor titular.
 */
function requireProfessorRole_(authContext) {
  if (
    !authContext ||
    !authContext.user ||
    authContext.user.role !== 'PROFESOR' ||
    authContext.user.email.toLowerCase() !== KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase()
  ) {
    throw createServiceError_('FORBIDDEN_PROFESSOR_ONLY', 'Acceso exclusivo para el profesor titular autorizado.');
  }
}


// ==================== Storage.gs ====================
/**
 * Kino Consulting Lab - Backend
 * Archivo: Storage.gs
 * Gestión idempotente de carpetas, expedientes JSON, reportes PDF e historial de versiones en Google Drive.
 */

/**
 * Busca una carpeta por ID almacenado y verifica que siga activa y no esté en la papelera.
 */
function tryGetActiveFolderById_(folderId) {
  if (!folderId) return null;
  try {
    var folder = DriveApp.getFolderById(folderId);
    if (folder && !folder.isTrashed()) {
      return folder;
    }
  } catch (e) {
    // ID obsoleto o inaccesible; se resolverá por búsqueda en carpeta padre
  }
  return null;
}

/**
 * Busca un Spreadsheet activo y no enviado a la papelera por su ID.
 */
function tryGetActiveSpreadsheetById_(spreadsheetId) {
  if (!spreadsheetId) return null;
  try {
    var file = DriveApp.getFileById(spreadsheetId);
    if (file && !file.isTrashed()) {
      return SpreadsheetApp.openById(spreadsheetId);
    }
  } catch (e) {
    // Se resolverá por búsqueda o creación controlada
  }
  return null;
}

/**
 * Obtiene una subcarpeta existente por nombre exacto o la crea una sola vez (sin duplicados).
 */
function findOrCreateSubfolder_(parentFolder, folderName, propCacheKey) {
  var props = getScriptProps_();
  if (propCacheKey) {
    var cached = tryGetActiveFolderById_(props.getProperty(propCacheKey));
    if (cached) {
      return cached;
    }
  }

  var iterator = parentFolder.getFoldersByName(folderName);
  while (iterator.hasNext()) {
    var candidate = iterator.next();
    if (!candidate.isTrashed()) {
      if (propCacheKey) {
        props.setProperty(propCacheKey, candidate.getId());
      }
      return candidate;
    }
  }

  var created = parentFolder.createFolder(folderName);
  if (propCacheKey) {
    props.setProperty(propCacheKey, created.getId());
  }
  return created;
}

/**
 * Asegura que la carpeta creada permanezca privada para el profesor (nunca pública por enlace).
 */
function enforcePrivateFolder_(folder) {
  try {
    var access = folder.getSharingAccess();
    if (access === DriveApp.Access.ANYONE || access === DriveApp.Access.ANYONE_WITH_LINK) {
      folder.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    }
  } catch (e) {
    // Si la política del dominio restringe cambios de compartición externa, ya es privada por defecto
  }
}

/**
 * Garantiza que exista toda la estructura requerida en la carpeta de la materia del profesor:
 * Nuevos Paradigmas para la Competitividad - Materia (1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf)
 *   └── Kino Consulting Lab
 *         ├── Base de datos de laboratorios
 *         ├── Seguimiento académico
 *         │     └── Seguimiento académico - Kino Consulting Lab (Google Sheet)
 *         └── Expedientes
 */
function ensureInfrastructure_() {
  var parentFolder = null;
  try {
    parentFolder = DriveApp.getFolderById(KINO_CONFIG.PARENT_COURSE_FOLDER_ID);
  } catch (e) {
    throw createServiceError_(
      'PARENT_FOLDER_INACCESSIBLE',
      'No se pudo acceder a la carpeta principal del profesor (' + KINO_CONFIG.PARENT_COURSE_FOLDER_ID + '). Verifica que el backend esté desplegado con la cuenta ' + KINO_CONFIG.PROFESSOR_EMAIL + '.'
    );
  }

  var rootFolder = findOrCreateSubfolder_(parentFolder, KINO_CONFIG.ROOT_APP_FOLDER_NAME, 'KINO_ROOT_FOLDER_ID');
  enforcePrivateFolder_(rootFolder);

  var databaseFolder = findOrCreateSubfolder_(rootFolder, KINO_CONFIG.SUBFOLDERS.DATABASE, 'KINO_DB_FOLDER_ID');
  var trackingFolder = findOrCreateSubfolder_(rootFolder, KINO_CONFIG.SUBFOLDERS.TRACKING, 'KINO_TRACKING_FOLDER_ID');
  var dossiersFolder = findOrCreateSubfolder_(rootFolder, KINO_CONFIG.SUBFOLDERS.DOSSIERS, 'KINO_DOSSIERS_FOLDER_ID');

  var spreadsheet = findOrCreateTrackingSpreadsheet_(rootFolder, trackingFolder);
  ensureTrackingSheets_(spreadsheet);

  return {
    parentFolder: parentFolder,
    rootFolder: rootFolder,
    databaseFolder: databaseFolder,
    trackingFolder: trackingFolder,
    dossiersFolder: dossiersFolder,
    spreadsheet: spreadsheet
  };
}

/**
 * Busca la hoja "Seguimiento académico - Kino Consulting Lab" sin crear duplicados.
 */
function findOrCreateTrackingSpreadsheet_(rootFolder, trackingFolder) {
  var props = getScriptProps_();
  var cachedId = props.getProperty('KINO_TRACKING_SHEET_ID');
  var existing = tryGetActiveSpreadsheetById_(cachedId);
  if (existing) {
    return existing;
  }

  // Buscar primero en Seguimiento académico y después en Kino Consulting Lab
  var searchFolders = [trackingFolder, rootFolder];
  for (var i = 0; i < searchFolders.length; i++) {
    var files = searchFolders[i].getFilesByName(KINO_CONFIG.TRACKING_SPREADSHEET_NAME);
    while (files.hasNext()) {
      var f = files.next();
      if (!f.isTrashed() && f.getMimeType() === MimeType.GOOGLE_SHEETS) {
        props.setProperty('KINO_TRACKING_SHEET_ID', f.getId());
        return SpreadsheetApp.openById(f.getId());
      }
    }
  }

  // Crear Spreadsheet nuevo y ubicarlo dentro de "Seguimiento académico"
  var createdSs = SpreadsheetApp.create(KINO_CONFIG.TRACKING_SPREADSHEET_NAME);
  var ssFile = DriveApp.getFileById(createdSs.getId());
  ssFile.moveTo(trackingFolder);
  enforcePrivateFile_(ssFile);
  props.setProperty('KINO_TRACKING_SHEET_ID', createdSs.getId());
  return createdSs;
}

function enforcePrivateFile_(file) {
  try {
    var access = file.getSharingAccess();
    if (access === DriveApp.Access.ANYONE || access === DriveApp.Access.ANYONE_WITH_LINK) {
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE);
    }
  } catch (e) {
    // Ya es privado en el dominio
  }
}

/**
 * Limpia un nombre de estudiante para utilizarse como nombre de carpeta legible en Google Drive.
 */
function sanitizeFolderName_(rawName, fallbackEmail) {
  var cleaned = String(rawName || '')
    .replace(/[\\/:*?"<>|#%]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) {
    cleaned = String(fallbackEmail || 'Estudiante sin nombre').split('@')[0].trim();
  }
  return cleaned.substring(0, 90);
}

/**
 * Lee el índice maestro de carpetas de estudiantes en "Base de datos de laboratorios/indice_estudiantes.json".
 */
function loadStudentIndex_(databaseFolder) {
  var files = databaseFolder.getFilesByName(KINO_CONFIG.STUDENT_INDEX_FILENAME);
  while (files.hasNext()) {
    var file = files.next();
    if (!file.isTrashed()) {
      try {
        var parsed = JSON.parse(file.getBlob().getDataAsString('UTF-8'));
        if (parsed && typeof parsed === 'object' && parsed.studentsBySub) {
          return { file: file, data: parsed };
        }
      } catch (e) {
        // Si está vacío o corrupto se regenera de forma segura
      }
    }
  }
  return {
    file: null,
    data: {
      updatedAt: new Date().toISOString(),
      studentsBySub: {}
    }
  };
}

function saveStudentIndex_(databaseFolder, indexContainer) {
  indexContainer.data.updatedAt = new Date().toISOString();
  var content = JSON.stringify(indexContainer.data, null, 2);
  if (indexContainer.file) {
    indexContainer.file.setContent(content);
  } else {
    databaseFolder.createFile(KINO_CONFIG.STUDENT_INDEX_FILENAME, content, MimeType.PLAIN_TEXT);
  }
}

/**
 * Verifica si otra persona ya utiliza el mismo nombre de carpeta en Expedientes.
 */
function isFolderNameUsedByOtherStudent_(dossiersFolder, desiredName, ownFolderId) {
  var iterator = dossiersFolder.getFoldersByName(desiredName);
  while (iterator.hasNext()) {
    var folder = iterator.next();
    if (!folder.isTrashed() && folder.getId() !== ownFolderId) {
      return true;
    }
  }
  return false;
}

/**
 * Obtiene o crea la carpeta única del estudiante bajo Expedientes/<Nombre del estudiante>
 * y su subcarpeta "Historial de versiones", evitando duplicados aunque cambie su nombre.
 */
function ensureStudentFolder_(infra, verifiedUser, dossierStudentName) {
  var indexContainer = loadStudentIndex_(infra.databaseFolder);
  var bySub = indexContainer.data.studentsBySub;
  var record = bySub[verifiedUser.sub] || null;

  var preferredName = sanitizeFolderName_(
    dossierStudentName || (record && record.studentName) || verifiedUser.name,
    verifiedUser.email
  );

  var studentFolder = record ? tryGetActiveFolderById_(record.folderId) : null;

  if (studentFolder) {
    // Actualizar nombre de carpeta si el estudiante capturó su nombre completo en el expediente
    var currentName = studentFolder.getName();
    var targetName = isFolderNameUsedByOtherStudent_(infra.dossiersFolder, preferredName, studentFolder.getId())
      ? preferredName + ' (' + verifiedUser.email + ')'
      : preferredName;
    if (dossierStudentName && String(dossierStudentName).trim() && currentName !== targetName) {
      studentFolder.setName(targetName);
    }
  } else {
    var finalFolderName = isFolderNameUsedByOtherStudent_(infra.dossiersFolder, preferredName, '')
      ? preferredName + ' (' + verifiedUser.email + ')'
      : preferredName;
    studentFolder = infra.dossiersFolder.createFolder(finalFolderName);
  }

  enforcePrivateFolder_(studentFolder);
  var versionsFolder = findOrCreateSubfolder_(studentFolder, KINO_CONFIG.SUBFOLDERS.VERSIONS, null);

  bySub[verifiedUser.sub] = {
    sub: verifiedUser.sub,
    email: verifiedUser.email,
    studentName: preferredName,
    folderId: studentFolder.getId(),
    folderName: studentFolder.getName(),
    versionsFolderId: versionsFolder.getId(),
    createdAt: record && record.createdAt ? record.createdAt : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastVersionSnapshotAt: record && record.lastVersionSnapshotAt ? record.lastVersionSnapshotAt : null
  };
  saveStudentIndex_(infra.databaseFolder, indexContainer);

  return {
    studentFolder: studentFolder,
    versionsFolder: versionsFolder,
    indexRecord: bySub[verifiedUser.sub],
    indexContainer: indexContainer
  };
}

/**
 * Crea o actualiza en el mismo ID de archivo un documento JSON/texto dentro de una carpeta.
 */
function upsertTextFileInFolder_(folder, fileName, content) {
  var files = folder.getFilesByName(fileName);
  while (files.hasNext()) {
    var existing = files.next();
    if (!existing.isTrashed()) {
      existing.setContent(content);
      return existing;
    }
  }
  var blob = Utilities.newBlob(content, 'application/json', fileName);
  var created = folder.createFile(blob);
  enforcePrivateFile_(created);
  return created;
}

/**
 * Crea o actualiza en el mismo ID de archivo un PDF binario (preservando enlace e historial en Drive).
 */
function upsertPdfFileInFolder_(folder, fileName, pdfBytes) {
  var files = folder.getFilesByName(fileName);
  while (files.hasNext()) {
    var existing = files.next();
    if (!existing.isTrashed()) {
      var fileId = existing.getId();
      var uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(fileId) + '?uploadType=media';
      var res = UrlFetchApp.fetch(uploadUrl, {
        method: 'patch',
        contentType: 'application/pdf',
        payload: pdfBytes,
        headers: {
          Authorization: 'Bearer ' + ScriptApp.getOAuthToken()
        },
        muteHttpExceptions: true
      });
      var code = res.getResponseCode();
      if (code >= 200 && code < 300) {
        return existing;
      }
      throw createServiceError_('PDF_UPDATE_FAILED', 'No se pudo actualizar el archivo PDF en Google Drive (HTTP ' + code + ').');
    }
  }

  var pdfBlob = Utilities.newBlob(pdfBytes, 'application/pdf', fileName);
  var createdPdf = folder.createFile(pdfBlob);
  enforcePrivateFile_(createdPdf);
  return createdPdf;
}

/**
 * Genera una marca de tiempo segura para nombres de archivo en "Historial de versiones".
 */
function formatSnapshotTimestamp_(dateObj) {
  return Utilities.formatDate(dateObj, 'America/Hermosillo', 'yyyy-MM-dd_HH-mm-ss');
}

/**
 * Guarda respaldos históricos dentro de "Historial de versiones" al completar etapas clave,
 * resolver conflictos o finalizar un laboratorio.
 */
function maybeSaveVersionHistory_(infra, folderCtx, jsonContent, triggerReason, labId, pdfBytes) {
  var now = new Date();
  var stamp = formatSnapshotTimestamp_(now);
  var shouldSnapshotJson = false;

  if (triggerReason === 'finalize' || triggerReason === 'conflict_backup' || triggerReason === 'stage_complete') {
    var lastSnapIso = folderCtx.indexRecord.lastVersionSnapshotAt;
    var lastSnapMs = lastSnapIso ? new Date(lastSnapIso).getTime() : 0;
    if (
      triggerReason === 'finalize' ||
      triggerReason === 'conflict_backup' ||
      now.getTime() - lastSnapMs >= KINO_CONFIG.VERSION_SNAPSHOT_MIN_INTERVAL_MS
    ) {
      shouldSnapshotJson = true;
    }
  }

  if (shouldSnapshotJson) {
    var reasonTag = triggerReason === 'conflict_backup' ? 'Respaldo_Conflicto' : triggerReason === 'finalize' ? 'Entrega_Final' : 'Avance';
    var snapJsonName = 'Expediente_' + reasonTag + '_' + stamp + '.json';
    var snapBlob = Utilities.newBlob(jsonContent, 'application/json', snapJsonName);
    folderCtx.versionsFolder.createFile(snapBlob);

    folderCtx.indexRecord.lastVersionSnapshotAt = now.toISOString();
    folderCtx.indexContainer.data.studentsBySub[folderCtx.indexRecord.sub] = folderCtx.indexRecord;
    saveStudentIndex_(infra.databaseFolder, folderCtx.indexContainer);
  }

  if (triggerReason === 'finalize' && pdfBytes) {
    var labMeta = LAB_CATALOG[labId] || LAB_CATALOG['lab-01'];
    var snapPdfName = 'Laboratorio_' + labMeta.number + '_Entrega_' + stamp + '.pdf';
    var snapPdfBlob = Utilities.newBlob(pdfBytes, 'application/pdf', snapPdfName);
    folderCtx.versionsFolder.createFile(snapPdfBlob);
  }
}

/**
 * Valida que el expediente recibido corresponda a un expediente real (nunca modo demostración).
 */
function validateSyncDossierPayload_(payload) {
  if (!payload || typeof payload !== 'object') {
    throw createServiceError_('INVALID_PAYLOAD', 'No se recibieron datos de expediente.');
  }
  if (payload.isDemo === true) {
    throw createServiceError_('DEMO_SYNC_FORBIDDEN', 'Los expedientes de demostración nunca se sincronizan con Google Drive.');
  }

  var dossier = payload.dossier;
  if (!dossier || typeof dossier !== 'object') {
    throw createServiceError_('INVALID_DOSSIER', 'El objeto expediente es inválido.');
  }
  if (dossier.id === 'demo') {
    throw createServiceError_('DEMO_SYNC_FORBIDDEN', 'El registro de demostración no puede sincronizarse.');
  }
  if (!dossier.organizationProfile || !dossier.labs || !dossier.labs.lab01) {
    throw createServiceError_('INVALID_DOSSIER_SCHEMA', 'El expediente no contiene la estructura requerida del Laboratorio 01.');
  }

  return dossier;
}

/**
 * Sincroniza el expediente JSON del estudiante autenticado y actualiza Google Sheets.
 */
function handleSyncStudentDossier_(authContext, payload) {
  var dossier = validateSyncDossierPayload_(payload);
  var infra = ensureInfrastructure_();
  var studentNameInDossier = String(dossier.organizationProfile.studentName || '').trim() || authContext.user.name;
  var folderCtx = ensureStudentFolder_(infra, authContext.user, studentNameInDossier);

  var nowIso = new Date().toISOString();
  var enrichedExport = {
    app: 'kino-consulting-lab',
    schemaVersion: Number(dossier.schemaVersion || 1),
    exportedAt: nowIso,
    cloudSyncedAt: nowIso,
    owner: {
      googleSub: authContext.user.sub,
      email: authContext.user.email,
      googleName: authContext.user.name
    },
    projectTitle: String(dossier.projectTitle || 'Proyecto de Consultoría Organizacional'),
    createdAt: String(dossier.createdAt || nowIso),
    updatedAt: String(dossier.updatedAt || nowIso),
    completedLabIds: Array.isArray(dossier.completedLabIds) ? dossier.completedLabIds : [],
    organizationProfile: dossier.organizationProfile,
    labs: dossier.labs
  };

  var jsonString = JSON.stringify(enrichedExport, null, 2);
  var jsonFile = upsertTextFileInFolder_(folderCtx.studentFolder, KINO_CONFIG.DOSSIER_JSON_FILENAME, jsonString);

  var triggerReason = String(payload.reason || 'autosave');
  maybeSaveVersionHistory_(infra, folderCtx, jsonString, triggerReason, 'lab-01', null);

  // Conservar vínculo al PDF si ya existe en la carpeta del estudiante
  var existingPdfUrl = findExistingLabPdfUrl_(folderCtx.studentFolder, 'lab-01');
  var existingLab02PdfUrl = findExistingLabPdfUrl_(folderCtx.studentFolder, 'lab-02');
  var jsonUrl = 'https://drive.google.com/file/d/' + jsonFile.getId() + '/view';

  // Respaldo espejo en "Base de datos de laboratorios" indexado por sub único
  upsertTextFileInFolder_(
    infra.databaseFolder,
    'expediente_' + authContext.user.sub + '.json',
    jsonString
  );

  updateAllTrackingSheets_(infra.spreadsheet, authContext.user, enrichedExport, {
    labId: 'lab-01',
    jsonUrl: jsonUrl,
    pdfUrl: existingPdfUrl,
    lab01PdfUrl: existingPdfUrl,
    lab02PdfUrl: existingLab02PdfUrl
  });

  return {
    synced: true,
    syncedAt: nowIso,
    studentFolderName: folderCtx.studentFolder.getName(),
    jsonFileId: jsonFile.getId(),
    jsonUrl: jsonUrl,
    pdfUrl: existingPdfUrl
  };
}

/**
 * Busca la URL de un PDF de laboratorio ya entregado en la carpeta del estudiante.
 */
function findExistingLabPdfUrl_(studentFolder, labId) {
  var meta = LAB_CATALOG[labId] || LAB_CATALOG['lab-01'];
  var files = studentFolder.getFilesByName(meta.pdfName);
  while (files.hasNext()) {
    var f = files.next();
    if (!f.isTrashed()) {
      return 'https://drive.google.com/file/d/' + f.getId() + '/view';
    }
  }
  return '';
}

/**
 * Finaliza oficialmente un laboratorio: guarda el PDF generado, guarda el JSON actualizado,
 * registra en Historial de versiones, actualiza Google Sheets y confirma acceso del profesor.
 */
function handleFinalizeStudentLab_(authContext, payload) {
  var dossier = validateSyncDossierPayload_(payload);
  var labId = String(payload.labId || 'lab-01');
  var labMeta = LAB_CATALOG[labId];
  if (!labMeta) {
    throw createServiceError_('UNSUPPORTED_LAB', 'Identificador de laboratorio desconocido: ' + labId);
  }

  var pdfBase64 = String(payload.pdfBase64 || '').trim();
  if (!pdfBase64) {
    throw createServiceError_('MISSING_PDF', 'No se recibió el archivo PDF del reporte ejecutivo.');
  }

  var pdfBytes = Utilities.base64Decode(pdfBase64);
  if (!pdfBytes || pdfBytes.length < 1024) {
    throw createServiceError_('INVALID_PDF_SIZE', 'El archivo PDF recibido está incompleto o vacío.');
  }

  // Validar firma %PDF- en los primeros 5 bytes
  var headerStr = Utilities.newBlob(pdfBytes.slice(0, 5)).getDataAsString('UTF-8');
  if (headerStr !== '%PDF-') {
    throw createServiceError_('INVALID_PDF_HEADER', 'El documento enviado no posee encabezado PDF válido.');
  }

  var infra = ensureInfrastructure_();
  var completedAt = new Date().toISOString();
  var studentNameInDossier = String(dossier.organizationProfile.studentName || '').trim() || authContext.user.name;
  var folderCtx = ensureStudentFolder_(infra, authContext.user, studentNameInDossier);

  // Asegurar estado completado en el expediente
  if (labId === 'lab-01' && dossier.labs && dossier.labs.lab01) {
    dossier.labs.lab01.completed = true;
    dossier.labs.lab01.completedAt = completedAt;
  }
  if (labId === 'lab-02' && dossier.labs) {
    if (!dossier.labs.additionalLabs) {
      dossier.labs.additionalLabs = {};
    }
    if (dossier.labs.additionalLabs['lab-02']) {
      dossier.labs.additionalLabs['lab-02'].completed = true;
      dossier.labs.additionalLabs['lab-02'].completedAt = completedAt;
    }
  }
  var completedLabIds = Array.isArray(dossier.completedLabIds) ? dossier.completedLabIds.slice() : [];
  if (completedLabIds.indexOf(labId) === -1) {
    completedLabIds.push(labId);
  }

  // 1. Guardar PDF en Google Drive (Laboratorio 01.pdf)
  var pdfFile = upsertPdfFileInFolder_(folderCtx.studentFolder, labMeta.pdfName, pdfBytes);
  var pdfUrl = 'https://drive.google.com/file/d/' + pdfFile.getId() + '/view';

  // 2. Guardar Expediente de consultoría.json actualizado
  var enrichedExport = {
    app: 'kino-consulting-lab',
    schemaVersion: Number(dossier.schemaVersion || 1),
    exportedAt: completedAt,
    cloudSyncedAt: completedAt,
    owner: {
      googleSub: authContext.user.sub,
      email: authContext.user.email,
      googleName: authContext.user.name
    },
    projectTitle: String(dossier.projectTitle || 'Proyecto de Consultoría Organizacional'),
    createdAt: String(dossier.createdAt || completedAt),
    updatedAt: completedAt,
    completedLabIds: completedLabIds,
    organizationProfile: dossier.organizationProfile,
    labs: dossier.labs
  };
  var jsonString = JSON.stringify(enrichedExport, null, 2);
  var jsonFile = upsertTextFileInFolder_(folderCtx.studentFolder, KINO_CONFIG.DOSSIER_JSON_FILENAME, jsonString);
  var jsonUrl = 'https://drive.google.com/file/d/' + jsonFile.getId() + '/view';

  // Espejo en Base de datos de laboratorios
  upsertTextFileInFolder_(
    infra.databaseFolder,
    'expediente_' + authContext.user.sub + '.json',
    jsonString
  );

  // 3. Registrar copia en Historial de versiones
  maybeSaveVersionHistory_(infra, folderCtx, jsonString, 'finalize', labId, pdfBytes);

  // 4. Actualizar base de datos de seguimiento en Google Sheets
  var lab01ExistingUrl = labId === 'lab-01' ? pdfUrl : findExistingLabPdfUrl_(folderCtx.studentFolder, 'lab-01');
  var lab02ExistingUrl = labId === 'lab-02' ? pdfUrl : findExistingLabPdfUrl_(folderCtx.studentFolder, 'lab-02');
  updateAllTrackingSheets_(infra.spreadsheet, authContext.user, enrichedExport, {
    labId: labId,
    jsonUrl: jsonUrl,
    pdfUrl: pdfUrl,
    lab01PdfUrl: lab01ExistingUrl,
    lab02PdfUrl: lab02ExistingUrl,
    completedAt: completedAt
  });

  // 5. Confirmar que el archivo existe, tiene tamaño > 0 y pertenece/es accesible por la cuenta del profesor
  var verifiedPdfFile = DriveApp.getFileById(pdfFile.getId());
  var professorAccessConfirmed =
    Boolean(verifiedPdfFile) &&
    !verifiedPdfFile.isTrashed() &&
    verifiedPdfFile.getSize() > 1024;

  if (!professorAccessConfirmed) {
    throw createServiceError_('EVIDENCE_VERIFICATION_FAILED', 'No se pudo confirmar la disponibilidad del PDF en la carpeta del profesor.');
  }

  return {
    evidenceDelivered: true,
    professorAccessConfirmed: true,
    completedAt: completedAt,
    syncedAt: completedAt,
    labId: labId,
    pdfFileName: labMeta.pdfName,
    pdfFileId: pdfFile.getId(),
    pdfUrl: pdfUrl,
    jsonFileId: jsonFile.getId(),
    jsonUrl: jsonUrl,
    studentFolderName: folderCtx.studentFolder.getName()
  };
}


// ==================== Recovery.gs ====================
/**
 * Kino Consulting Lab - Backend
 * Archivo: Recovery.gs
 * Recuperación segura del expediente del estudiante desde otra computadora y respaldo previo a resolución de conflictos.
 */

/**
 * Recupera el expediente en la nube del estudiante autenticado, sus evidencias PDF y su historial.
 * Garantiza aislamiento estricto: únicamente busca usando `authContext.user.sub`.
 */
function handleGetStudentDossier_(authContext) {
  var infra = ensureInfrastructure_();
  var indexContainer = loadStudentIndex_(infra.databaseFolder);
  var record = indexContainer.data.studentsBySub[authContext.user.sub] || null;

  var studentFolder = record ? tryGetActiveFolderById_(record.folderId) : null;
  var dossierJsonText = null;
  var jsonFileUrl = '';

  if (studentFolder) {
    var files = studentFolder.getFilesByName(KINO_CONFIG.DOSSIER_JSON_FILENAME);
    while (files.hasNext()) {
      var f = files.next();
      if (!f.isTrashed()) {
        dossierJsonText = f.getBlob().getDataAsString('UTF-8');
        jsonFileUrl = 'https://drive.google.com/file/d/' + f.getId() + '/view';
        break;
      }
    }
  }

  // Respaldo espejo en Base de datos de laboratorios si por accidente se movió el archivo de la carpeta
  if (!dossierJsonText) {
    var mirrorFiles = infra.databaseFolder.getFilesByName('expediente_' + authContext.user.sub + '.json');
    while (mirrorFiles.hasNext()) {
      var mf = mirrorFiles.next();
      if (!mf.isTrashed()) {
        dossierJsonText = mf.getBlob().getDataAsString('UTF-8');
        break;
      }
    }
  }

  if (!dossierJsonText) {
    return {
      exists: false,
      dossier: null,
      cloudUpdatedAt: null,
      evidences: [],
      versionsCount: 0
    };
  }

  var parsedDossier = JSON.parse(dossierJsonText);

  // Verificación adicional de propiedad del expediente
  if (
    parsedDossier &&
    parsedDossier.owner &&
    parsedDossier.owner.googleSub &&
    String(parsedDossier.owner.googleSub) !== String(authContext.user.sub)
  ) {
    throw createServiceError_('TENANT_MISMATCH', 'El expediente solicitado no corresponde al usuario autenticado.');
  }

  var evidences = studentFolder ? listStudentPdfEvidences_(studentFolder) : [];
  var versionsCount = 0;
  if (studentFolder) {
    var vFolders = studentFolder.getFoldersByName(KINO_CONFIG.SUBFOLDERS.VERSIONS);
    if (vFolders.hasNext()) {
      var vf = vFolders.next();
      var vfFiles = vf.getFiles();
      while (vfFiles.hasNext()) {
        if (!vfFiles.next().isTrashed()) {
          versionsCount++;
        }
      }
    }
  }

  return {
    exists: true,
    dossier: parsedDossier,
    cloudUpdatedAt: parsedDossier.updatedAt || parsedDossier.cloudSyncedAt || null,
    jsonUrl: jsonFileUrl,
    evidences: evidences,
    versionsCount: versionsCount
  };
}

/**
 * Lista los reportes PDF entregados dentro de la carpeta del estudiante.
 */
function listStudentPdfEvidences_(studentFolder) {
  var list = [];
  var labIds = Object.keys(LAB_CATALOG);
  for (var i = 0; i < labIds.length; i++) {
    var labId = labIds[i];
    var meta = LAB_CATALOG[labId];
    var files = studentFolder.getFilesByName(meta.pdfName);
    while (files.hasNext()) {
      var f = files.next();
      if (!f.isTrashed()) {
        list.push({
          labId: labId,
          labNumber: meta.number,
          fileName: meta.pdfName,
          fileId: f.getId(),
          url: 'https://drive.google.com/file/d/' + f.getId() + '/view',
          updatedAt: f.getLastUpdated().toISOString(),
          sizeBytes: f.getSize()
        });
        break;
      }
    }
  }
  return list;
}

/**
 * Lista las entregas y respaldos históricos en la subcarpeta "Historial de versiones" de un estudiante.
 */
function listVersionHistoryFiles_(studentFolder) {
  var history = [];
  var vFolders = studentFolder.getFoldersByName(KINO_CONFIG.SUBFOLDERS.VERSIONS);
  if (!vFolders.hasNext()) {
    return history;
  }
  var vf = vFolders.next();
  var files = vf.getFiles();
  while (files.hasNext()) {
    var f = files.next();
    if (!f.isTrashed()) {
      history.push({
        fileId: f.getId(),
        fileName: f.getName(),
        mimeType: f.getMimeType(),
        updatedAt: f.getLastUpdated().toISOString(),
        sizeBytes: f.getSize(),
        url: 'https://drive.google.com/file/d/' + f.getId() + '/view'
      });
    }
  }
  history.sort(function (a, b) {
    return a.updatedAt < b.updatedAt ? 1 : -1;
  });
  return history.slice(0, 30);
}

/**
 * Guarda un respaldo explícito antes de reemplazar una versión en conflicto (local vs nube).
 */
function handleSaveConflictBackup_(authContext, payload) {
  var dossier = validateSyncDossierPayload_(payload);
  var infra = ensureInfrastructure_();
  var studentName = String(dossier.organizationProfile.studentName || '').trim() || authContext.user.name;
  var folderCtx = ensureStudentFolder_(infra, authContext.user, studentName);

  var backupWrapper = {
    app: 'kino-consulting-lab',
    backupReason: String(payload.backupReason || 'conflict_resolution_backup'),
    backedUpAt: new Date().toISOString(),
    owner: {
      googleSub: authContext.user.sub,
      email: authContext.user.email
    },
    dossier: dossier
  };

  var jsonString = JSON.stringify(backupWrapper, null, 2);
  maybeSaveVersionHistory_(infra, folderCtx, jsonString, 'conflict_backup', 'lab-01', null);

  return {
    backedUp: true,
    backedUpAt: backupWrapper.backedUpAt
  };
}


// ==================== Tracking.gs ====================
/**
 * Kino Consulting Lab - Backend
 * Archivo: Tracking.gs
 * Base de datos académica en Google Sheets, protección contra inyección de fórmulas y consultas del Panel Docente.
 */

var SHEET_HEADERS = {
  ESTUDIANTES: [
    'ID del estudiante',
    'Nombre',
    'Correo electrónico',
    'Organización',
    'Fecha de registro',
    'Último acceso registrado',
    'Avance general'
  ],
  LABORATORIOS: [
    'ID del estudiante',
    'Nombre',
    'Número de laboratorio',
    'Nombre del laboratorio',
    'Estado',
    'Porcentaje de avance',
    'Etapa actual',
    'Fecha de inicio',
    'Última actualización',
    'Fecha de finalización',
    'Enlace al PDF',
    'Enlace al expediente JSON'
  ],
  INDICADORES: [
    'Estudiante',
    'Organización',
    'Laboratorio',
    'Indicador',
    'Línea base',
    'Meta',
    'Unidad de medida',
    'Avance',
    'Fuente de información',
    'Clave única registro'
  ],
  LAB01_RESULTS: [
    'Estudiante',
    'Organización',
    'Productividad',
    'Competitividad',
    'Cuadrante estratégico',
    'Principal amenaza',
    'Principal oportunidad',
    'Problema prioritario',
    'Puntuación ponderada',
    'Planteamiento ejecutivo',
    'ID del estudiante'
  ],
  LAB02_RESULTS: [
    'Estudiante',
    'Organización',
    'Área de intervención',
    'Atributos competitivos',
    'Paradigma 1 (clasificación)',
    'Paradigma 2 (clasificación)',
    'Alternativas prioritarias',
    'Indicador de valor',
    'Tipo de beneficio',
    'Valor económico potencial',
    'Declaración ejecutiva',
    'ID del estudiante'
  ],
  AUTORIZACIONES: [
    'Correo electrónico',
    'Estado',
    'Nombre registrado',
    'ID de Google',
    'Fecha de registro',
    'Autorizado por'
  ]
};

/**
 * Protege cualquier texto capturado por el estudiante contra la evaluación accidental de fórmulas en Google Sheets.
 */
function sanitizeSheetText_(value) {
  if (value === null || value === undefined) {
    return '';
  }
  var str = String(value);
  if (!str) {
    return '';
  }
  var trimmedLeft = str.replace(/^\s+/, '');
  var firstChar = str.charAt(0);
  var firstNonSpace = trimmedLeft.charAt(0);
  var dangerous = ['=', '+', '-', '@', '\t', '\r', '\n'];
  if (dangerous.indexOf(firstChar) !== -1 || dangerous.indexOf(firstNonSpace) !== -1) {
    return "'" + str;
  }
  return str;
}

/**
 * Asegura que existan todas las pestañas requeridas con encabezados institucionales formateados.
 */
function ensureTrackingSheets_(spreadsheet) {
  var definitions = [
    { name: KINO_CONFIG.SHEETS.STUDENTS, headers: SHEET_HEADERS.ESTUDIANTES },
    { name: KINO_CONFIG.SHEETS.LABS, headers: SHEET_HEADERS.LABORATORIOS },
    { name: KINO_CONFIG.SHEETS.INDICATORS, headers: SHEET_HEADERS.INDICADORES },
    { name: KINO_CONFIG.SHEETS.LAB01_RESULTS, headers: SHEET_HEADERS.LAB01_RESULTS },
    { name: KINO_CONFIG.SHEETS.LAB02_RESULTS, headers: SHEET_HEADERS.LAB02_RESULTS },
    { name: KINO_CONFIG.SHEETS.AUTHORIZATIONS, headers: SHEET_HEADERS.AUTORIZACIONES }
  ];

  for (var i = 0; i < definitions.length; i++) {
    var def = definitions[i];
    var sheet = spreadsheet.getSheetByName(def.name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(def.name);
    }
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(def.headers);
      var headerRange = sheet.getRange(1, 1, 1, def.headers.length);
      headerRange.setBackground('#152B47');
      headerRange.setFontColor('#FFFFFF');
      headerRange.setFontWeight('bold');
      sheet.setFrozenRows(1);
    }
  }

  // Eliminar "Hoja 1" o "Sheet1" vacía inicial si ya existen las pestañas oficiales
  var defaultSheets = ['Hoja 1', 'Sheet1'];
  for (var j = 0; j < defaultSheets.length; j++) {
    var ds = spreadsheet.getSheetByName(defaultSheets[j]);
    if (ds && ds.getLastRow() === 0 && spreadsheet.getSheets().length > 1) {
      spreadsheet.deleteSheet(ds);
    }
  }
}

/**
 * Inserta o actualiza una fila en una hoja identificándola por una columna clave (1-indexed).
 */
function upsertRowBySingleKey_(sheet, keyColIndex, keyValue, rowValues, preserveColIndexes) {
  var lastRow = sheet.getLastRow();
  var normalizedKey = String(keyValue).trim();

  if (lastRow >= 2) {
    var data = sheet.getRange(2, 1, lastRow - 1, rowValues.length).getValues();
    for (var i = 0; i < data.length; i++) {
      var existingKey = String(data[i][keyColIndex - 1] || '').trim();
      if (existingKey === normalizedKey) {
        var merged = rowValues.slice();
        if (preserveColIndexes && preserveColIndexes.length > 0) {
          for (var p = 0; p < preserveColIndexes.length; p++) {
            var idx = preserveColIndexes[p] - 1;
            if (data[i][idx]) {
              merged[idx] = data[i][idx];
            }
          }
        }
        sheet.getRange(i + 2, 1, 1, merged.length).setValues([merged]);
        return i + 2;
      }
    }
  }

  sheet.appendRow(rowValues);
  return sheet.getLastRow();
}

/**
 * Inserta o actualiza una fila en una hoja identificándola por dos columnas clave (ej. estudiante + laboratorio).
 */
function upsertRowByCompositeKey_(sheet, keyColA, valA, keyColB, valB, rowValues, preserveColIndexes) {
  var lastRow = sheet.getLastRow();
  var normA = String(valA).trim();
  var normB = String(valB).trim();

  if (lastRow >= 2) {
    var data = sheet.getRange(2, 1, lastRow - 1, rowValues.length).getValues();
    for (var i = 0; i < data.length; i++) {
      var curA = String(data[i][keyColA - 1] || '').trim();
      var curB = String(data[i][keyColB - 1] || '').trim();
      if (curA === normA && curB === normB) {
        var merged = rowValues.slice();
        if (preserveColIndexes && preserveColIndexes.length > 0) {
          for (var p = 0; p < preserveColIndexes.length; p++) {
            var idx = preserveColIndexes[p] - 1;
            if (data[i][idx]) {
              merged[idx] = data[i][idx];
            }
          }
        }
        sheet.getRange(i + 2, 1, 1, merged.length).setValues([merged]);
        return i + 2;
      }
    }
  }

  sheet.appendRow(rowValues);
  return sheet.getLastRow();
}

/**
 * Verifica el estado de autorización de un estudiante en la pestaña AUTORIZACIONES.
 */
function checkAndRegisterStudentAuthorization_(spreadsheet, verifiedUser) {
  var sheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.AUTHORIZATIONS);
  var email = verifiedUser.email.toLowerCase().trim();
  var lastRow = sheet.getLastRow();
  var nowIso = new Date().toISOString();

  if (lastRow >= 2) {
    var rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
    for (var i = 0; i < rows.length; i++) {
      var rowEmail = String(rows[i][0] || '').toLowerCase().trim();
      if (rowEmail === email) {
        var status = String(rows[i][1] || 'PENDIENTE').toUpperCase().trim();
        // Completar nombre e ID de Google si estaba pre-autorizado solo por correo
        var updatedRow = [
          sanitizeSheetText_(email),
          status === 'PENDIENTE' && getAuthPolicyMode_() === 'OPEN_AUTHENTICATED' ? 'ACTIVO' : status,
          sanitizeSheetText_(verifiedUser.name || rows[i][2] || ''),
          sanitizeSheetText_(verifiedUser.sub || rows[i][3] || ''),
          rows[i][4] || nowIso,
          sanitizeSheetText_(rows[i][5] || (getAuthPolicyMode_() === 'OPEN_AUTHENTICATED' ? 'Auto-registro de clase' : ''))
        ];
        sheet.getRange(i + 2, 1, 1, 6).setValues([updatedRow]);
        return updatedRow[1];
      }
    }
  }

  var initialStatus = getAuthPolicyMode_() === 'OPEN_AUTHENTICATED' ? 'ACTIVO' : 'PENDIENTE';
  var authorizedBy = initialStatus === 'ACTIVO' ? 'Política abierta de clase' : 'En espera de aprobación docente';
  sheet.appendRow([
    sanitizeSheetText_(email),
    initialStatus,
    sanitizeSheetText_(verifiedUser.name),
    sanitizeSheetText_(verifiedUser.sub),
    nowIso,
    sanitizeSheetText_(authorizedBy)
  ]);
  return initialStatus;
}

/**
 * Resuelve el nombre legible de una tendencia por su identificador.
 */
function resolveTrendDisplayName_(trendsList, trendId) {
  if (!trendId || trendId === 'NONE') {
    return trendId === 'NONE' ? 'Ninguna identificada' : 'Pendiente';
  }
  if (Array.isArray(trendsList)) {
    for (var i = 0; i < trendsList.length; i++) {
      if (trendsList[i] && trendsList[i].id === trendId) {
        return String(trendsList[i].name || trendId);
      }
    }
  }
  return String(trendId);
}

/**
 * Actualiza todas las pestañas de Google Sheets ("ESTUDIANTES", "LABORATORIOS", "INDICADORES", "RESULTADOS LABORATORIO 01")
 * sin generar filas duplicadas y sanitizando texto contra fórmulas.
 */
function updateAllTrackingSheets_(spreadsheet, verifiedUser, exportedDossier, meta) {
  var nowIso = new Date().toISOString();
  var orgProfile = exportedDossier.organizationProfile || {};
  var studentDisplayName = String(orgProfile.studentName || '').trim() || verifiedUser.name;
  var orgName = String(orgProfile.organizationName || '').trim() || 'Pendiente de registro';

  var lab01 = (exportedDossier.labs && exportedDossier.labs.lab01) || {};
  var calc = lab01.calculated || {};
  var lab01Progress = Number(calc.progressPercent || 0);
  var lab02 = (exportedDossier.labs && exportedDossier.labs.additionalLabs && exportedDossier.labs.additionalLabs['lab-02']) || null;
  var lab02Calc = (lab02 && lab02.calculated) || {};
  var lab02Progress = Number(lab02Calc.progressPercent || 0);
  var lab02Completed = Boolean(lab02 && lab02.completed);
  var completedLabsCount = Array.isArray(exportedDossier.completedLabIds) ? exportedDossier.completedLabIds.length : 0;
  var partialSum = (!lab01.completed ? lab01Progress / 100 : 0) + (!lab02Completed ? lab02Progress / 100 : 0);
  var overallProgress = Math.round(((completedLabsCount + partialSum) / 7) * 100);

  // 1. Pestaña ESTUDIANTES (clave única: Columna 1 = ID del estudiante; conserva Fecha de registro en Columna 5)
  var studentsSheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.STUDENTS);
  upsertRowBySingleKey_(
    studentsSheet,
    1,
    verifiedUser.sub,
    [
      sanitizeSheetText_(verifiedUser.sub),
      sanitizeSheetText_(studentDisplayName),
      sanitizeSheetText_(verifiedUser.email),
      sanitizeSheetText_(orgName),
      exportedDossier.createdAt || nowIso,
      nowIso,
      overallProgress + '%'
    ],
    [5]
  );

  // 2. Pestaña LABORATORIOS — fila para Lab 01 (clave compuesta: sub + '01')
  var labsSheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.LABS);
  var lab01Catalog = LAB_CATALOG['lab-01'];
  var lab01PdfUrl = meta.lab01PdfUrl || (meta.labId === 'lab-01' ? meta.pdfUrl : '') || '';
  var labStatusLabel = lab01.completed
    ? 'Completado'
    : lab01Progress > 0 || Number(lab01.currentStage || 1) > 1
      ? 'En progreso'
      : 'Disponible';
  var currentStageLabel =
    Number(lab01.currentStage || 1) === 7
      ? 'Resumen y Evidencia'
      : 'Etapa 0' + Number(lab01.currentStage || 1);

  var preserveColsLab = lab01PdfUrl ? [8] : [8, 11];
  if (!(meta.labId === 'lab-01' && meta.completedAt) && !lab01.completedAt) {
    preserveColsLab.push(10);
  }

  upsertRowByCompositeKey_(
    labsSheet,
    1,
    verifiedUser.sub,
    3,
    lab01Catalog.number,
    [
      sanitizeSheetText_(verifiedUser.sub),
      sanitizeSheetText_(studentDisplayName),
      sanitizeSheetText_(lab01Catalog.number),
      sanitizeSheetText_(lab01Catalog.name),
      sanitizeSheetText_(labStatusLabel),
      lab01Progress + '%',
      sanitizeSheetText_(currentStageLabel),
      exportedDossier.createdAt || nowIso,
      exportedDossier.updatedAt || nowIso,
      (meta.labId === 'lab-01' && meta.completedAt) || lab01.completedAt || '',
      lab01PdfUrl,
      meta.jsonUrl || ''
    ],
    preserveColsLab
  );

  // 2b. Pestaña LABORATORIOS — fila para Lab 02 si tiene actividad o entrega
  var lab02HasActivity = Boolean(
    lab02 && (
      lab02Completed ||
      lab02Progress > 0 ||
      Number(lab02.currentStage || 1) > 1 ||
      (lab02.stage01 && String(lab02.stage01.companyName || '').trim()) ||
      meta.labId === 'lab-02'
    )
  );
  if (lab02HasActivity) {
    var lab02Catalog = LAB_CATALOG['lab-02'];
    var lab02PdfUrl = meta.lab02PdfUrl || (meta.labId === 'lab-02' ? meta.pdfUrl : '') || '';
    var lab02StatusLabel = lab02Completed
      ? 'Completado'
      : lab02Progress > 0 || Number(lab02.currentStage || 1) > 1
        ? 'En progreso'
        : 'Disponible';
    var lab02StageLabel =
      Number(lab02.currentStage || 1) === 6
        ? 'Resumen y Evidencia'
        : 'Etapa 0' + Number(lab02.currentStage || 1);

    var preserveColsLab02 = lab02PdfUrl ? [8] : [8, 11];
    if (!(meta.labId === 'lab-02' && meta.completedAt) && !(lab02 && lab02.completedAt)) {
      preserveColsLab02.push(10);
    }

    upsertRowByCompositeKey_(
      labsSheet,
      1,
      verifiedUser.sub,
      3,
      lab02Catalog.number,
      [
        sanitizeSheetText_(verifiedUser.sub),
        sanitizeSheetText_(studentDisplayName),
        sanitizeSheetText_(lab02Catalog.number),
        sanitizeSheetText_(lab02Catalog.name),
        sanitizeSheetText_(lab02StatusLabel),
        lab02Progress + '%',
        sanitizeSheetText_(lab02StageLabel),
        exportedDossier.createdAt || nowIso,
        exportedDossier.updatedAt || nowIso,
        (meta.labId === 'lab-02' && meta.completedAt) || (lab02 && lab02.completedAt) || '',
        lab02PdfUrl,
        meta.jsonUrl || ''
      ],
      preserveColsLab02
    );
  }

  // 3. Pestaña INDICADORES (clave única en Columna 10: sub::lab-01::ind-X)
  var indicatorsSheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.INDICATORS);
  var indicators = (lab01.stage06 && Array.isArray(lab01.stage06.indicators)) ? lab01.stage06.indicators : [];
  var indicatorGaps = Array.isArray(calc.indicatorGaps) ? calc.indicatorGaps : [];

  for (var idx = 0; idx < indicators.length; idx++) {
    var ind = indicators[idx] || {};
    var gap = indicatorGaps[idx] || {};
    var indId = String(ind.id || ('ind-' + (idx + 1)));
    var uniqueIndKey = verifiedUser.sub + '::lab-01::' + indId;

    var baselineLabel = ind.isCurrentValuePending
      ? 'Pendiente de determinar'
      : ind.currentValue !== null && ind.currentValue !== undefined
        ? String(ind.currentValue)
        : '';

    var targetLabel =
      ind.direction === 'mantener_intervalo'
        ? (ind.targetMin !== null && ind.targetMax !== null ? ind.targetMin + ' a ' + ind.targetMax : '')
        : (ind.targetValue !== null && ind.targetValue !== undefined ? String(ind.targetValue) : '');

    upsertRowBySingleKey_(
      indicatorsSheet,
      10,
      uniqueIndKey,
      [
        sanitizeSheetText_(studentDisplayName),
        sanitizeSheetText_(orgName),
        'Laboratorio 01',
        sanitizeSheetText_(ind.name || ('Indicador ' + (idx + 1))),
        sanitizeSheetText_(baselineLabel),
        sanitizeSheetText_(targetLabel),
        sanitizeSheetText_(ind.unit || ''),
        sanitizeSheetText_(gap.label || 'Pendiente'),
        sanitizeSheetText_(ind.source || ind.howToObtain || ''),
        sanitizeSheetText_(uniqueIndKey)
      ],
      []
    );
  }

  // 4. Pestaña RESULTADOS LABORATORIO 01 (clave única en Columna 11: ID del estudiante)
  var resultsSheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.LAB01_RESULTS);
  var pos = calc.positioning || {};
  var stage03 = lab01.stage03 || {};
  var stage04 = lab01.stage04 || {};
  var stage05 = lab01.stage05 || {};
  var stage06 = lab01.stage06 || {};
  var prioRows = (calc.prioritization && Array.isArray(calc.prioritization.rows)) ? calc.prioritization.rows : [];

  var selectedProblemId = stage05.selectedProblemId || '';
  var selectedProblemName = '';
  var selectedWeightedScore = '';

  if (Array.isArray(stage04.problems)) {
    for (var p = 0; p < stage04.problems.length; p++) {
      if (stage04.problems[p] && stage04.problems[p].id === selectedProblemId) {
        selectedProblemName = stage04.problems[p].name || '';
      }
    }
  }
  for (var r = 0; r < prioRows.length; r++) {
    if (prioRows[r] && prioRows[r].problemId === selectedProblemId && prioRows[r].weightedScore !== null) {
      selectedWeightedScore = Number(prioRows[r].weightedScore).toFixed(2);
    }
  }

  upsertRowBySingleKey_(
    resultsSheet,
    11,
    verifiedUser.sub,
    [
      sanitizeSheetText_(studentDisplayName),
      sanitizeSheetText_(orgName),
      pos.productivityAverage !== null && pos.productivityAverage !== undefined ? Number(pos.productivityAverage).toFixed(2) : '',
      pos.competitivenessAverage !== null && pos.competitivenessAverage !== undefined ? Number(pos.competitivenessAverage).toFixed(2) : '',
      sanitizeSheetText_(pos.quadrant || ''),
      sanitizeSheetText_(resolveTrendDisplayName_(stage03.trends, stage03.selectedMainThreat)),
      sanitizeSheetText_(resolveTrendDisplayName_(stage03.trends, stage03.selectedMainOpportunity)),
      sanitizeSheetText_(selectedProblemName),
      selectedWeightedScore,
      sanitizeSheetText_(stage06.executiveStatement || ''),
      sanitizeSheetText_(verifiedUser.sub)
    ],
    []
  );

  // 5. Pestaña RESULTADOS LABORATORIO 02 (clave única en Columna 12: ID del estudiante)
  if (lab02HasActivity && lab02) {
    var lab02Sheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.LAB02_RESULTS);
    var l2s1 = lab02.stage01 || {};
    var l2s2 = (lab02.stage02 && Array.isArray(lab02.stage02.paradigms)) ? lab02.stage02.paradigms : [];
    var l2s3 = (lab02.stage03 && Array.isArray(lab02.stage03.priorityAlternatives)) ? lab02.stage03.priorityAlternatives : [];
    var l2s4 = lab02.stage04 || {};
    var l2s5 = lab02.stage05 || {};
    var l2Econ = lab02Calc.economicValue || {};

    var formatParadigmCell = function (p) {
      if (!p || !p.currentParadigm) return '';
      var tag = p.evidenceClassification === 'hecho_comprobado' ? 'Hecho comprobado' : 'Supuesto pendiente';
      return '[' + tag + '] ' + p.currentParadigm;
    };

    var altsSummary = [];
    for (var ai = 0; ai < l2s3.length; ai++) {
      if (l2s3[ai] && l2s3[ai].alternative) {
        altsSummary.push((ai + 1) + '. ' + l2s3[ai].alternative);
      }
    }

    var benefitLabels = {
      reduccion_costos: 'Reducción de costos',
      liberacion_tiempo: 'Liberación de tiempo operativo',
      incremento_ingresos: 'Incremento de ingresos'
    };

    var econValueCell = l2Econ.status === 'calculated' && l2Econ.totalPotentialValue !== null
      ? '$' + Number(l2Econ.totalPotentialValue).toFixed(2)
      : (l2s4.isBaselinePending ? 'Línea base pendiente' : '');

    if (lab02Sheet) {
      upsertRowBySingleKey_(
        lab02Sheet,
        12,
        verifiedUser.sub,
        [
          sanitizeSheetText_(studentDisplayName),
          sanitizeSheetText_(l2s1.companyName || orgName),
          sanitizeSheetText_(l2s1.interventionArea || ''),
          sanitizeSheetText_(Array.isArray(l2s1.competitiveAttributes) ? l2s1.competitiveAttributes.join(', ') : ''),
          sanitizeSheetText_(formatParadigmCell(l2s2[0])),
          sanitizeSheetText_(formatParadigmCell(l2s2[1])),
          sanitizeSheetText_(altsSummary.join(' | ')),
          sanitizeSheetText_(l2s4.indicatorName || ''),
          sanitizeSheetText_(benefitLabels[l2s4.benefitType] || ''),
          sanitizeSheetText_(econValueCell),
          sanitizeSheetText_(l2s5.executiveOpportunityStatement || ''),
          sanitizeSheetText_(verifiedUser.sub)
        ],
        []
      );
    }

    // Registrar indicador económico de Lab 02 en pestaña INDICADORES si fue definido
    if (l2s4.indicatorName && String(l2s4.indicatorName).trim()) {
      var l2IndKey = verifiedUser.sub + '::lab-02::ind-valor';
      upsertRowBySingleKey_(
        indicatorsSheet,
        10,
        l2IndKey,
        [
          sanitizeSheetText_(studentDisplayName),
          sanitizeSheetText_(l2s1.companyName || orgName),
          'Laboratorio 02',
          sanitizeSheetText_(l2s4.indicatorName),
          sanitizeSheetText_(l2s4.isBaselinePending ? 'Pendiente de determinar' : (l2s4.currentSituation !== null && l2s4.currentSituation !== undefined ? String(l2s4.currentSituation) : '')),
          sanitizeSheetText_(l2s4.proposedTarget !== null && l2s4.proposedTarget !== undefined ? String(l2s4.proposedTarget) : ''),
          sanitizeSheetText_(l2s4.indicatorUnit || ''),
          sanitizeSheetText_(l2Econ.summaryLabel || econValueCell),
          sanitizeSheetText_(l2s4.baselinePendingPlan || l2s4.pendingAssumptions || ''),
          sanitizeSheetText_(l2IndKey)
        ],
        []
      );
    }
  }
}

/**
 * Devuelve el resumen ejecutivo y tabla de seguimiento completo para el PANEL DOCENTE.
 */
function handleGetTeacherDashboard_(authContext) {
  requireProfessorRole_(authContext);
  var infra = ensureInfrastructure_();
  var ss = infra.spreadsheet;

  var studentsSheet = ss.getSheetByName(KINO_CONFIG.SHEETS.STUDENTS);
  var labsSheet = ss.getSheetByName(KINO_CONFIG.SHEETS.LABS);
  var authSheet = ss.getSheetByName(KINO_CONFIG.SHEETS.AUTHORIZATIONS);

  var studentsById = {};
  if (studentsSheet.getLastRow() >= 2) {
    var sRows = studentsSheet.getRange(2, 1, studentsSheet.getLastRow() - 1, 7).getValues();
    for (var i = 0; i < sRows.length; i++) {
      var sid = String(sRows[i][0] || '').trim();
      if (sid) {
        studentsById[sid] = {
          studentId: sid,
          studentName: String(sRows[i][1] || ''),
          email: String(sRows[i][2] || ''),
          organizationName: String(sRows[i][3] || ''),
          registeredAt: String(sRows[i][4] || ''),
          lastAccessAt: String(sRows[i][5] || ''),
          overallProgress: String(sRows[i][6] || '0%')
        };
      }
    }
  }

  var labRecords = [];
  var startedCount = 0;
  var completedCount = 0;
  var evidencesReceivedCount = 0;
  var progressSum = 0;

  if (labsSheet.getLastRow() >= 2) {
    var lRows = labsSheet.getRange(2, 1, labsSheet.getLastRow() - 1, 12).getValues();
    for (var j = 0; j < lRows.length; j++) {
      var studentId = String(lRows[j][0] || '').trim();
      if (!studentId) continue;
      var studentInfo = studentsById[studentId] || {};
      var status = String(lRows[j][4] || 'Disponible');
      var progressStr = String(lRows[j][5] || '0').replace('%', '').trim();
      var progressNum = Number(progressStr) || 0;
      var pdfUrl = String(lRows[j][10] || '').trim();
      var jsonUrl = String(lRows[j][11] || '').trim();

      if (status === 'En progreso' || status === 'Completado' || progressNum > 0) {
        startedCount++;
      }
      if (status === 'Completado') {
        completedCount++;
      }
      if (pdfUrl) {
        evidencesReceivedCount++;
      }
      progressSum += progressNum;

      labRecords.push({
        studentId: studentId,
        studentName: String(lRows[j][1] || studentInfo.studentName || 'Sin nombre'),
        email: studentInfo.email || '',
        organizationName: studentInfo.organizationName || 'Sin registrar',
        labNumber: String(lRows[j][2] || '01'),
        labName: String(lRows[j][3] || ''),
        status: status,
        progressPercent: progressNum,
        currentStage: String(lRows[j][6] || 'Etapa 01'),
        startedAt: String(lRows[j][7] || ''),
        updatedAt: String(lRows[j][8] || ''),
        completedAt: String(lRows[j][9] || ''),
        pdfUrl: pdfUrl,
        jsonUrl: jsonUrl
      });
    }
  }

  var authorizations = [];
  if (authSheet.getLastRow() >= 2) {
    var aRows = authSheet.getRange(2, 1, authSheet.getLastRow() - 1, 6).getValues();
    for (var k = 0; k < aRows.length; k++) {
      var em = String(aRows[k][0] || '').toLowerCase().trim();
      if (!em) continue;
      authorizations.push({
        email: em,
        status: String(aRows[k][1] || 'PENDIENTE').toUpperCase().trim(),
        name: String(aRows[k][2] || ''),
        googleSub: String(aRows[k][3] || ''),
        registeredAt: String(aRows[k][4] || ''),
        authorizedBy: String(aRows[k][5] || '')
      });
    }
  }

  var registeredStudentsCount = Object.keys(studentsById).length;
  var averageProgress = labRecords.length > 0 ? Math.round(progressSum / labRecords.length) : 0;
  var pendingActivities = Math.max(0, Math.max(registeredStudentsCount, labRecords.length) - completedCount);

  labRecords.sort(function (a, b) {
    return a.updatedAt < b.updatedAt ? 1 : -1;
  });

  return {
    metrics: {
      registeredStudents: registeredStudentsCount,
      labsStarted: startedCount,
      labsCompleted: completedCount,
      evidencesReceived: evidencesReceivedCount,
      averageProgressPercent: averageProgress,
      pendingActivities: pendingActivities
    },
    rows: labRecords,
    authorizations: authorizations,
    authPolicyMode: getAuthPolicyMode_(),
    links: {
      spreadsheetUrl: ss.getUrl(),
      rootFolderUrl: 'https://drive.google.com/drive/folders/' + infra.rootFolder.getId(),
      dossiersFolderUrl: 'https://drive.google.com/drive/folders/' + infra.dossiersFolder.getId()
    }
  };
}

/**
 * Permite al profesor consultar el expediente completo, matrices, indicadores, PDF y entregas anteriores de un estudiante.
 */
function handleGetTeacherStudentDetail_(authContext, payload) {
  requireProfessorRole_(authContext);
  var studentId = payload && payload.studentId ? String(payload.studentId).trim() : '';
  if (!studentId) {
    throw createServiceError_('MISSING_STUDENT_ID', 'Se requiere el identificador del estudiante.');
  }

  var infra = ensureInfrastructure_();
  var indexContainer = loadStudentIndex_(infra.databaseFolder);
  var record = indexContainer.data.studentsBySub[studentId] || null;
  var studentFolder = record ? tryGetActiveFolderById_(record.folderId) : null;

  var dossierText = null;
  var jsonUrl = '';

  if (studentFolder) {
    var files = studentFolder.getFilesByName(KINO_CONFIG.DOSSIER_JSON_FILENAME);
    while (files.hasNext()) {
      var f = files.next();
      if (!f.isTrashed()) {
        dossierText = f.getBlob().getDataAsString('UTF-8');
        jsonUrl = 'https://drive.google.com/file/d/' + f.getId() + '/view';
        break;
      }
    }
  }

  if (!dossierText) {
    var mirrorFiles = infra.databaseFolder.getFilesByName('expediente_' + studentId + '.json');
    while (mirrorFiles.hasNext()) {
      var mf = mirrorFiles.next();
      if (!mf.isTrashed()) {
        dossierText = mf.getBlob().getDataAsString('UTF-8');
        break;
      }
    }
  }

  var parsedDossier = dossierText ? JSON.parse(dossierText) : null;
  var evidences = studentFolder ? listStudentPdfEvidences_(studentFolder) : [];
  var previousDeliveries = studentFolder ? listVersionHistoryFiles_(studentFolder) : [];

  return {
    studentId: studentId,
    studentFolderUrl: studentFolder ? 'https://drive.google.com/drive/folders/' + studentFolder.getId() : '',
    jsonUrl: jsonUrl,
    dossier: parsedDossier,
    evidences: evidences,
    previousDeliveries: previousDeliveries
  };
}

/**
 * Permite al profesor autorizar o revocar uno o varios correos electrónicos de estudiantes.
 */
function handleTeacherManageAuthorizations_(authContext, payload) {
  requireProfessorRole_(authContext);
  var infra = ensureInfrastructure_();
  var authSheet = infra.spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.AUTHORIZATIONS);
  var rawEmails = Array.isArray(payload.emails) ? payload.emails : [];
  var targetStatus = String(payload.status || 'ACTIVO').toUpperCase().trim() === 'REVOCADO' ? 'REVOCADO' : 'ACTIVO';
  var nowIso = new Date().toISOString();
  var processed = 0;

  for (var i = 0; i < rawEmails.length; i++) {
    var email = String(rawEmails[i] || '').toLowerCase().trim();
    if (!email || email.indexOf('@') === -1) continue;
    if (email === KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase()) continue;

    upsertRowBySingleKey_(
      authSheet,
      1,
      email,
      [
        sanitizeSheetText_(email),
        targetStatus,
        '',
        '',
        nowIso,
        sanitizeSheetText_(authContext.user.email)
      ],
      [3, 4, 5]
    );
    processed++;
  }

  return {
    updatedCount: processed,
    status: targetStatus
  };
}

/**
 * Permite al profesor cambiar la política general de autorización (ALLOWLIST vs OPEN_AUTHENTICATED).
 */
function handleTeacherSetAuthPolicy_(authContext, payload) {
  requireProfessorRole_(authContext);
  var nextMode = setAuthPolicyMode_(payload && payload.mode ? String(payload.mode) : 'ALLOWLIST');
  return {
    authPolicyMode: nextMode
  };
}


// ==================== Código.gs ====================
/**
 * Kino Consulting Lab - Backend
 * Archivo: Código.gs
 * Punto de entrada Web App (doGet / doPost), control de concurrencia y utilidades de configuración inicial.
 */

/**
 * Endpoint GET informativo (sin exponer ningún dato académico).
 */
function doGet() {
  return buildJsonResponse_({
    ok: true,
    service: KINO_CONFIG.SERVICE_NAME,
    version: KINO_CONFIG.SERVICE_VERSION,
    configuredClientId: Boolean(getConfiguredGoogleClientId_()),
    serverTime: new Date().toISOString()
  });
}

/**
 * Endpoint POST principal compatible con GitHub Pages sin preflight CORS (Content-Type: text/plain;charset=utf-8).
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw createServiceError_('EMPTY_REQUEST', 'Solicitud vacía.');
    }

    var reqBody = JSON.parse(e.postData.contents);
    var action = String(reqBody.action || '').trim();
    var payload = reqBody.payload || {};

    if (action === 'health.ping') {
      return buildJsonResponse_({
        ok: true,
        data: {
          service: KINO_CONFIG.SERVICE_NAME,
          version: KINO_CONFIG.SERVICE_VERSION,
          configuredClientId: Boolean(getConfiguredGoogleClientId_())
        },
        serverTime: new Date().toISOString()
      });
    }

    // Inicio de sesión: permite informar al estudiante si su cuenta está pendiente de autorización
    if (action === 'auth.login') {
      return withScriptLock_(function () {
        var authCtx = authenticateAndAuthorize_(reqBody, true);
        return buildJsonResponse_({
          ok: true,
          data: {
            user: authCtx.user,
            authorized: authCtx.authorized,
            authorizationStatus: authCtx.authorizationStatus,
            sessionToken: authCtx.session ? authCtx.session.token : null,
            sessionExpiresAt: authCtx.session ? authCtx.session.expiresAt : null
          },
          serverTime: new Date().toISOString()
        });
      });
    }

    // Todas las demás acciones exigen autenticación válida y autorización activa en el servidor
    var authContext = authenticateAndAuthorize_(reqBody, false);
    var resultData = null;

    switch (action) {
      case 'dossier.get':
        resultData = handleGetStudentDossier_(authContext);
        break;

      case 'dossier.sync':
        resultData = withScriptLock_(function () {
          return handleSyncStudentDossier_(authContext, payload);
        });
        break;

      case 'dossier.conflictBackup':
        resultData = withScriptLock_(function () {
          return handleSaveConflictBackup_(authContext, payload);
        });
        break;

      case 'lab.finalize':
        resultData = withScriptLock_(function () {
          return handleFinalizeStudentLab_(authContext, payload);
        });
        break;

      case 'teacher.dashboard':
        resultData = handleGetTeacherDashboard_(authContext);
        break;

      case 'teacher.studentDetail':
        resultData = handleGetTeacherStudentDetail_(authContext, payload);
        break;

      case 'teacher.authorizeEmails':
        resultData = withScriptLock_(function () {
          return handleTeacherManageAuthorizations_(authContext, payload);
        });
        break;

      case 'teacher.setAuthPolicy':
        resultData = withScriptLock_(function () {
          return handleTeacherSetAuthPolicy_(authContext, payload);
        });
        break;

      default:
        throw createServiceError_('UNKNOWN_ACTION', 'Acción no reconocida por el servidor: ' + action);
    }

    return buildJsonResponse_({
      ok: true,
      data: resultData,
      refreshedSessionToken: authContext.session ? authContext.session.token : undefined,
      refreshedSessionExpiresAt: authContext.session ? authContext.session.expiresAt : undefined,
      serverTime: new Date().toISOString()
    });
  } catch (err) {
    var errorCode = err && err.errorCode ? String(err.errorCode) : 'INTERNAL_ERROR';
    var errorMessage = err && err.message ? String(err.message) : 'Error interno en el servicio de sincronización.';
    return buildJsonResponse_({
      ok: false,
      errorCode: errorCode,
      error: errorMessage,
      serverTime: new Date().toISOString()
    });
  }
}

/**
 * Ejecuta operaciones de escritura bajo un bloqueo de concurrencia para evitar duplicados cuando varios
 * estudiantes sincronizan simultáneamente en el aula.
 */
function withScriptLock_(callback) {
  var lock = LockService.getScriptLock();
  var acquired = lock.tryLock(25000);
  if (!acquired) {
    throw createServiceError_('SERVER_BUSY', 'El servidor está procesando entregas simultáneas. Intenta nuevamente en unos segundos.');
  }
  try {
    return callback();
  } finally {
    lock.releaseLock();
  }
}

/**
 * Construye una respuesta JSON estándar para Apps Script ContentService.
 */
function buildJsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * ============================================================================
 * FUNCIONES DE INICIALIZACIÓN MANUAL PARA EL PROFESOR EN EL EDITOR APPS SCRIPT
 * ============================================================================
 *
 * 1. Ejecuta `inicializarKinoConsultingLab()` una vez desde el editor de Google Apps Script
 *    para conceder permisos de Drive/Sheets y crear automáticamente las carpetas y la hoja
 *    "Seguimiento académico - Kino Consulting Lab".
 */
function inicializarKinoConsultingLab() {
  assertDeployerIsProfessor_();
  var infra = ensureInfrastructure_();
  getOrCreateSessionSecret_();
  Logger.log('Infraestructura inicializada correctamente:');
  Logger.log('Carpeta Kino Consulting Lab: https://drive.google.com/drive/folders/' + infra.rootFolder.getId());
  Logger.log('Hoja de seguimiento: ' + infra.spreadsheet.getUrl());
}

/**
 * 2. Ejecuta `guardarClientIdDeGoogle('TU_CLIENT_ID.apps.googleusercontent.com')` o configura
 *    la propiedad `GOOGLE_CLIENT_ID` en Configuración del proyecto -> Propiedades de secuencia de comandos.
 */
function guardarClientIdDeGoogle(clientId) {
  if (!clientId || String(clientId).indexOf('.apps.googleusercontent.com') === -1) {
    throw new Error('Proporciona un OAuth Client ID válido que termine en .apps.googleusercontent.com');
  }
  getScriptProps_().setProperty('GOOGLE_CLIENT_ID', String(clientId).trim());
  Logger.log('GOOGLE_CLIENT_ID guardado exitosamente.');
}

