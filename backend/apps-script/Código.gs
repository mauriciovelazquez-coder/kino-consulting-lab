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
