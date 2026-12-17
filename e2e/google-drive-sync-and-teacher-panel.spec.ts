import { expect, test, type BrowserContext, type Page } from '@playwright/test';

async function triggerGoogleCredentialInPage(page: Page, idToken: string) {
  await page.evaluate(async (tok) => {
    const g = globalThis as unknown as {
      __KINO_GOOGLE_CREDENTIAL_HANDLER__?: (t: string) => Promise<void>;
    };
    if (g.__KINO_GOOGLE_CREDENTIAL_HANDLER__) {
      await g.__KINO_GOOGLE_CREDENTIAL_HANDLER__(tok);
    }
  }, idToken);
}

async function dispatchConnectivityEvent(page: Page, eventName: 'online' | 'offline') {
  await page.evaluate((ev) => {
    const g = globalThis as unknown as {
      dispatchEvent: (e: Event) => boolean;
      Event: new (type: string) => Event;
    };
    g.dispatchEvent(new g.Event(ev));
  }, eventName);
}

/**
 * Simulador realista en memoria del backend Google Apps Script (Kino Consulting Lab - Backend)
 * para verificar de extremo a extremo los 15 escenarios de autenticación, sincronización en 3 niveles,
 * desconexión/reconexión, entrega PDF en Drive, hojas de Google Sheets sin duplicados, aislamiento
 * entre estudiantes, conflictos de versión y seguridad del Panel Docente usando solo datos ficticios.
 */
function createInMemoryAppsScriptBackend() {
  const PROFESSOR_EMAIL = 'mauriciovelazquez@espacio3i.com';

  const tokenDirectory: Record<
    string,
    { sub: string; email: string; name: string; picture: string }
  > = {
    'mock-id-token-student-valeria': {
      sub: 'google-sub-valeria-1001',
      email: 'valeria.soto.ficticia@unikino.mx',
      name: 'Valeria Soto Mendívil',
      picture: '',
    },
    'mock-id-token-student-diego': {
      sub: 'google-sub-diego-1002',
      email: 'diego.ramirez.ficticio@unikino.mx',
      name: 'Diego Ramírez Félix',
      picture: '',
    },
    'mock-id-token-professor': {
      sub: 'google-sub-prof-0001',
      email: PROFESSOR_EMAIL,
      name: 'MC Carlos Mauricio Velázquez Camargo',
      picture: '',
    },
  };

  const sessionDirectory = new Map<
    string,
    { sub: string; email: string; name: string; role: 'ESTUDIANTE' | 'PROFESOR' }
  >();

  const authorizations = new Map<
    string,
    { email: string; status: 'ACTIVO' | 'PENDIENTE' | 'REVOCADO'; name: string; sub: string }
  >([
    [
      'valeria.soto.ficticia@unikino.mx',
      {
        email: 'valeria.soto.ficticia@unikino.mx',
        status: 'ACTIVO',
        name: 'Valeria Soto Mendívil',
        sub: 'google-sub-valeria-1001',
      },
    ],
    [
      'diego.ramirez.ficticio@unikino.mx',
      {
        email: 'diego.ramirez.ficticio@unikino.mx',
        status: 'ACTIVO',
        name: 'Diego Ramírez Félix',
        sub: 'google-sub-diego-1002',
      },
    ],
  ]);

  // Carpetas únicas por estudiante (clave inmutable: sub)
  const driveStudentFolders = new Map<
    string,
    {
      folderName: string;
      dossierJson: Record<string, unknown> | null;
      pdfBytesLength: number;
      pdfHeader: string;
      pdfUrl: string;
      jsonUrl: string;
      versionHistory: Array<{
        fileId: string;
        fileName: string;
        mimeType: string;
        updatedAt: string;
        sizeBytes: number;
        url: string;
      }>;
    }
  >();

  // Tablas de Google Sheets (clave única para comprobar cero duplicados)
  const sheetsStudents = new Map<
    string,
    {
      studentId: string;
      name: string;
      email: string;
      organization: string;
      registeredAt: string;
      lastAccessAt: string;
      overallProgress: string;
    }
  >();

  const sheetsLabs = new Map<
    string,
    {
      studentId: string;
      studentName: string;
      email: string;
      organizationName: string;
      labNumber: string;
      labName: string;
      status: string;
      progressPercent: number;
      currentStage: string;
      startedAt: string;
      updatedAt: string;
      completedAt: string;
      pdfUrl: string;
      jsonUrl: string;
    }
  >();

  const sheetsFormulaSanitizedLog: string[] = [];
  let failNextFinalize = false;
  let demoSyncAttempts = 0;

  function sanitizeSheetCell(val: unknown): string {
    const str = String(val ?? '');
    if (/^\s*[=+\-@]/.test(str)) {
      const sanitized = `'${str}`;
      sheetsFormulaSanitizedLog.push(sanitized);
      return sanitized;
    }
    return str;
  }

  function resolveAuth(body: { idToken?: string; sessionToken?: string }) {
    if (body.idToken) {
      const userEntry = tokenDirectory[body.idToken];
      if (!userEntry) {
        return { errorCode: 'AUTH_EXPIRED', error: 'Token inválido.' } as const;
      }
      const role: 'ESTUDIANTE' | 'PROFESOR' =
        userEntry.email === PROFESSOR_EMAIL ? 'PROFESOR' : 'ESTUDIANTE';
      const sessionToken = `sess-${userEntry.sub}-${Date.now()}`;
      sessionDirectory.set(sessionToken, {
        sub: userEntry.sub,
        email: userEntry.email,
        name: userEntry.name,
        role,
      });
      return {
        user: { ...userEntry, role },
        sessionToken,
      } as const;
    }

    if (body.sessionToken) {
      const sess = sessionDirectory.get(body.sessionToken);
      if (!sess) {
        return { errorCode: 'AUTH_EXPIRED', error: 'Sesión expirada.' } as const;
      }
      return {
        user: { ...sess, picture: '' },
        sessionToken: body.sessionToken,
      } as const;
    }

    return { errorCode: 'AUTH_REQUIRED', error: 'Autenticación requerida.' } as const;
  }

  function upsertStudentTracking(
    user: { sub: string; email: string; name: string },
    dossier: Record<string, unknown>,
    pdfUrl: string,
    jsonUrl: string,
    completedAt?: string
  ) {
    const now = new Date().toISOString();
    const org = (dossier.organizationProfile ?? {}) as Record<string, string>;
    const labs = (dossier.labs ?? {}) as {
      lab01?: {
        completed?: boolean;
        completedAt?: string | null;
        currentStage?: number;
        calculated?: { progressPercent?: number };
        stage06?: { executiveStatement?: string };
      };
    };
    const lab01 = labs.lab01 ?? {};
    const progress = Number(lab01.calculated?.progressPercent ?? 0);
    const studentName = sanitizeSheetCell(org.studentName?.trim() || user.name);
    const orgName = sanitizeSheetCell(org.organizationName?.trim() || 'Pendiente');
    sanitizeSheetCell(lab01.stage06?.executiveStatement ?? '');

    const prevStudent = sheetsStudents.get(user.sub);
    sheetsStudents.set(user.sub, {
      studentId: user.sub,
      name: studentName,
      email: user.email,
      organization: orgName,
      registeredAt: prevStudent?.registeredAt ?? now,
      lastAccessAt: now,
      overallProgress: `${Math.round(progress / 7)}%`,
    });

    const labKey = `${user.sub}::01`;
    const prevLab = sheetsLabs.get(labKey);
    sheetsLabs.set(labKey, {
      studentId: user.sub,
      studentName,
      email: user.email,
      organizationName: orgName,
      labNumber: '01',
      labName: 'Identificación de un reto de competitividad organizacional',
      status: lab01.completed ? 'Completado' : progress > 0 ? 'En progreso' : 'Disponible',
      progressPercent: progress,
      currentStage:
        lab01.currentStage === 7
          ? 'Resumen y Evidencia'
          : `Etapa 0${lab01.currentStage ?? 1}`,
      startedAt: prevLab?.startedAt ?? now,
      updatedAt: String(dossier.updatedAt ?? now),
      completedAt: completedAt ?? lab01.completedAt ?? prevLab?.completedAt ?? '',
      pdfUrl: pdfUrl || prevLab?.pdfUrl || '',
      jsonUrl,
    });
  }

  return {
    setFailNextFinalize(val: boolean) {
      failNextFinalize = val;
    },
    getStats() {
      return {
        studentFoldersCount: driveStudentFolders.size,
        sheetsStudentsCount: sheetsStudents.size,
        sheetsLabsCount: sheetsLabs.size,
        demoSyncAttempts,
        sheetsFormulaSanitizedLog,
        valeriaFolder: driveStudentFolders.get('google-sub-valeria-1001'),
      };
    },
    async attachToContext(context: BrowserContext) {
      // Configurar google-config.json de prueba para apuntar al endpoint simulado
      await context.route('**/google-config.json', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            googleClientId: '999999999999-kinotest.apps.googleusercontent.com',
            appsScriptUrl: 'https://script.google.com/macros/s/e2e-mock-kino-backend/exec',
            professorEmail: PROFESSOR_EMAIL,
            courseDriveFolderId: '1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf',
          }),
        });
      });

      // Stub limpio de Google Identity Services para pruebas automatizadas sin red externa
      await context.route('https://accounts.google.com/gsi/client', async (route) => {
        await route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: `
            window.google = {
              accounts: {
                id: {
                  initialize: function() {},
                  renderButton: function(el) {
                    if (el) el.innerHTML = '<div data-testid="gis-rendered-btn">Google Sign-In Ready</div>';
                  },
                  prompt: function() {},
                  disableAutoSelect: function() {}
                }
              }
            };
          `,
        });
      });

      // Endpoint simulado de Google Apps Script
      await context.route(
        'https://script.google.com/macros/s/e2e-mock-kino-backend/exec',
        async (route) => {
          const req = route.request();
          const rawBody = req.postData() ?? '{}';
          const parsed = JSON.parse(rawBody) as {
            action: string;
            idToken?: string;
            sessionToken?: string;
            payload?: Record<string, unknown>;
          };

          const auth = resolveAuth(parsed);
          if ('errorCode' in auth) {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: false,
                errorCode: auth.errorCode,
                error: auth.error,
              }),
            });
            return;
          }

          const { user, sessionToken } = auth;
          const payload = parsed.payload ?? {};

          if (parsed.action === 'auth.login') {
            const authRow = authorizations.get(user.email);
            const status =
              user.role === 'PROFESOR'
                ? 'ACTIVO'
                : authRow?.status ?? 'PENDIENTE';
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  user,
                  authorized: status === 'ACTIVO',
                  authorizationStatus: status,
                  sessionToken,
                  sessionExpiresAt: new Date(Date.now() + 3600_000).toISOString(),
                },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }

          if (parsed.action === 'dossier.get') {
            const folder = driveStudentFolders.get(user.sub);
            if (!folder || !folder.dossierJson) {
              await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                  ok: true,
                  data: {
                    exists: false,
                    dossier: null,
                    cloudUpdatedAt: null,
                    evidences: [],
                    versionsCount: 0,
                  },
                  serverTime: new Date().toISOString(),
                }),
              });
              return;
            }

            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  exists: true,
                  dossier: folder.dossierJson,
                  cloudUpdatedAt: String(folder.dossierJson.updatedAt ?? ''),
                  jsonUrl: folder.jsonUrl,
                  evidences: folder.pdfUrl
                    ? [
                        {
                          labId: 'lab-01',
                          labNumber: '01',
                          fileName: 'Laboratorio 01.pdf',
                          fileId: `pdf-${user.sub}`,
                          url: folder.pdfUrl,
                          updatedAt: String(folder.dossierJson.updatedAt ?? ''),
                          sizeBytes: folder.pdfBytesLength,
                        },
                      ]
                    : [],
                  versionsCount: folder.versionHistory.length,
                },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }

          if (parsed.action === 'dossier.sync') {
            if (payload.isDemo === true) {
              demoSyncAttempts++;
              await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                  ok: false,
                  errorCode: 'DEMO_SYNC_FORBIDDEN',
                  error: 'No se sincronizan expedientes demo.',
                }),
              });
              return;
            }

            const dossierObj = payload.dossier as Record<string, unknown>;
            const org = (dossierObj.organizationProfile ?? {}) as Record<string, string>;
            const syncedAt = new Date().toISOString();
            const existing = driveStudentFolders.get(user.sub);
            const jsonUrl = `https://drive.google.com/file/d/json-${user.sub}/view`;

            driveStudentFolders.set(user.sub, {
              folderName: org.studentName?.trim() || user.name,
              dossierJson: { ...dossierObj, cloudSyncedAt: syncedAt },
              pdfBytesLength: existing?.pdfBytesLength ?? 0,
              pdfHeader: existing?.pdfHeader ?? '',
              pdfUrl: existing?.pdfUrl ?? '',
              jsonUrl,
              versionHistory: existing?.versionHistory ?? [],
            });

            upsertStudentTracking(user, dossierObj, existing?.pdfUrl ?? '', jsonUrl);

            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  synced: true,
                  syncedAt,
                  studentFolderName: org.studentName?.trim() || user.name,
                  jsonFileId: `json-${user.sub}`,
                  jsonUrl,
                  pdfUrl: existing?.pdfUrl ?? '',
                },
                serverTime: syncedAt,
              }),
            });
            return;
          }

          if (parsed.action === 'dossier.conflictBackup') {
            const existing = driveStudentFolders.get(user.sub);
            if (existing) {
              existing.versionHistory.unshift({
                fileId: `ver-conflict-${Date.now()}`,
                fileName: `Expediente_Respaldo_Conflicto_${Date.now()}.json`,
                mimeType: 'application/json',
                updatedAt: new Date().toISOString(),
                sizeBytes: 2048,
                url: `https://drive.google.com/file/d/ver-conflict-${Date.now()}/view`,
              });
            }
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: { backedUp: true, backedUpAt: new Date().toISOString() },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }

          if (parsed.action === 'lab.finalize') {
            if (failNextFinalize) {
              failNextFinalize = false;
              await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                  ok: false,
                  errorCode: 'SERVER_BUSY',
                  error: 'Fallo temporal simulado de red al guardar en Google Drive.',
                }),
              });
              return;
            }

            const pdfBase64 = String(payload.pdfBase64 ?? '');
            const pdfBuffer = Buffer.from(pdfBase64, 'base64');
            const pdfHeader = pdfBuffer.subarray(0, 5).toString('utf8');
            const dossierObj = payload.dossier as Record<string, unknown>;
            const org = (dossierObj.organizationProfile ?? {}) as Record<string, string>;
            const completedAt = new Date().toISOString();
            const pdfUrl = `https://drive.google.com/file/d/pdf-${user.sub}/view`;
            const jsonUrl = `https://drive.google.com/file/d/json-${user.sub}/view`;

            const existing = driveStudentFolders.get(user.sub);
            const history = existing?.versionHistory ?? [];
            history.unshift({
              fileId: `hist-pdf-${Date.now()}`,
              fileName: 'Laboratorio_01_Entrega_2026-12-17.pdf',
              mimeType: 'application/pdf',
              updatedAt: completedAt,
              sizeBytes: pdfBuffer.byteLength,
              url: pdfUrl,
            });

            driveStudentFolders.set(user.sub, {
              folderName: org.studentName?.trim() || user.name,
              dossierJson: { ...dossierObj, updatedAt: completedAt, cloudSyncedAt: completedAt },
              pdfBytesLength: pdfBuffer.byteLength,
              pdfHeader,
              pdfUrl,
              jsonUrl,
              versionHistory: history,
            });

            upsertStudentTracking(user, dossierObj, pdfUrl, jsonUrl, completedAt);

            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  evidenceDelivered: true,
                  professorAccessConfirmed: true,
                  completedAt,
                  syncedAt: completedAt,
                  labId: 'lab-01',
                  pdfFileName: 'Laboratorio 01.pdf',
                  pdfFileId: `pdf-${user.sub}`,
                  pdfUrl,
                  jsonFileId: `json-${user.sub}`,
                  jsonUrl,
                  studentFolderName: org.studentName?.trim() || user.name,
                },
                serverTime: completedAt,
              }),
            });
            return;
          }

          // Rutas exclusivas del profesor
          if (user.role !== 'PROFESOR') {
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: false,
                errorCode: 'FORBIDDEN_PROFESSOR_ONLY',
                error: 'Acceso exclusivo para el profesor titular autorizado.',
              }),
            });
            return;
          }

          if (parsed.action === 'teacher.dashboard') {
            const rows = Array.from(sheetsLabs.values());
            const completedCount = rows.filter((r) => r.status === 'Completado').length;
            const evidencesCount = rows.filter((r) => Boolean(r.pdfUrl)).length;
            const avg =
              rows.length > 0
                ? Math.round(
                    rows.reduce((acc, r) => acc + r.progressPercent, 0) / rows.length
                  )
                : 0;

            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  metrics: {
                    registeredStudents: sheetsStudents.size,
                    labsStarted: rows.length,
                    labsCompleted: completedCount,
                    evidencesReceived: evidencesCount,
                    averageProgressPercent: avg,
                    pendingActivities: Math.max(0, rows.length - completedCount),
                  },
                  rows,
                  authorizations: Array.from(authorizations.values()).map((a) => ({
                    email: a.email,
                    status: a.status,
                    name: a.name,
                    googleSub: a.sub,
                    registeredAt: new Date().toISOString(),
                    authorizedBy: PROFESSOR_EMAIL,
                  })),
                  authPolicyMode: 'ALLOWLIST',
                  links: {
                    spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/mock-sheet',
                    rootFolderUrl: 'https://drive.google.com/drive/folders/mock-root',
                    dossiersFolderUrl: 'https://drive.google.com/drive/folders/mock-dossiers',
                  },
                },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }

          if (parsed.action === 'teacher.studentDetail') {
            const studentId = String(payload.studentId ?? '');
            const folder = driveStudentFolders.get(studentId);
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: {
                  studentId,
                  studentFolderUrl: `https://drive.google.com/drive/folders/folder-${studentId}`,
                  jsonUrl: folder?.jsonUrl ?? '',
                  dossier: folder?.dossierJson ?? null,
                  evidences: folder?.pdfUrl
                    ? [
                        {
                          labId: 'lab-01',
                          labNumber: '01',
                          fileName: 'Laboratorio 01.pdf',
                          fileId: `pdf-${studentId}`,
                          url: folder.pdfUrl,
                          updatedAt: new Date().toISOString(),
                          sizeBytes: folder.pdfBytesLength,
                        },
                      ]
                    : [],
                  previousDeliveries: folder?.versionHistory ?? [],
                },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }

          if (parsed.action === 'teacher.authorizeEmails') {
            const emails = (payload.emails as string[]) ?? [];
            const status =
              (payload.status as 'ACTIVO' | 'REVOCADO') === 'REVOCADO'
                ? 'REVOCADO'
                : 'ACTIVO';
            for (const em of emails) {
              authorizations.set(em, {
                email: em,
                status,
                name: '',
                sub: '',
              });
            }
            await route.fulfill({
              status: 200,
              contentType: 'application/json',
              body: JSON.stringify({
                ok: true,
                data: { updatedCount: emails.length, status },
                serverTime: new Date().toISOString(),
              }),
            });
            return;
          }
        }
      );
    },
  };
}

test.describe('Sincronización Google Drive, Recuperación, Aislamiento y Panel Docente', () => {
  test('Valida los 15 escenarios de sesión estudiante/profesor, offline/online, PDF en Drive, no duplicados, conflictos y seguridad docente', async ({
    browser,
  }) => {
    test.setTimeout(60_000);
    const backend = createInMemoryAppsScriptBackend();

    // =========================================================================
    // SESIÓN 1: Estudiante Valeria inicia sesión, resuelve Lab 01, prueba offline/online y finaliza con PDF automático
    // =========================================================================
    const studentCtx = await browser.newContext();
    await backend.attachToContext(studentCtx);
    const page = await studentCtx.newPage();

    await page.goto('/kino-consulting-lab/#/acceso');
    await expect(
      page.getByRole('heading', { name: /Acceso y Sincronización con Google Drive/i })
    ).toBeVisible();

    // Exigir aceptación del aviso de privacidad antes de sincronizar
    await page.getByTestId('continue-with-google-btn').click();
    await expect(page.getByRole('alert')).toContainText(/aviso de privacidad/i);

    await page.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(page, 'mock-id-token-student-valeria');

    await expect(page.getByTestId('topbar-google-account-btn')).toContainText('ESTUDIANTE');
    await expect(page.getByTestId('topbar-save-status')).toContainText(
      'Guardado en Google Drive.'
    );

    // Verificar que un estudiante NO puede acceder al Panel Docente ni ver el enlace en el menú lateral
    await expect(page.getByRole('link', { name: 'Panel Docente' })).toHaveCount(0);
    await page.goto('/kino-consulting-lab/#/panel-docente');
    await expect(page.getByTestId('teacher-panel-forbidden')).toBeVisible();

    // Verificar que el Modo Demostración nunca sincroniza datos ficticios demo con Google Drive
    await page.goto('/kino-consulting-lab/#/expediente');
    await page.getByRole('button', { name: /Activar modo demostración/i }).click();
    expect(backend.getStats().demoSyncAttempts).toBe(0);
    await page.getByRole('button', { name: /Volver a mi expediente real/i }).click();

    // Completar Laboratorio 01 con datos ficticios (incluyendo texto con "=" para probar protección de fórmulas en Sheets)
    await page.goto('/kino-consulting-lab/#/laboratorios/lab-01');
    await expect(page.locator('#studentName')).toHaveValue('Valeria Soto Mendívil');
    await page.fill('#organizationName', 'Agroindustrial del Mayo S.A. (Ficticia)');
    await page.fill('#sector', 'Agroindustria alimentaria');
    await page.selectOption('#collaboratorsRange', '51 a 250');
    await page.fill('#productsServices', 'Procesamiento y empaque de hortalizas regionales.');
    await page.fill('#customersUsers', 'Distribuidores mayoristas del noroeste.');
    await page.fill('#competitors', 'Empacadoras regionales tecnificadas.');
    await page.fill(
      '#valueProposal',
      'Suministro agroindustrial trazable con frescura garantizada en menos de veinticuatro horas desde cosecha.'
    );

    // Probar funcionamiento SIN CONEXIÓN y reconexión automática
    await studentCtx.setOffline(true);
    await dispatchConnectivityEvent(page, 'offline');
    await page.fill('#city', 'Navojoa');
    await expect(page.getByTestId('topbar-save-status')).toContainText(
      'Sin conexión. Cambios pendientes.'
    );

    await studentCtx.setOffline(false);
    await dispatchConnectivityEvent(page, 'online');
    await expect(page.getByTestId('topbar-save-status')).toContainText(
      'Guardado en Google Drive.',
      { timeout: 10000 }
    );

    // Etapa 02
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    for (const k of [
      'prod_resources',
      'prod_processes',
      'prod_technology',
      'prod_timeCost',
      'prod_errorReduction',
    ]) {
      await page.getByTestId(`${k}-3`).click();
    }
    for (const k of [
      'comp_differentiation',
      'comp_attraction',
      'comp_retention',
      'comp_adaptation',
      'comp_innovation',
    ]) {
      await page.getByTestId(`${k}-4`).click();
    }
    await page.fill('#productivityJustification', 'Mermas moderadas en línea de selección.');
    await page.fill('#competitivenessJustification', 'Alta preferencia comercial por calidad.');

    // Etapa 03
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    const trendIds = [
      'ia_automatizacion',
      'cadenas_globales',
      'mercado_laboral',
      'sostenibilidad',
      'economia_datos',
      'nuevo_consumidor',
    ];
    for (let i = 0; i < trendIds.length; i++) {
      const tid = trendIds[i]!;
      const cls = i % 2 === 0 ? 'oportunidad' : 'amenaza';
      await page.getByTestId(`impact-${tid}-4`).click();
      await page.getByTestId(`prob-${tid}-4`).click();
      await page.getByTestId(`class-${tid}-${cls}`).click();
    }
    await page.selectOption('#selectedMainThreat', 'cadenas_globales');
    await page.selectOption('#selectedMainOpportunity', 'ia_automatizacion');
    await page.fill(
      '#impactExplanation',
      'La automatización óptica reducirá mermas frente al encarecimiento logístico.'
    );

    // Etapa 04
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    for (const idx of [1, 2, 3]) {
      await page.fill(`#problem-${idx}-name`, `Retraso operativo en línea ${idx}`);
      await page.fill(`#problem-${idx}-area`, `Operaciones Planta ${idx}`);
      await page.fill(`#problem-${idx}-description`, `Cuello de botella en clasificación ${idx}.`);
      await page.fill(`#problem-${idx}-symptom`, `Acumulación de lotes en turno vespertino ${idx}.`);
      await page.fill(`#problem-${idx}-cause`, `Inspección manual no estandarizada ${idx}.`);
      await page.fill(`#problem-${idx}-consequence`, `Sobrecosto por horas extra ${idx}.`);
      await page.fill(`#problem-${idx}-evidence`, `Bitácoras de planta ${idx}.`);
    }

    // Etapa 05
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    for (const pid of ['problem-1', 'problem-2', 'problem-3']) {
      const score = pid === 'problem-1' ? '5' : '3';
      for (const crit of [
        'competitiveness',
        'economic',
        'urgency',
        'feasibility',
        'information',
      ]) {
        await page.getByTestId(`prio-${pid}-${crit}`).selectOption(score);
      }
    }
    await page.selectOption('#selectedProblemId', 'problem-1');
    await page.fill(
      '#selectionJustification',
      'Impacta directamente el margen operativo y cuenta con registros diarios.'
    );

    // Etapa 06 (incluye cadena que inicia con "=" para verificar sanitización en Sheets)
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    for (const idx of [1, 2, 3]) {
      await page.fill(`#ind-${idx}-name`, `Tiempo de ciclo línea ${idx}`);
      await page.fill(`#ind-${idx}-definition`, `Minutos por lote procesado ${idx}.`);
      await page.fill(`#ind-${idx}-formula`, `Minutos totales / Lotes ${idx}`);
      await page.fill(`#ind-${idx}-unit`, 'minutos');
      await page.fill(`#ind-${idx}-currentValue`, '45');
      await page.fill(`#ind-${idx}-targetValue`, '30');
      await page.fill(`#ind-${idx}-source`, 'Bitácora de producción');
      await page.fill(`#ind-${idx}-frequency`, 'Semanal');
      await page.fill(`#ind-${idx}-responsible`, 'Jefatura de planta');
    }
    await page.fill(
      '#executiveStatement',
      '=Agroindustrial del Mayo presenta demoras de 45 minutos por lote en clasificación que elevan costos; el diagnóstico validará causas para reducirlo a 30 minutos.'
    );
    await page.fill('#reflectionLearning', 'La eficiencia interna sostiene la ventaja comercial.');
    await page.fill('#reflectionPendingInfo', 'Medir tiempos por turno durante dos semanas.');

    // Cierre y generación automática de PDF en Google Drive
    await page.getByRole('button', { name: 'Ir a Resumen y Evidencia', exact: true }).click();

    // Simular un primer fallo de red al finalizar: debe conservar datos y NO marcar evidencia como entregada
    backend.setFailNextFinalize(true);
    await page.getByTestId('finalize-lab-btn').click();
    await expect(page.getByTestId('cloud-delivery-error-banner')).toBeVisible();
    await expect(page.getByTestId('cloud-delivery-confirmed-banner')).toHaveCount(0);

    // Reintentar envío a Google Drive: debe generar PDF real (%PDF-), subirlo y mostrar confirmación oficial
    await page.getByTestId('retry-finalize-cloud-btn').click();
    await expect(page.getByTestId('cloud-delivery-confirmed-banner')).toBeVisible({
      timeout: 20000,
    });
    await expect(page.getByTestId('cloud-delivery-confirmed-banner')).toContainText(
      '¡Laboratorio completado!'
    );
    await expect(page.getByTestId('cloud-delivery-confirmed-banner')).toContainText(
      'Tu evidencia ha sido guardada correctamente en Google Drive y se encuentra disponible para revisión del profesor.'
    );

    const statsAfterValeria = backend.getStats();
    expect(statsAfterValeria.valeriaFolder?.pdfHeader).toBe('%PDF-');
    expect(statsAfterValeria.valeriaFolder?.pdfBytesLength).toBeGreaterThan(15000);
    // Verificar prevención de duplicados y sanitización contra fórmulas
    expect(statsAfterValeria.studentFoldersCount).toBe(1);
    expect(statsAfterValeria.sheetsStudentsCount).toBe(1);
    expect(statsAfterValeria.sheetsLabsCount).toBe(1);
    expect(statsAfterValeria.sheetsFormulaSanitizedLog.some((s) => s.startsWith("'="))).toBe(
      true
    );

    await studentCtx.close();

    // =========================================================================
    // SESIÓN 2 (OTRO NAVEGADOR LIMPIO): Valeria recupera automáticamente su expediente desde Google Drive
    // =========================================================================
    const secondBrowserCtx = await browser.newContext();
    await backend.attachToContext(secondBrowserCtx);
    const recoveryPage = await secondBrowserCtx.newPage();

    await recoveryPage.goto('/kino-consulting-lab/#/acceso');
    await recoveryPage.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(recoveryPage, 'mock-id-token-student-valeria');

    await recoveryPage.goto('/kino-consulting-lab/#/mi-organizacion');
    await expect(recoveryPage.locator('#org-name')).toHaveValue(
      'Agroindustrial del Mayo S.A. (Ficticia)'
    );
    await secondBrowserCtx.close();

    // =========================================================================
    // SESIÓN 3: Detección y resolución de conflicto entre versión local distinta y versión en Google Drive
    // =========================================================================
    const conflictCtx = await browser.newContext();
    await backend.attachToContext(conflictCtx);
    const conflictPage = await conflictCtx.newPage();

    await conflictPage.goto('/kino-consulting-lab/#/mi-organizacion');
    await conflictPage.fill('#org-studentName', 'Valeria Soto Mendívil');
    await conflictPage.fill('#org-name', 'Borrador Local Diferente S.A.');
    await expect(conflictPage.getByTestId('topbar-save-status')).toContainText(
      'Guardado en este dispositivo.'
    );

    await conflictPage.goto('/kino-consulting-lab/#/acceso');
    await conflictPage.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(conflictPage, 'mock-id-token-student-valeria');

    // Debe aparecer el comparador de versiones y permitir conservar la versión de Google Drive creando respaldo
    await expect(conflictPage.getByTestId('conflict-card-local')).toBeVisible();
    await expect(conflictPage.getByTestId('conflict-card-cloud')).toBeVisible();
    await conflictPage.getByTestId('conflict-keep-cloud-btn').click();

    await conflictPage.goto('/kino-consulting-lab/#/mi-organizacion');
    await expect(conflictPage.locator('#org-name')).toHaveValue(
      'Agroindustrial del Mayo S.A. (Ficticia)'
    );

    // =========================================================================
    // SESIÓN 4 (AISLAMIENTO ENTRE ESTUDIANTES EN MISMO NAVEGADOR): Diego inicia sesión y NO ve datos de Valeria
    // =========================================================================
    await conflictPage.goto('/kino-consulting-lab/#/acceso');
    await conflictPage.getByRole('button', { name: /Cerrar sesión de Google/i }).click();
    await conflictPage.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(conflictPage, 'mock-id-token-student-diego');

    await conflictPage.goto('/kino-consulting-lab/#/mi-organizacion');
    await expect(conflictPage.locator('#org-name')).toHaveValue('');
    await expect(conflictPage.locator('#org-studentName')).toHaveValue('Diego Ramírez Félix');
    await conflictCtx.close();

    // =========================================================================
    // SESIÓN 5: Profesor inicia sesión y consulta avances, matrices, PDF y autorizaciones en PANEL DOCENTE
    // =========================================================================
    const profCtx = await browser.newContext();
    await backend.attachToContext(profCtx);
    const profPage = await profCtx.newPage();

    await profPage.goto('/kino-consulting-lab/#/acceso');
    await profPage.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(profPage, 'mock-id-token-professor');

    await expect(profPage.getByRole('heading', { name: 'PANEL DOCENTE' })).toBeVisible();
    await expect(profPage.getByTestId('kpi-registered-students')).toHaveText('2');
    await expect(profPage.getByTestId('kpi-labs-completed')).toHaveText('1');
    await expect(profPage.getByTestId('kpi-evidences-received')).toHaveText('1');

    // Inspeccionar expediente completo de Valeria desde la tabla docente
    await profPage
      .getByTestId('teacher-students-table')
      .getByText('Valeria Soto Mendívil')
      .click();
    await expect(profPage.getByTestId('teacher-student-inspector')).toBeVisible();
    await profPage.getByRole('button', { name: 'Matrices estratégicas' }).click();
    await expect(profPage.getByText('Eficiencia sin diferenciación').or(profPage.getByText('Diferenciación con ineficiencias'))).toBeVisible();
    await profPage.getByRole('button', { name: 'Indicadores preliminares' }).click();
    await expect(profPage.getByText('Tiempo de ciclo línea 1')).toBeVisible();
    await profPage.getByRole('button', { name: 'Entregas anteriores' }).click();
    await expect(profPage.getByText(/Laboratorio_01_Entrega/i)).toBeVisible();

    // Autorizar nuevo correo de estudiante desde el Panel Docente
    await profPage.fill('#bulk-student-emails', 'nuevo.estudiante.ficticio@unikino.mx');
    await profPage.getByRole('button', { name: /Autorizar correos/i }).click();
    await expect(profPage.getByText('nuevo.estudiante.ficticio@unikino.mx')).toBeVisible();

    await profCtx.close();
  });
});
