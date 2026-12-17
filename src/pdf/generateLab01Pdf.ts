import React from 'react';
import { pdf, type DocumentProps } from '@react-pdf/renderer';
import type { DossierRecord } from '../types/dossier';
import { buildPdfFileName } from '../utils/formatters';
import { Lab01ReportDocument } from './Lab01ReportDocument';

export async function generateLab01PdfBlob(dossier: DossierRecord): Promise<Blob> {
  const doc = React.createElement(Lab01ReportDocument, {
    dossier,
  }) as unknown as React.ReactElement<DocumentProps>;
  return await pdf(doc).toBlob();
}

export async function downloadLab01Pdf(dossier: DossierRecord): Promise<void> {
  const blob = await generateLab01PdfBlob(dossier);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = buildPdfFileName(dossier.organizationProfile.studentName);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
