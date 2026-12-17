import React from 'react';
import { describe, expect, it } from 'vitest';
import { renderToBuffer, type DocumentProps } from '@react-pdf/renderer';
import { createDemoDossier } from '../domain/demoData';
import { recalculateDossier } from '../domain/calculations';
import { Lab01ReportDocument } from '../pdf/Lab01ReportDocument';

describe('Generación de reporte ejecutivo PDF en navegador/Node', () => {
  it('Genera un PDF válido con caracteres especiales, acentos y respuestas extensas', async () => {
    const demo = createDemoDossier();
    demo.organizationProfile.studentName = 'José Ángel Núñez-Quirós';
    demo.organizationProfile.organizationName = 'Organización Agropecuaria Peña & Hijos, S.A.';
    demo.labs.lab01.stage06.executiveStatement = Array.from(
      { length: 145 },
      (_, i) => `palabra${i + 1}`
    ).join(' ');
    const recalculated = recalculateDossier(demo);

    const buffer = await renderToBuffer(
      React.createElement(Lab01ReportDocument, {
        dossier: recalculated,
      }) as unknown as React.ReactElement<DocumentProps>
    );
    expect(buffer).toBeInstanceOf(Buffer);
    expect(buffer.byteLength).toBeGreaterThan(10000);
    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
  }, 20000);
});
