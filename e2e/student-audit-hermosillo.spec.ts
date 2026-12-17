import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const AUDIT_DIR =
  '/Users/cibermonk/.gemini/antigravity/brain/51698c4b-f75e-4013-998b-1faed3f2d619/scratch/student_audit';

test.describe('Auditoría integral como estudiante de maestría — Universidad Privada de Hermosillo', () => {
  test('Completa Lab 01, edita respuestas regresando a etapas, recarga, descarga PDF/JSON, verifica cálculos e importa en sesión limpia', async ({
    browser,
    page,
  }) => {
    fs.mkdirSync(path.join(AUDIT_DIR, 'screenshots'), { recursive: true });
    fs.mkdirSync(path.join(AUDIT_DIR, 'downloads'), { recursive: true });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/kino-consulting-lab/#/');

    // 1. Ingresar por primera vez desde el Dashboard
    await page.getByRole('link', { name: /CONTINUAR MI LABORATORIO/i }).click();
    await expect(page.getByRole('heading', { name: /Etapa 01 — Conoce tu organización/i })).toBeVisible();

    // Verificar que el timer no genera "Guardando..." cada segundo
    await page.waitForTimeout(1300);
    await expect(page.getByRole('status')).toContainText('Guardado en este dispositivo.');

    // 2. Completar Etapa 01 (Universidad privada ficticia en Hermosillo, Sonora)
    await page.fill('#studentName', 'Mariana Valenzuela Ortega');
    await page.fill('#organizationName', 'Universidad Privada del Valle de Sonora (UPVS)');
    await page.fill('#sector', 'Educación superior privada');
    await page.selectOption('#organizationType', 'Institución educativa');
    await page.fill('#city', 'Hermosillo');
    await page.fill('#state', 'Sonora');
    await page.selectOption('#collaboratorsRange', '51 a 250');
    await page.fill(
      '#productsServices',
      'Licenciaturas ejecutivas, maestrías profesionalizantes en modalidad híbrida y diplomados de educación continua.'
    );
    await page.fill(
      '#customersUsers',
      'Jóvenes recién egresados de preparatoria y profesionistas adultos que laboran en la región centro de Sonora.'
    );
    await page.fill(
      '#competitors',
      'Universidades privadas locales en Hermosillo y programas 100% en línea de cobertura nacional.'
    );
    await page.fill(
      '#valueProposal',
      'Formación universitaria enfocada en empleabilidad regional en Sonora mediante horarios ejecutivos.'
    );

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // 3. Etapa 02 inicial: Productividad [2,2,3,2,3] = 2.40; Competitividad [4,4,5,4,4] = 4.20
    const initialProd = [2, 2, 3, 2, 3] as const;
    const prodKeys = [
      'prod_resources',
      'prod_processes',
      'prod_technology',
      'prod_timeCost',
      'prod_errorReduction',
    ] as const;
    for (let i = 0; i < prodKeys.length; i++) {
      await page.getByTestId(`${prodKeys[i]}-${initialProd[i]}`).click();
    }
    await page.fill(
      '#productivityJustification',
      'Procesos administrativos con doble captura entre admisiones y control escolar.'
    );

    const initialComp = [4, 4, 5, 4, 4] as const;
    const compKeys = [
      'comp_differentiation',
      'comp_attraction',
      'comp_retention',
      'comp_adaptation',
      'comp_innovation',
    ] as const;
    for (let i = 0; i < compKeys.length; i++) {
      await page.getByTestId(`${compKeys[i]}-${initialComp[i]}`).click();
    }
    await page.fill(
      '#competitivenessJustification',
      'Buena reputación académica en Hermosillo y alta satisfacción docente reportada por estudiantes.'
    );

    await expect(page.getByTestId('productivity-avg')).toHaveText('2.40');
    await expect(page.getByTestId('competitiveness-avg')).toHaveText('4.20');

    // 4. Etapa 03: Tendencias del entorno (24 meses)
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    const trendsData = [
      ['ia_automatizacion', 5, 4, 'oportunidad'],
      ['cadenas_globales', 3, 3, 'oportunidad'],
      ['mercado_laboral', 4, 5, 'ambas'],
      ['sostenibilidad', 2, 3, 'oportunidad'],
      ['economia_datos', 4, 4, 'amenaza'],
      ['nuevo_consumidor', 5, 4, 'amenaza'],
    ] as const;
    for (const [id, imp, prob, cls] of trendsData) {
      await page.getByTestId(`impact-${id}-${imp}`).click();
      await page.getByTestId(`prob-${id}-${prob}`).click();
      await page.getByTestId(`class-${id}-${cls}`).click();
    }
    await page.selectOption('#selectedMainThreat', 'nuevo_consumidor');
    await page.selectOption('#selectedMainOpportunity', 'ia_automatizacion');
    await page.fill(
      '#impactExplanation',
      'El nuevo aspirante universitario en Hermosillo compara tiempos de respuesta en horas y abandona trámites lentos; la automatización del seguimiento puede acelerar conversiones.'
    );

    // 5. Etapa 04: Tres problemas transversales
    await page.getByRole('button', { name: /Siguiente etapa/i }).click();
    await page.fill('#problem-1-name', 'Demora en el proceso de admisión e inscripción');
    await page.fill('#problem-1-area', 'Admisiones y Control Escolar');
    await page.fill(
      '#problem-1-description',
      'El ciclo desde que un aspirante solicita ingreso hasta quedar inscrito supera 5 días hábiles.'
    );
    await page.fill(
      '#problem-1-symptom',
      'Quejas recurrentes de aspirantes por reenvío de documentos y falta de confirmación.'
    );
    await page.fill(
      '#problem-1-cause',
      'Captura duplicada en hojas de cálculo entre Promoción y Control Escolar.'
    );
    await page.fill(
      '#problem-1-consequence',
      'Abandono del trámite de inscripción hacia otras universidades locales.'
    );
    await page.fill(
      '#problem-1-evidence',
      'Registros de CRM de admisiones y correos de seguimiento del último cuatrimestre.'
    );

    await page.fill('#problem-2-name', 'Deserción en el primer cuatrimestre ejecutivo');
    await page.fill('#problem-2-area', 'Dirección Académica');
    await page.fill(
      '#problem-2-description',
      'Estudiantes de primer ingreso abandonan sus asignaturas antes de concluir el primer parcial.'
    );
    await page.fill(
      '#problem-2-symptom',
      'Incremento de solicitudes de baja temporal en la semana cuatro del ciclo.'
    );
    await page.fill(
      '#problem-2-cause',
      'Ausencia de acompañamiento temprano de nivelación en habilidades digitales y estudio.'
    );
    await page.fill(
      '#problem-2-consequence',
      'Pérdida de ingresos cuatrimestrales por colegiaturas y menor eficiencia terminal.'
    );
    await page.fill(
      '#problem-2-evidence',
      'Actas de baja de Servicios Escolares pendientes de clasificar por carrera.'
    );

    await page.fill('#problem-3-name', 'Baja colocación de convenios con empresas locales');
    await page.fill('#problem-3-area', 'Vinculación Empresarial');
    await page.fill(
      '#problem-3-description',
      'Los convenios firmados con parques industriales generan pocas inscripciones efectivas.'
    );
    await page.fill(
      '#problem-3-symptom',
      'Más de la mitad de los convenios vigentes no registraron alumnos inscritos en el año.'
    );
    await page.fill(
      '#problem-3-cause',
      'Falta de seguimiento post-firma y oferta poco alineada con turnos laborales.'
    );
    await page.fill(
      '#problem-3-consequence',
      'Dependencia excesiva de pauta publicitaria pagada para captar matrícula.'
    );
    await page.fill(
      '#problem-3-evidence',
      'Bitácora de convenios activos y reporte anual de becas corporativas.'
    );

    // 6. REGRESAR a Etapa 02 y Etapa 01 y modificar respuestas
    await page.getByRole('button', { name: /Etapa 02/i }).click();
    await expect(page.getByRole('heading', { name: /Etapa 02 — Posición competitiva/i })).toBeVisible();

    // Cambiar Productividad a [3, 2, 3, 3, 2] -> suma 13 / 5 = 2.60
    const updatedProd = [3, 2, 3, 3, 2] as const;
    for (let i = 0; i < prodKeys.length; i++) {
      await page.getByTestId(`${prodKeys[i]}-${updatedProd[i]}`).click();
    }
    // Cambiar último criterio de Competitividad a S/I ('insufficient') -> [4, 4, 5, 4, S/I] = 17 / 4 = 4.25
    await page.getByTestId('comp_innovation-insufficient').click();

    await expect(page.getByTestId('productivity-avg')).toHaveText('2.60');
    await expect(page.getByTestId('competitiveness-avg')).toHaveText('4.25');
    await expect(page.getByTestId('positioning-quadrant')).toHaveText(
      'Diferenciación con ineficiencias'
    );

    // Regresar a Etapa 01 y refinar propuesta de valor
    await page.getByRole('button', { name: /Etapa 01/i }).click();
    await page.fill(
      '#valueProposal',
      'Universidad privada en Hermosillo orientada al mercado laboral regional, mediante programas híbridos flexibles, atención cercana y vinculación empresarial.'
    );

    // Esperar guardado y RECARGAR el navegador para verificar persistencia en IndexedDB
    await expect(page.getByRole('status').getByText('Guardado en este dispositivo.')).toBeVisible({
      timeout: 5000,
    });
    await page.reload();
    await expect(page.locator('#organizationName')).toHaveValue(
      'Universidad Privada del Valle de Sonora (UPVS)'
    );
    await page.getByRole('button', { name: /Etapa 02/i }).click();
    await expect(page.getByTestId('productivity-avg')).toHaveText('2.60');
    await expect(page.getByTestId('competitiveness-avg')).toHaveText('4.25');

    // 7. Ir a Etapa 05: Matriz de priorización
    await page.getByRole('button', { name: /Etapa 05/i }).click();
    const matrixScores = [
      ['problem-1', [5, 5, 5, 4, 5]], // 5*0.30 + 5*0.25 + 5*0.15 + 4*0.15 + 5*0.15 = 1.50+1.25+0.75+0.60+0.75 = 4.85
      ['problem-2', [4, 4, 4, 3, 3]], // 1.20+1.00+0.60+0.45+0.45 = 3.70
      ['problem-3', [3, 4, 3, 4, 4]], // 0.90+1.00+0.45+0.60+0.60 = 3.55
    ] as const;

    for (const [pid, [c, e, u, f, i]] of matrixScores) {
      await page.getByTestId(`prio-${pid}-competitiveness`).selectOption(String(c));
      await page.getByTestId(`prio-${pid}-economic`).selectOption(String(e));
      await page.getByTestId(`prio-${pid}-urgency`).selectOption(String(u));
      await page.getByTestId(`prio-${pid}-feasibility`).selectOption(String(f));
      await page.getByTestId(`prio-${pid}-information`).selectOption(String(i));
    }

    await expect(page.getByTestId('prio-score-problem-1')).toHaveText('4.85');
    await expect(page.getByTestId('prio-score-problem-2')).toHaveText('3.70');
    await expect(page.getByTestId('prio-score-problem-3')).toHaveText('3.55');

    await page.getByRole('button', { name: /Seleccionar problema recomendado/i }).click();
    await page.fill(
      '#selectionJustification',
      'Obtuvo el mayor puntaje ponderado (4.85), impacta directamente la captación de ingresos al inicio del cuatrimestre y cuenta con registros en CRM para diagnosticarse de inmediato.'
    );

    // 8. Etapa 06: 3 indicadores (uno disminuir, uno aumentar, uno pendiente)
    await page.getByRole('button', { name: /Etapa 06/i }).click();

    await page.fill('#ind-1-name', 'Tiempo promedio de inscripción');
    await page.fill('#ind-1-unit', 'días hábiles');
    await page.fill('#ind-1-definition', 'Días hábiles desde solicitud hasta matrícula completada.');
    await page.fill('#ind-1-formula', 'Suma de días de procesamiento / inscripciones completadas');
    await page.selectOption('#ind-1-direction', 'disminuir');
    await page.fill('#ind-1-currentValue', '5.5');
    await page.fill('#ind-1-targetValue', '2.2');
    await page.fill('#ind-1-source', 'Sistema de admisiones y Control Escolar');
    await page.fill('#ind-1-frequency', 'Semanal');
    await page.fill('#ind-1-responsible', 'Coordinación de Control Escolar');
    // Verificación independiente: (5.5 - 2.2) / 5.5 = 3.3 / 5.5 = 60.00%
    await expect(page.getByTestId('ind-1-gap')).toContainText('60.00%');

    await page.fill('#ind-2-name', 'Tasa de conversión de aspirantes inscritos');
    await page.fill('#ind-2-unit', '%');
    await page.fill('#ind-2-definition', 'Porcentaje de solicitudes iniciadas que culminan en inscripción pagada.');
    await page.fill('#ind-2-formula', '(Aspirantes matriculados / Solicitudes iniciadas) × 100');
    await page.selectOption('#ind-2-direction', 'aumentar');
    await page.fill('#ind-2-currentValue', '62.5');
    await page.fill('#ind-2-targetValue', '80');
    await page.fill('#ind-2-source', 'Embudo comercial CRM');
    await page.fill('#ind-2-frequency', 'Mensual');
    await page.fill('#ind-2-responsible', 'Jefatura de Admisiones');
    // Verificación independiente: (80 - 62.5) / 62.5 = 17.5 / 62.5 = 28.00%
    await expect(page.getByTestId('ind-2-gap')).toContainText('28.00%');

    await page.fill('#ind-3-name', 'Porcentaje de expedientes con retrabajo documental');
    await page.fill('#ind-3-unit', '%');
    await page.fill('#ind-3-definition', 'Expedientes devueltos por errores de captura entre áreas.');
    await page.fill('#ind-3-formula', '(Expedientes con incidencia / Total revisados) × 100');
    await page.selectOption('#ind-3-direction', 'disminuir');
    await page.check('#ind-3-pending');
    await page.fill(
      '#ind-3-howToObtain',
      'Auditoría semanal sobre 50 expedientes consecutivos en ventanilla y correo de admisiones.'
    );
    await page.fill('#ind-3-targetValue', '5');
    await page.fill('#ind-3-source', 'Bitácora de incidencias Admisiones–Control Escolar');
    await page.fill('#ind-3-frequency', 'Semanal');
    await page.fill('#ind-3-responsible', 'Analista de Procesos');

    // Probar botón de borrador guía y refinar
    await page.getByRole('button', { name: /Insertar borrador guía con mis datos/i }).click();
    await expect(page.locator('#executiveStatement')).not.toHaveValue('');
    await page.fill(
      '#reflectionLearning',
      'La competitividad universitaria en Hermosillo depende tanto de la calidad académica como de la agilidad operativa en el primer contacto con el aspirante.'
    );
    await page.fill(
      '#reflectionPendingInfo',
      'Necesito auditar una muestra semanal de expedientes para cuantificar el porcentaje exacto de retrabajos y tiempos muertos entre áreas.'
    );

    await expect(page.getByRole('status').getByText('Guardado en este dispositivo.')).toBeVisible({
      timeout: 5000,
    });

    // 9. Ir a Cierre, finalizar y descargar PDF y JSON
    await page.getByRole('button', { name: 'Ir a Resumen y Evidencia', exact: true }).click();
    await page.getByRole('button', { name: /Finalizar laboratorio/i }).click();
    await expect(page.getByText(/Laboratorio 01 finalizado/i)).toBeVisible();

    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Descargar reporte ejecutivo PDF/i }).click(),
    ]);
    const pdfPath = path.join(AUDIT_DIR, 'downloads', pdfDownload.suggestedFilename());
    await pdfDownload.saveAs(pdfPath);
    expect(pdfDownload.suggestedFilename()).toBe('Laboratorio_01_Mariana_Valenzuela_Ortega.pdf');

    const [jsonDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Descargar expediente JSON/i }).click(),
    ]);
    const jsonPath = path.join(AUDIT_DIR, 'downloads', jsonDownload.suggestedFilename());
    await jsonDownload.saveAs(jsonPath);
    expect(jsonDownload.suggestedFilename()).toBe(
      'Expediente_Consultoria_Mariana_Valenzuela_Ortega.json'
    );

    // Verificar vista previa móvil en Etapa 02 y Dashboard
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/kino-consulting-lab/#/laboratorios/lab-01?stage=2');
    await expect(page.getByTestId('productivity-avg')).toHaveText('2.60');
    await page.screenshot({
      path: path.join(AUDIT_DIR, 'screenshots', 'audit-mobile-stage02.png'),
      fullPage: true,
    });

    // 10. Importar expediente JSON en una SESIÓN COMPLETAMENTE LIMPIA (nuevo BrowserContext sin IndexedDB)
    const cleanContext = await browser.newContext();
    const cleanPage = await cleanContext.newPage();
    const cleanConsoleErrors: string[] = [];
    cleanPage.on('console', (m) => {
      if (m.type() === 'error') cleanConsoleErrors.push(m.text());
    });

    await cleanPage.goto('/kino-consulting-lab/#/expediente');
    await cleanPage.locator('input[type="file"]').setInputFiles(jsonPath);
    await expect(
      cleanPage.getByRole('heading', { name: /Vista previa antes de reemplazar tu expediente/i })
    ).toBeVisible();
    await cleanPage.getByRole('button', { name: /Confirmar reemplazo e importar/i }).click();
    await expect(cleanPage.getByText(/Expediente importado y recalculado correctamente/i)).toBeVisible();

    await cleanPage.goto('/kino-consulting-lab/#/laboratorios/lab-01?stage=2');
    await expect(cleanPage.getByTestId('productivity-avg')).toHaveText('2.60');
    await expect(cleanPage.getByTestId('competitiveness-avg')).toHaveText('4.25');
    await cleanPage.goto('/kino-consulting-lab/#/laboratorios/lab-01?stage=5');
    await expect(cleanPage.getByTestId('prio-score-problem-1')).toHaveText('4.85');
    await cleanPage.goto('/kino-consulting-lab/#/laboratorios/lab-01?stage=6');
    await expect(cleanPage.getByTestId('ind-1-gap')).toContainText('60.00%');
    await expect(cleanPage.getByTestId('ind-2-gap')).toContainText('28.00%');

    await cleanContext.close();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(cleanConsoleErrors).toEqual([]);
  });
});
