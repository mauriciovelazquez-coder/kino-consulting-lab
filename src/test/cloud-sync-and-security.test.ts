import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDemoDossier } from '../domain/demoData';
import { createEmptyDossier } from '../domain/migrations';
import {
  blobToBase64,
  CloudServiceError,
  computeDossierContentFingerprint,
  fetchTeacherDashboard,
  finalizeStudentLabInCloud,
  isDossierMeaningfullyPopulated,
  loginWithGoogleIdToken,
  syncStudentCloudDossier,
} from '../services/googleCloudClient';

describe('Cliente de sincronización Google Drive / Apps Script y reglas de seguridad', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('Distingue un expediente vacío de uno con datos capturados y calcula huellas deterministas', () => {
    const empty = createEmptyDossier('primary');
    expect(isDossierMeaningfullyPopulated(empty)).toBe(false);

    const populated = createDemoDossier();
    populated.id = 'primary';
    expect(isDossierMeaningfullyPopulated(populated)).toBe(true);

    const fp1 = computeDossierContentFingerprint(populated);
    const cloneWithDifferentUpdatedAt = {
      ...populated,
      updatedAt: '2027-01-15T12:00:00.000Z',
    };
    const fp2 = computeDossierContentFingerprint(cloneWithDifferentUpdatedAt);
    expect(fp1).toBe(fp2);
  });

  it('Bloquea estrictamente cualquier intento de sincronizar o finalizar un expediente en modo demostración', async () => {
    const demo = createDemoDossier();
    expect(demo.id).toBe('demo');

    await expect(
      syncStudentCloudDossier(
        'https://script.google.com/macros/s/fake-test/exec',
        { sessionToken: 'tok' },
        demo,
        'manual_retry'
      )
    ).rejects.toMatchObject({
      errorCode: 'DEMO_SYNC_FORBIDDEN',
    });

    const dummyPdf = new Blob(['%PDF-1.4 ficticio'], { type: 'application/pdf' });
    await expect(
      finalizeStudentLabInCloud(
        'https://script.google.com/macros/s/fake-test/exec',
        { sessionToken: 'tok' },
        demo,
        'lab-01',
        dummyPdf
      )
    ).rejects.toMatchObject({
      errorCode: 'DEMO_SYNC_FORBIDDEN',
    });
  });

  it('Envía peticiones POST simples (text/plain;charset=utf-8) libres de preflight CORS y codifica PDF en Base64', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const headers = init?.headers as Record<string, string>;
      expect(init?.method).toBe('POST');
      expect(headers['Content-Type']).toBe('text/plain;charset=utf-8');
      expect(headers['Authorization']).toBeUndefined();

      const body = JSON.parse(String(init?.body)) as {
        action: string;
        payload: { pdfBase64?: string; labId?: string };
      };

      if (body.action === 'auth.login') {
        return new Response(
          JSON.stringify({
            ok: true,
            data: {
              user: {
                sub: 'google-sub-ficticio-01',
                email: 'sofia.alumno.ficticio@unikino.mx',
                name: 'Sofía Alumna Ficticia',
                picture: '',
                role: 'ESTUDIANTE',
              },
              authorized: true,
              authorizationStatus: 'ACTIVO',
              sessionToken: 'hmac-session-token',
              sessionExpiresAt: '2027-12-31T23:59:59.000Z',
            },
            serverTime: new Date().toISOString(),
          }),
          { status: 200 }
        );
      }

      if (body.action === 'lab.finalize') {
        expect(body.payload.labId).toBe('lab-01');
        const decodedHeader = atob(String(body.payload.pdfBase64)).slice(0, 5);
        expect(decodedHeader).toBe('%PDF-');
        return new Response(
          JSON.stringify({
            ok: true,
            data: {
              evidenceDelivered: true,
              professorAccessConfirmed: true,
              completedAt: '2026-12-17T15:00:00.000Z',
              syncedAt: '2026-12-17T15:00:00.000Z',
              labId: 'lab-01',
              pdfFileName: 'Laboratorio 01.pdf',
              pdfFileId: 'drive-pdf-id-01',
              pdfUrl: 'https://drive.google.com/file/d/drive-pdf-id-01/view',
              jsonFileId: 'drive-json-id-01',
              jsonUrl: 'https://drive.google.com/file/d/drive-json-id-01/view',
              studentFolderName: 'Sofía Alumna Ficticia',
            },
            serverTime: new Date().toISOString(),
          }),
          { status: 200 }
        );
      }

      return new Response(
        JSON.stringify({
          ok: false,
          errorCode: 'FORBIDDEN_PROFESSOR_ONLY',
          error: 'Acceso exclusivo para el profesor titular autorizado.',
        }),
        { status: 200 }
      );
    });

    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const loginRes = await loginWithGoogleIdToken(
      'https://script.google.com/macros/s/test-deploy/exec',
      'fake.jwt.token.for.unit.test'
    );
    expect(loginRes.user.role).toBe('ESTUDIANTE');
    expect(loginRes.authorized).toBe(true);

    const primaryDossier = {
      ...createDemoDossier(),
      id: 'primary' as const,
    };
    const pdfBlob = new Blob(['%PDF-1.4 contenido vectorial de prueba'], {
      type: 'application/pdf',
    });
    const b64 = await blobToBase64(pdfBlob);
    expect(atob(b64).startsWith('%PDF-')).toBe(true);

    const finalizeRes = await finalizeStudentLabInCloud(
      'https://script.google.com/macros/s/test-deploy/exec',
      { sessionToken: loginRes.sessionToken },
      primaryDossier,
      'lab-01',
      pdfBlob
    );
    expect(finalizeRes.evidenceDelivered).toBe(true);
    expect(finalizeRes.professorAccessConfirmed).toBe(true);

    // Verificar rechazo de servidor cuando un estudiante intenta consultar teacher.dashboard
    await expect(
      fetchTeacherDashboard('https://script.google.com/macros/s/test-deploy/exec', {
        sessionToken: loginRes.sessionToken,
      })
    ).rejects.toBeInstanceOf(CloudServiceError);
  });
});
