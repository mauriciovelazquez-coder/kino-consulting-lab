import React from 'react';
import { pdf, type DocumentProps } from '@react-pdf/renderer';
import type { DossierRecord } from '../types/dossier';
import { buildLabPdfFileName } from '../utils/formatters';
import { Lab02ReportDocument } from './Lab02ReportDocument';

export async function generateLab02PdfBlob(dossier: DossierRecord): Promise<Blob> {
  const doc = React.createElement(Lab02ReportDocument, {
    dossier,
  }) as unknown as React.ReactElement<DocumentProps>;
  return await pdf(doc).toBlob();
}

export async function downloadLab02Pdf(dossier: DossierRecord): Promise<void> {
  const blob = await generateLab02PdfBlob(dossier);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = buildLabPdfFileName(dossier.organizationProfile.studentName, '02');
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
