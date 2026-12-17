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
  var completedLabsCount = Array.isArray(exportedDossier.completedLabIds) ? exportedDossier.completedLabIds.length : 0;
  var overallProgress = Math.round(((completedLabsCount + (!lab01.completed ? lab01Progress / 100 : 0)) / 7) * 100);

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

  // 2. Pestaña LABORATORIOS (clave compuesta: ID del estudiante + Número de laboratorio; conserva Fecha de inicio en Columna 8 y Enlace PDF en Columna 11 si ya existía)
  var labsSheet = spreadsheet.getSheetByName(KINO_CONFIG.SHEETS.LABS);
  var labId = meta.labId || 'lab-01';
  var labCatalogEntry = LAB_CATALOG[labId] || LAB_CATALOG['lab-01'];
  var labStatusLabel = lab01.completed
    ? 'Completado'
    : lab01Progress > 0 || Number(lab01.currentStage || 1) > 1
      ? 'En progreso'
      : 'Disponible';
  var currentStageLabel =
    Number(lab01.currentStage || 1) === 7
      ? 'Resumen y Evidencia'
      : 'Etapa 0' + Number(lab01.currentStage || 1);

  var preserveColsLab = meta.pdfUrl ? [8] : [8, 11];
  if (!meta.completedAt && !lab01.completedAt) {
    preserveColsLab.push(10);
  }

  upsertRowByCompositeKey_(
    labsSheet,
    1,
    verifiedUser.sub,
    3,
    labCatalogEntry.number,
    [
      sanitizeSheetText_(verifiedUser.sub),
      sanitizeSheetText_(studentDisplayName),
      sanitizeSheetText_(labCatalogEntry.number),
      sanitizeSheetText_(labCatalogEntry.name),
      sanitizeSheetText_(labStatusLabel),
      lab01Progress + '%',
      sanitizeSheetText_(currentStageLabel),
      exportedDossier.createdAt || nowIso,
      exportedDossier.updatedAt || nowIso,
      meta.completedAt || lab01.completedAt || '',
      meta.pdfUrl || '',
      meta.jsonUrl || ''
    ],
    preserveColsLab
  );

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
