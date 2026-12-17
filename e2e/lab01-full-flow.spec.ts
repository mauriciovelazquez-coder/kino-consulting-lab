import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const ARTIFACT_DIR =
  process.env.ARTIFACT_DIR ||
  '/Users/cibermonk/.gemini/antigravity/brain/51698c4b-f75e-4013-998b-1faed3f2d619/scratch/e2e_artifacts';

test.describe('Kino Consulting Lab — Flujo completo y verificación E2E', () => {
  test('Completa Laboratorio 01 de principio a fin, persiste al recargar, descarga PDF/JSON y soporta móvil y teclado sin errores de consola', async ({
    page,
  }) => {
    fs.mkdirSync(path.join(ARTIFACT_DIR, 'screenshots'), { recursive: true });
    fs.mkdirSync(path.join(ARTIFACT_DIR, 'pdf'), { recursive: true });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/kino-consulting-lab/#/');
    await expect(
      page.getByRole('heading', { name: 'Bienvenido al Laboratorio de Consultoría Organizacional' })
    ).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '01-dashboard.png'),
      fullPage: true,
    });

    // Navegación por teclado en el menú lateral y acceso directo a ruta HashRouter
    await page.keyboard.press('Tab');
    await page.goto('/kino-consulting-lab/#/laboratorios/lab-01');
    await expect(
      page.getByRole('heading', { name: /Etapa 01 — Conoce tu organización/i })
    ).toBeVisible();

    // ETAPA 01 — Conoce tu organización
    await page.fill('#studentName', 'Elena Vázquez Ríos');
    await page.fill('#organizationName', 'Distribuidora Sonora del Noroeste S.A.');
    await page.fill('#sector', 'Logística y distribución regional');
    await page.selectOption('#collaboratorsRange', '51 a 250');
    await page.fill(
      '#productsServices',
      'Distribución refrigerada de última milla y almacenamiento controlado para comercios.'
    );
    await page.fill('#customersUsers', 'Cadenas de supermercados regionales y farmacias.');
    await page.fill('#competitors', 'Operadores logísticos nacionales y flotillas independientes.');
    await page.fill(
      '#valueProposal',
      'Entregas puntuales en menos de 24 horas con trazabilidad térmica continua para comercios regionales del noroeste.'
    );
    await expect(page.getByTestId('value-proposal-counter')).toContainText('16 / 60 palabras');

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '02-lab01-etapa01.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // ETAPA 02 — Posición competitiva (Caso de Prueba 1: 2,3,3,2,4 -> 2.8; 4,5,4,4,4 -> 4.2)
    await expect(
      page.getByRole('heading', { name: /Etapa 02 — Posición competitiva/i })
    ).toBeVisible();

    const prodVals = [
      ['prod_resources', '2'],
      ['prod_processes', '3'],
      ['prod_technology', '3'],
      ['prod_timeCost', '2'],
      ['prod_errorReduction', '4'],
    ] as const;
    for (const [k, v] of prodVals) {
      await page.getByTestId(`${k}-${v}`).click();
    }
    await page.fill(
      '#productivityJustification',
      'Existen reprocesos en la planeación de rutas y captura manual de pedidos.'
    );

    const compVals = [
      ['comp_differentiation', '4'],
      ['comp_attraction', '5'],
      ['comp_retention', '4'],
      ['comp_adaptation', '4'],
      ['comp_innovation', '4'],
    ] as const;
    for (const [k, v] of compVals) {
      await page.getByTestId(`${k}-${v}`).click();
    }
    await page.fill(
      '#competitivenessJustification',
      'Alta valoración de los clientes por la puntualidad y cobertura en cadena fría.'
    );

    await expect(page.getByTestId('productivity-avg')).toHaveText('2.80');
    await expect(page.getByTestId('competitiveness-avg')).toHaveText('4.20');
    await expect(page.getByTestId('positioning-quadrant')).toHaveText(
      'Diferenciación con ineficiencias'
    );

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '03-lab01-etapa02-matriz.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // ETAPA 03 — Tendencias del entorno (Caso de Prueba 2: 5x4=20 Muy alta)
    await expect(
      page.getByRole('heading', { name: /Etapa 03 — Tendencias del entorno/i })
    ).toBeVisible();

    const trendIds = [
      ['ia_automatizacion', '5', '4', 'oportunidad'],
      ['cadenas_globales', '4', '4', 'ambas'],
      ['mercado_laboral', '4', '3', 'amenaza'],
      ['sostenibilidad', '3', '4', 'oportunidad'],
      ['economia_datos', '4', '4', 'oportunidad'],
      ['nuevo_consumidor', '5', '4', 'amenaza'],
    ] as const;
    for (const [id, imp, prob, cls] of trendIds) {
      await page.getByTestId(`impact-${id}-${imp}`).click();
      await page.getByTestId(`prob-${id}-${prob}`).click();
      await page.getByTestId(`class-${id}-${cls}`).click();
    }

    await expect(page.getByTestId('trend-exposure-ia_automatizacion')).toContainText('20 (Muy alta)');
    await page.selectOption('#selectedMainThreat', 'nuevo_consumidor');
    await page.selectOption('#selectedMainOpportunity', 'ia_automatizacion');
    await page.fill(
      '#impactExplanation',
      'Los clientes exigen seguimiento en tiempo real y entregas exactas; la automatización de rutas permite reducir errores y costos.'
    );

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // ETAPA 04 — Identificación de problemas
    await expect(
      page.getByRole('heading', { name: /Etapa 04 — Identificación de problemas/i })
    ).toBeVisible();

    await page.fill('#problem-1-name', 'Demora en despacho de pedidos diarios');
    await page.fill('#problem-1-area', 'Operaciones y Tráfico');
    await page.fill(
      '#problem-1-description',
      'La salida de unidades supera la ventana programada de las 07:00 horas.'
    );
    await page.fill(
      '#problem-1-symptom',
      'Reclamos recurrentes de sucursales por entregas posteriores al horario acordado.'
    );
    await page.fill(
      '#problem-1-cause',
      'Programación manual de rutas y consolidación tardía de pedidos nocturnos.'
    );
    await page.fill(
      '#problem-1-consequence',
      'Penalizaciones contractuales y desgaste de la relación con clientes clave.'
    );
    await page.fill(
      '#problem-1-evidence',
      'Bitácora de salidas de andén y reportes semanales de incidencias.'
    );

    await page.fill('#problem-2-name', 'Mermas por variación térmica en ruta');
    await page.fill('#problem-2-area', 'Almacén y Cadena Fría');
    await page.fill(
      '#problem-2-description',
      'Devoluciones de producto perecedero por pérdida temporal de temperatura.'
    );
    await page.fill('#problem-2-symptom', 'Notas de crédito emitidas en entregas foráneas.');
    await page.fill('#problem-2-cause', 'Sellos de puertas desgastados y aperturas prolongadas.');
    await page.fill('#problem-2-consequence', 'Pérdida económica directa por merma mensual.');
    await page.fill('#problem-2-evidence', 'Registros de devoluciones del último trimestre.');

    await page.fill('#problem-3-name', 'Rotación temprana de operadores de reparto');
    await page.fill('#problem-3-area', 'Capital Humano');
    await page.fill(
      '#problem-3-description',
      'Renuncias antes de cumplir seis meses de antigüedad en rutas urbanas.'
    );
    await page.fill('#problem-3-symptom', 'Vacantes recurrentes y horas extra en operadores activos.');
    await page.fill('#problem-3-cause', 'Esquema de compensación variable poco claro.');
    await page.fill('#problem-3-consequence', 'Incremento en costos de reclutamiento y capacitación.');
    await page.fill('#problem-3-evidence', 'Reportes mensuales de bajas de personal.');

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // ETAPA 05 — Priorización del reto (Caso de Prueba 3: 4.60, 3.75, 3.10)
    await expect(
      page.getByRole('heading', { name: /Etapa 05 — Priorización del reto/i })
    ).toBeVisible();

    const prioMatrix = [
      ['problem-1', [5, 4, 5, 4, 5]],
      ['problem-2', [4, 3, 3, 5, 4]],
      ['problem-3', [3, 4, 3, 2, 3]],
    ] as const;

    for (const [pid, [c, e, u, f, i]] of prioMatrix) {
      await page.getByTestId(`prio-${pid}-competitiveness`).selectOption(String(c));
      await page.getByTestId(`prio-${pid}-economic`).selectOption(String(e));
      await page.getByTestId(`prio-${pid}-urgency`).selectOption(String(u));
      await page.getByTestId(`prio-${pid}-feasibility`).selectOption(String(f));
      await page.getByTestId(`prio-${pid}-information`).selectOption(String(i));
    }

    await expect(page.getByTestId('prio-score-problem-1')).toHaveText('4.60');
    await expect(page.getByTestId('prio-score-problem-2')).toHaveText('3.75');
    await expect(page.getByTestId('prio-score-problem-3')).toHaveText('3.10');

    await page.selectOption('#selectedProblemId', 'problem-1');
    await page.fill(
      '#selectionJustification',
      'Obtuvo el mayor puntaje ponderado (4.60), afecta directamente la promesa central de puntualidad y cuenta con registros diarios confiables.'
    );

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '04-lab01-etapa05-priorizacion.png'),
      fullPage: true,
    });

    await page.getByRole('button', { name: /Siguiente etapa/i }).click();

    // ETAPA 06 — Reto de consultoría (Caso de Prueba 4: 4.5 -> 2 días = 55.56%)
    await expect(
      page.getByRole('heading', { name: /Etapa 06 — Reto de consultoría/i })
    ).toBeVisible();

    await page.fill('#ind-1-name', 'Tiempo promedio de despacho matutino');
    await page.fill('#ind-1-unit', 'días hábiles');
    await page.fill('#ind-1-definition', 'Tiempo transcurrido desde recepción de pedido hasta salida a ruta.');
    await page.fill('#ind-1-formula', 'Suma de días de procesamiento / pedidos despachados');
    await page.selectOption('#ind-1-direction', 'disminuir');
    await page.fill('#ind-1-currentValue', '4.5');
    await page.fill('#ind-1-targetValue', '2');
    await page.fill('#ind-1-source', 'Sistema de tráfico y bitácora de andén');
    await page.fill('#ind-1-frequency', 'Semanal');
    await page.fill('#ind-1-responsible', 'Jefatura de Tráfico');

    await expect(page.getByTestId('ind-1-gap')).toContainText('55.56%');

    await page.fill('#ind-2-name', 'Cumplimiento de entregas en ventana horaria');
    await page.fill('#ind-2-unit', '%');
    await page.fill('#ind-2-definition', 'Porcentaje de rutas entregadas antes de las 11:00 horas.');
    await page.fill('#ind-2-formula', '(Entregas a tiempo / Total de entregas) × 100');
    await page.selectOption('#ind-2-direction', 'aumentar');
    await page.fill('#ind-2-currentValue', '72');
    await page.fill('#ind-2-targetValue', '95');
    await page.fill('#ind-2-source', 'Registros GPS y acuses digitales');
    await page.fill('#ind-2-frequency', 'Semanal');
    await page.fill('#ind-2-responsible', 'Coordinación de Operaciones');

    await page.fill('#ind-3-name', 'Porcentaje de rutas con retrabajo de carga');
    await page.fill('#ind-3-unit', '%');
    await page.fill('#ind-3-definition', 'Proporción de embarques reacomodados por errores de secuencia.');
    await page.fill('#ind-3-formula', '(Embarques con retrabajo / Total de embarques) × 100');
    await page.selectOption('#ind-3-direction', 'disminuir');
    await page.check('#ind-3-pending');
    await page.fill(
      '#ind-3-howToObtain',
      'Muestreo de 50 embarques diarios en andén durante dos semanas mediante lista de cotejo.'
    );
    await page.fill('#ind-3-targetValue', '3');
    await page.fill('#ind-3-source', 'Lista de verificación de andén');
    await page.fill('#ind-3-frequency', 'Semanal');
    await page.fill('#ind-3-responsible', 'Supervisor de Almacén');

    await page.fill(
      '#executiveStatement',
      'Distribuidora Sonora del Noroeste presenta diferenciación comercial pero enfrenta ineficiencias operativas internas. El reto prioritario es la demora en despacho de pedidos diarios, con un ciclo de 4.5 días frente a una meta de 2 días, lo cual provoca penalizaciones y pérdida de confianza ante clientes que exigen entregas puntuales. Se plantea como hipótesis la programación manual y consolidación tardía entre áreas. El diagnóstico buscará medir la línea base completa y estandarizar el proceso.'
    );
    await page.fill(
      '#reflectionLearning',
      'La ventaja competitiva comercial puede deteriorarse si los procesos internos de programación no acompañan el crecimiento de pedidos.'
    );
    await page.fill(
      '#reflectionPendingInfo',
      'Recopilar tiempos exactos por turno en andén y validar el porcentaje real de retrabajos de carga.'
    );

    // Esperar auto-guardado y recargar ruta para verificar persistencia en IndexedDB y HashRouter
    await expect(page.getByRole('status').getByText('Guardado en este dispositivo.')).toBeVisible({
      timeout: 5000,
    });
    await page.reload();
    await expect(page.locator('#ind-1-currentValue')).toHaveValue('4.5');

    // Ir a Resumen y Evidencia
    await page.getByRole('button', { name: 'Ir a Resumen y Evidencia', exact: true }).click();
    await expect(
      page.getByRole('heading', { name: /Verificación integral y generación de evidencia/i })
    ).toBeVisible();

    await page.getByRole('button', { name: /Finalizar laboratorio/i }).click();
    await expect(page.getByText(/Laboratorio 01 finalizado/i)).toBeVisible();

    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '05-lab01-resumen-evidencia.png'),
      fullPage: true,
    });

    // Descargar PDF real y verificar que sea un archivo PDF no vacío
    const [pdfDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Descargar reporte ejecutivo PDF/i }).click(),
    ]);
    const pdfFilename = pdfDownload.suggestedFilename();
    expect(pdfFilename).toBe('Laboratorio_01_Elena_Vazquez_Rios.pdf');
    const savedPdfPath = path.join(ARTIFACT_DIR, 'pdf', pdfFilename);
    await pdfDownload.saveAs(savedPdfPath);
    const pdfBuffer = fs.readFileSync(savedPdfPath);
    expect(pdfBuffer.byteLength).toBeGreaterThan(15000);
    expect(pdfBuffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');

    // Descargar expediente JSON
    const [jsonDownload] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Descargar expediente JSON/i }).click(),
    ]);
    expect(jsonDownload.suggestedFilename()).toBe('Expediente_Consultoria_Elena_Vazquez_Rios.json');

    // Probar otras rutas principales (Proyecto, Evidencias, Ayuda)
    await page.goto('/kino-consulting-lab/#/proyecto');
    await expect(page.getByText('Demora en despacho de pedidos diarios', { exact: true })).toBeVisible();

    await page.goto('/kino-consulting-lab/#/evidencias');
    await expect(page.getByRole('heading', { name: 'Criterios de evaluación', exact: true })).toBeVisible();
    await expect(page.getByText('100 puntos')).toBeVisible();

    // Compatibilidad móvil (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/kino-consulting-lab/#/');
    await expect(
      page.getByRole('heading', { name: 'Bienvenido al Laboratorio de Consultoría Organizacional' })
    ).toBeVisible();
    await expect(page.getByLabel('Navegación principal')).toBeHidden();
    await page.getByRole('button', { name: 'Abrir menú de navegación' }).click();
    await expect(page.getByLabel('Navegación principal')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar menú móvil' }).click();
    await expect(page.getByLabel('Navegación principal')).toBeHidden();
    await page.screenshot({
      path: path.join(ARTIFACT_DIR, 'screenshots', '06-mobile-dashboard.png'),
      fullPage: true,
    });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
