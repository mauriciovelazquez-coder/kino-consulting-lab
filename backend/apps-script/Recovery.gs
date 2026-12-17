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
