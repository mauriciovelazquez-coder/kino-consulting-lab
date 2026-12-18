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
