export interface GoogleIntegrationConfig {
  googleClientId: string;
  appsScriptUrl: string;
  professorEmail: string;
  courseDriveFolderId: string;
}

export const DEFAULT_PROFESSOR_EMAIL = 'mauriciovelazquez@espacio3i.com';
export const DEFAULT_COURSE_DRIVE_FOLDER_ID = '1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf';
export const PRODUCTION_ORIGIN = 'https://mauriciovelazquez-coder.github.io';

const envClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() ?? '';
const envAppsScriptUrl = (import.meta.env.VITE_APPS_SCRIPT_URL as string | undefined)?.trim() ?? '';

export const STATIC_GOOGLE_CONFIG: GoogleIntegrationConfig = {
  googleClientId: envClientId,
  appsScriptUrl: envAppsScriptUrl,
  professorEmail: DEFAULT_PROFESSOR_EMAIL,
  courseDriveFolderId: DEFAULT_COURSE_DRIVE_FOLDER_ID,
};

export function isGoogleBackendConfigured(config: GoogleIntegrationConfig): boolean {
  return (
    config.googleClientId.trim().length > 10 &&
    config.appsScriptUrl.trim().startsWith('https://')
  );
}

/**
 * Carga `google-config.json` desde `public/` en tiempo de ejecución para permitir
 * configurar el Client ID público y la URL de Apps Script sin reconstruir toda la lógica,
 * respetando variables `VITE_*` si fueron definidas en compilación.
 */
export async function loadRuntimeGoogleConfig(): Promise<GoogleIntegrationConfig> {
  try {
    const baseUrl = import.meta.env.BASE_URL || '/';
    const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
    const response = await fetch(`${normalizedBase}google-config.json`, {
      method: 'GET',
      cache: 'no-store',
    });
    if (!response.ok) {
      return STATIC_GOOGLE_CONFIG;
    }
    const json = (await response.json()) as Partial<GoogleIntegrationConfig>;
    return {
      googleClientId: STATIC_GOOGLE_CONFIG.googleClientId || (json.googleClientId?.trim() ?? ''),
      appsScriptUrl: STATIC_GOOGLE_CONFIG.appsScriptUrl || (json.appsScriptUrl?.trim() ?? ''),
      professorEmail: json.professorEmail?.trim() || DEFAULT_PROFESSOR_EMAIL,
      courseDriveFolderId: json.courseDriveFolderId?.trim() || DEFAULT_COURSE_DRIVE_FOLDER_ID,
    };
  } catch {
    return STATIC_GOOGLE_CONFIG;
  }
}
