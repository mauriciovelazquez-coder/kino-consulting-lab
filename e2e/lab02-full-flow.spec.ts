import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const ARTIFACT_DIR =
  process.env.LAB02_ARTIFACT_DIR ||
  '/Users/cibermonk/.gemini/antigravity/brain/a0b17a07-539b-4221-82dc-641f842e856d/scratch/lab02_e2e';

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

function createLab02MockBackend() {
  const PROFESSOR_EMAIL = 'mauriciovelazquez@espacio3i.com';
  const users: Record<string, { sub: string; email: string; name: string }> = {
    'tok-student': {
      sub: 'google-sub-lab02-student',
      email: 'laura.morales.ficticia@unikino.mx',
      name: 'Laura Morales Pérez',
    },
    'tok-prof': {
      sub: 'google-sub-prof-0001',
      email: PROFESSOR_EMAIL,
      name: 'MC Carlos Mauricio Velázquez Camargo',
    },
  };

  let storedDossier: Record<string, unknown> | null = null;
  let lab02PdfUrl = '';
  let lab02PdfSize = 0;
  let lab02ResultsRow: Record<string, string> | null = null;

  const sanitizeSheet = (val: unknown) => {
    const s = String(val ?? '');
    if (!s) return '';
    const first = s.trimStart().charAt(0);
    return ['=', '+', '-', '@'].includes(first) ? `'${s}` : s;
  };

  return {
    getLab02ResultsRow: () => lab02ResultsRow,
    getLab02PdfSize: () => lab02PdfSize,
    async handlePost(rawBody: string) {
      const req = JSON.parse(rawBody) as {
        action: string;
        idToken?: string;
        sessionToken?: string;
        payload?: Record<string, unknown>;
      };

      const who = req.idToken
        ? users[req.idToken]
        : req.sessionToken === 'sess-prof'
          ? users['tok-prof']
          : users['tok-student'];

      if (!who) {
        return { ok: false, errorCode: 'AUTH_REQUIRED', error: 'No autenticado' };
      }
      const role = who.email === PROFESSOR_EMAIL ? 'PROFESOR' : 'ESTUDIANTE';

      if (req.action === 'auth.login') {
        return {
          ok: true,
          data: {
            user: { ...who, picture: '', role },
            authorized: true,
            authorizationStatus: 'ACTIVO',
            sessionToken: role === 'PROFESOR' ? 'sess-prof' : 'sess-student',
            sessionExpiresAt: '2028-01-01T00:00:00.000Z',
          },
          serverTime: new Date().toISOString(),
        };
      }

      if (req.action === 'dossier.get') {
        const ownDossier = role === 'ESTUDIANTE' ? storedDossier : null;
        return {
          ok: true,
          data: {
            exists: Boolean(ownDossier),
            dossier: ownDossier,
            cloudUpdatedAt: ownDossier ? String(ownDossier.updatedAt ?? '') : null,
            jsonUrl: ownDossier ? 'https://drive.google.com/file/d/json-02/view' : '',
            evidences:
              ownDossier && lab02PdfUrl
                ? [
                    {
                      labId: 'lab-02',
                      labNumber: '02',
                      fileName: 'Laboratorio 02.pdf',
                      fileId: 'pdf-02',
                      url: lab02PdfUrl,
                      updatedAt: new Date().toISOString(),
                      sizeBytes: lab02PdfSize,
                    },
                  ]
                : [],
            versionsCount: ownDossier && lab02PdfUrl ? 1 : 0,
          },
          serverTime: new Date().toISOString(),
        };
      }

      if (req.action === 'dossier.sync') {
        storedDossier = req.payload?.dossier as Record<string, unknown>;
        return {
          ok: true,
          data: {
            synced: true,
            syncedAt: new Date().toISOString(),
            studentFolderName: 'Laura Morales Pérez',
            jsonFileId: 'json-02',
            jsonUrl: 'https://drive.google.com/file/d/json-02/view',
            pdfUrl: lab02PdfUrl,
          },
          serverTime: new Date().toISOString(),
        };
      }

      if (req.action === 'lab.finalize') {
        const labId = String(req.payload?.labId ?? '');
        const pdfBase64 = String(req.payload?.pdfBase64 ?? '');
        const decoded = Buffer.from(pdfBase64, 'base64');
        if (decoded.subarray(0, 5).toString('utf8') !== '%PDF-') {
          return { ok: false, errorCode: 'INVALID_PDF_HEADER', error: 'PDF inválido' };
        }
        storedDossier = req.payload?.dossier as Record<string, unknown>;
        lab02PdfSize = decoded.byteLength;
        lab02PdfUrl = 'https://drive.google.com/file/d/mock-lab02-pdf/view';

        const labs = (storedDossier?.labs ?? {}) as Record<string, unknown>;
        const addLabs = (labs.additionalLabs ?? {}) as Record<string, Record<string, unknown>>;
        const l2 = addLabs['lab-02'] ?? {};
        const l2s1 = (l2.stage01 ?? {}) as Record<string, unknown>;
        const l2s5 = (l2.stage05 ?? {}) as Record<string, unknown>;
        const l2Calc = (l2.calculated ?? {}) as Record<string, Record<string, unknown>>;
        lab02ResultsRow = {
          company: sanitizeSheet(l2s1.companyName),
          statement: sanitizeSheet(l2s5.executiveOpportunityStatement),
          economicValue: sanitizeSheet(l2Calc.economicValue?.totalPotentialValue),
          labId,
        };

        return {
          ok: true,
          data: {
            evidenceDelivered: true,
            professorAccessConfirmed: true,
            completedAt: new Date().toISOString(),
            syncedAt: new Date().toISOString(),
            labId,
            pdfFileName: 'Laboratorio 02.pdf',
            pdfFileId: 'mock-lab02-pdf',
            pdfUrl: lab02PdfUrl,
            jsonFileId: 'json-02',
            jsonUrl: 'https://drive.google.com/file/d/json-02/view',
            studentFolderName: 'Laura Morales Pérez',
          },
          serverTime: new Date().toISOString(),
        };
      }

      if (req.action === 'teacher.dashboard') {
        if (role !== 'PROFESOR') {
          return { ok: false, errorCode: 'FORBIDDEN_PROFESSOR_ONLY', error: 'Solo profesor' };
        }
        return {
          ok: true,
          data: {
            metrics: {
              registeredStudents: storedDossier ? 1 : 0,
              labsStarted: storedDossier ? 1 : 0,
              labsCompleted: lab02PdfUrl ? 1 : 0,
              evidencesReceived: lab02PdfUrl ? 1 : 0,
              averageProgressPercent: lab02PdfUrl ? 100 : 0,
              pendingActivities: 0,
            },
            rows: storedDossier
              ? [
                  {
                    studentId: 'google-sub-lab02-student',
                    studentName: 'Laura Morales Pérez',
                    email: 'laura.morales.ficticia@unikino.mx',
                    organizationName: 'Distribuidora Comercial del Pacífico',
                    labNumber: '02',
                    labName: 'Transformación de paradigmas y generación de valor competitivo',
                    status: 'Completado',
                    progressPercent: 100,
                    currentStage: 'Resumen y Evidencia',
                    startedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                    completedAt: new Date().toISOString(),
                    pdfUrl: lab02PdfUrl,
                    jsonUrl: 'https://drive.google.com/file/d/json-02/view',
                  },
                ]
              : [],
            authorizations: [],
            authPolicyMode: 'ALLOWLIST',
            links: {
              spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/mock/edit',
              rootFolderUrl: 'https://drive.google.com/drive/folders/mock',
              dossiersFolderUrl: 'https://drive.google.com/drive/folders/mock-dossiers',
            },
          },
          serverTime: new Date().toISOString(),
        };
      }

      if (req.action === 'teacher.studentDetail') {
        if (role !== 'PROFESOR') {
          return { ok: false, errorCode: 'FORBIDDEN_PROFESSOR_ONLY', error: 'Solo profesor' };
        }
        return {
          ok: true,
          data: {
            studentId: 'google-sub-lab02-student',
            studentFolderUrl: 'https://drive.google.com/drive/folders/mock-laura',
            jsonUrl: 'https://drive.google.com/file/d/json-02/view',
            dossier: storedDossier,
            evidences: [
              {
                labId: 'lab-02',
                labNumber: '02',
                fileName: 'Laboratorio 02.pdf',
                fileId: 'mock-lab02-pdf',
                url: lab02PdfUrl,
                updatedAt: new Date().toISOString(),
                sizeBytes: lab02PdfSize,
              },
            ],
            previousDeliveries: [],
          },
          serverTime: new Date().toISOString(),
        };
      }

      return { ok: false, errorCode: 'UNKNOWN_ACTION', error: req.action };
    },
  };
}

test.describe('Laboratorio 02 — Flujo completo E2E, PDF, Drive y Panel Docente', () => {
  test('Completa las 5 etapas de Lab 02, verifica cálculo $360,000, descarga PDF, sincroniza y lo inspecciona el profesor', async ({
    browser,
  }) => {
    fs.mkdirSync(ARTIFACT_DIR, { recursive: true });
    const mockBackend = createLab02MockBackend();

    const setupContext = async () => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.route('**/public/google-config.json', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            googleClientId: 'mock-client.apps.googleusercontent.com',
            appsScriptUrl: 'https://script.google.com/macros/s/mock-lab02/exec',
            professorEmail: 'mauriciovelazquez@espacio3i.com',
            courseDriveFolderId: '1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf',
          }),
        })
      );
      await ctx.route('**/google-config.json', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            googleClientId: 'mock-client.apps.googleusercontent.com',
            appsScriptUrl: 'https://script.google.com/macros/s/mock-lab02/exec',
            professorEmail: 'mauriciovelazquez@espacio3i.com',
            courseDriveFolderId: '1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf',
          }),
        })
      );
      await ctx.route('https://script.google.com/macros/s/mock-lab02/exec', async (route) => {
        const res = await mockBackend.handlePost(route.request().postData() ?? '{}');
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(res),
        });
      });
      await ctx.route('https://accounts.google.com/gsi/client', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: `
            window.google = {
              accounts: {
                id: {
                  initialize: function() {},
                  renderButton: function(el) {
                    if (el) el.innerHTML = '<div data-testid="gis-rendered-btn">Google Mock Button</div>';
                  },
                  prompt: function() {},
                  disableAutoSelect: function() {}
                }
              }
            };
          `,
        })
      );
      return ctx;
    };

    // ===== SESIÓN ESTUDIANTE =====
    const studentCtx = await setupContext();
    const page = await studentCtx.newPage();
    const consoleErrors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });

    await page.goto('/kino-consulting-lab/#/acceso');
    await page.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(page, 'tok-student');
    await expect(page.getByTestId('topbar-google-account-btn')).toContainText('ESTUDIANTE', {
      timeout: 8000,
    });

    // Entrar al Laboratorio 02 (sin Lab 01 previo => aviso amable de captura manual)
    await page.goto('/kino-consulting-lab/#/laboratorios/lab-02');
    await expect(page.getByTestId('lab02-manual-capture-notice')).toBeVisible();

    // Etapa 1
    await page.fill('#lab02-studentName', 'Laura Morales Pérez');
    await page.fill('#lab02-companyName', 'Distribuidora Comercial del Pacífico');
    await page.fill('#lab02-interventionArea', 'Procesamiento de pedidos y despacho');
    await page.fill(
      '#lab02-identifiedNeed',
      'Alto volumen de correcciones de pedidos mensuales (400/mes) que retrasa entregas.'
    );
    await page.fill('#lab02-affectedCustomers', 'Tiendas de abarrotes y supermercados regionales.');
    await page.getByTestId('lab02-attr-Rapidez').click();
    await page.getByTestId('lab02-attr-Confiabilidad').click();
    await page.fill('#lab02-associatedIndicatorName', 'Correcciones de pedidos mensuales');
    await page.fill(
      '#lab02-problemImpact',
      'Los pedidos con error generan entregas tardías y afectan la confiabilidad percibida por el cliente.'
    );
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // Etapa 2
    await page.getByTestId('lab02-p1-class-hecho_comprobado').click();
    await page.fill(
      '#lab02-p1-current',
      'Los pedidos recibidos por correo se vuelven a capturar manualmente en almacén.'
    );
    await page.fill('#lab02-p1-why', 'Costumbre heredada del proceso anterior en papel.');
    await page.fill('#lab02-p1-consequence', 'Errores de captura y retrasos en despacho.');
    await page.fill('#lab02-p1-evidence', 'Bitácora mensual de correcciones y devoluciones.');
    await page.fill('#lab02-p1-verify', 'Muestreo semanal de 50 pedidos comparando correo y ERP.');

    await page.fill(
      '#lab02-p2-current',
      'Los clientes no aceptarían ingresar pedidos mediante un formulario digital.'
    );
    await page.fill('#lab02-p2-why', 'Percepción informal del equipo comercial.');
    await page.fill('#lab02-p2-consequence', 'Impide explorar opciones de autoservicio ágil.');
    await page.fill('#lab02-p2-evidence', 'Solo comentarios aislados sin encuesta formal.');
    await page.fill('#lab02-p2-verify', 'Encuesta breve a 40 clientes frecuentes.');
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // Etapa 3
    await page.fill(
      '#lab02-persp-calidad-opportunity',
      'Listas de verificación estándar y prevención de errores con participación del equipo.'
    );
    await page.fill(
      '#lab02-persp-reingenieria-opportunity',
      'Rediseñar el flujo de extremo a extremo hacia captura única del pedido.'
    );
    await page.fill(
      '#lab02-persp-geo_sui-opportunity',
      'Estructurar catálogo y disponibilidad (GEO) con consulta conversacional (SUI).'
    );
    await page.getByTestId('lab02-persp-bioinformacion-na').check();
    await page.fill(
      '#lab02-persp-bioinformacion-justification',
      'El reto es de logística comercial; no intervienen datos biológicos ni bioinformática.'
    );

    await page.fill('#lab02-alt1-name', 'Flujo de captura única con validación automática.');
    await page.fill('#lab02-alt1-paradigm', 'Recaptura manual entre ventas y almacén.');
    await page.selectOption('#lab02-alt1-attribute', 'Rapidez');
    await page.fill('#lab02-alt1-benefit', 'Menos correcciones y entregas más puntuales.');

    await page.fill('#lab02-alt2-name', 'Catálogo estructurado GEO con asistente SUI.');
    await page.fill('#lab02-alt2-paradigm', 'Confirmaciones manuales por teléfono o correo.');
    await page.selectOption('#lab02-alt2-attribute', 'Confiabilidad');
    await page.fill('#lab02-alt2-benefit', 'Menor ambigüedad en códigos y precios de pedido.');
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // Etapa 4 — Caso ejemplo exacto: 400 -> 200 x $300 x 6 = $360,000
    await page.fill('#lab02-customerValue', 'Pedidos correctos desde el primer envío.');
    await page.fill('#lab02-competitiveValue', 'Mayor lealtad y preferencia frente a competidores.');
    await page.fill('#lab02-economicValueDescription', 'Ahorro directo en reprocesos de pedidos.');
    await page.fill('#lab02-indicatorName', 'Correcciones de pedidos mensuales');
    await page.fill('#lab02-indicatorUnit', 'correcciones/mes');
    await page.selectOption('#lab02-benefitType', 'reduccion_costos');
    await page.selectOption('#lab02-direction', 'disminuir');
    await page.fill('#lab02-targetDate', '2027-06-30');
    await page.fill('#lab02-currentSituation', '400');
    await page.fill('#lab02-proposedTarget', '200');
    await page.fill('#lab02-unitEconomicValue', '300');
    await page.fill('#lab02-periodCount', '6');
    await page.fill('#lab02-pendingAssumptions', 'Validar costo unitario exacto con finanzas.');

    await expect(page.getByTestId('lab02-estimated-improvement')).toContainText('200');
    await expect(page.getByTestId('lab02-value-per-period')).toContainText('$60,000');
    await expect(page.getByTestId('lab02-total-potential-value')).toContainText('$360,000');

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // Etapa 5 — Prellenado automático
    await page.getByTestId('lab02-prefill-statement-btn').click();
    await expect(page.locator('#lab02-executiveOpportunityStatement')).toHaveValue(/\$360,000/);
    await page.fill('#lab02-infoToValidate', 'Costo real por corrección y muestreo semanal.');
    await page.fill('#lab02-aspectsForProposal', 'Alcance del diagnóstico, costo-beneficio y ROI.');
    await page.fill(
      '#lab02-professionalResponsibility',
      'Reportar estimaciones ex ante con transparencia y proteger datos del cliente.'
    );

    // Persistencia tras recarga
    await expect(page.getByRole('status')).toContainText(/Guardado/i, { timeout: 6000 });
    await page.reload();
    await expect(page.locator('#lab02-infoToValidate')).toHaveValue(/Costo real por corrección/);

    // Resumen y Evidencia
    await page.getByRole('button', { name: 'Ir a Resumen y Evidencia', exact: true }).click();
    await expect(page.getByTestId('finalize-lab02-btn')).toBeEnabled();

    await page.getByTestId('finalize-lab02-btn').click();
    await expect(page.getByTestId('cloud-delivery-confirmed-banner-lab02')).toBeVisible({
      timeout: 15000,
    });
    expect(mockBackend.getLab02PdfSize()).toBeGreaterThan(10000);
    expect(mockBackend.getLab02ResultsRow()?.economicValue).toBe('360000');

    // Descarga PDF real
    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Descargar reporte ejecutivo PDF/i }).click(),
    ]);
    expect(pdfDownload.suggestedFilename()).toBe('Laboratorio_02_Laura_Morales_Perez.pdf');
    await pdfDownload.saveAs(path.join(ARTIFACT_DIR, pdfDownload.suggestedFilename()));

    // Verificar Proyecto de consultoría (Entrega 1 vinculada a Lab 01 y Lab 02)
    await page.goto('/kino-consulting-lab/#/proyecto');
    await expect(page.getByText(/Vínculo directo con el Laboratorio 01/i)).toBeVisible();
    await expect(page.getByText(/Vínculo directo con el Laboratorio 02/i)).toBeVisible();

    // Verificar Evidencias (sin rúbrica numérica para Lab 02, conservando la de Lab 01)
    await page.goto('/kino-consulting-lab/#/evidencias');
    await expect(page.getByText(/entrega completa \/ no entrega/i)).toBeVisible();
    await expect(page.getByText('100 puntos')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    await studentCtx.close();

    // ===== SESIÓN PROFESOR (PANEL DOCENTE) =====
    const profCtx = await setupContext();
    const profPage = await profCtx.newPage();
    await profPage.goto('/kino-consulting-lab/#/acceso');
    await profPage.getByTestId('google-privacy-consent').check();
    await triggerGoogleCredentialInPage(profPage, 'tok-prof');
    await expect(profPage.getByTestId('topbar-google-account-btn')).toContainText('PROFESOR', {
      timeout: 8000,
    });

    await profPage.goto('/kino-consulting-lab/#/panel-docente');
    await profPage.selectOption('#filter-lab', '02');
    await expect(
      profPage.getByTestId('teacher-students-table').getByText('Laura Morales Pérez')
    ).toBeVisible();
    await profPage.getByRole('button', { name: /Consultar/i }).click();
    await expect(profPage.getByTestId('teacher-student-inspector')).toBeVisible();
    await expect(profPage.getByRole('link', { name: /Abrir Laboratorio 02\.pdf/i })).toBeVisible();
    await profPage.getByRole('button', { name: /Valor y declaración/i }).click();
    await expect(
      profPage.getByText(/Valor económico potencial: \$360,000/)
    ).toBeVisible();

    await profCtx.close();
  });
});
