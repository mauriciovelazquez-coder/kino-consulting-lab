export interface GoogleCredentialResponse {
  credential: string;
  select_by?: string;
}

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    use_fedcm_for_prompt?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      type?: 'standard' | 'icon';
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
      shape?: 'rectangular' | 'pill' | 'circle' | 'square';
      logo_alignment?: 'left' | 'center';
      width?: number;
      locale?: string;
    }
  ) => void;
  prompt: (momentListener?: (notification: { isNotDisplayed?: () => boolean }) => void) => void;
  disableAutoSelect: () => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

let gisLoadPromise: Promise<GoogleAccountsId> | null = null;

/**
 * Carga bajo demanda el SDK oficial de Google Identity Services (`accounts.google.com/gsi/client`)
 * únicamente cuando existe conexión y el usuario solicita iniciar sesión con Google,
 * manteniendo el funcionamiento 100% offline sin errores de consola cuando no hay internet.
 */
export function loadGoogleIdentityServices(): Promise<GoogleAccountsId> {
  if (window.google?.accounts?.id) {
    return Promise.resolve(window.google.accounts.id);
  }

  if (gisLoadPromise) {
    return gisLoadPromise;
  }

  gisLoadPromise = new Promise<GoogleAccountsId>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-kino-gis="true"]'
    );
    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.google?.accounts?.id) {
          resolve(window.google.accounts.id);
        } else {
          gisLoadPromise = null;
          reject(new Error('Google Identity Services no inicializó correctamente.'));
        }
      });
      existingScript.addEventListener('error', () => {
        gisLoadPromise = null;
        reject(new Error('No fue posible cargar Google Identity Services. Verifica tu conexión a internet.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset.kinoGis = 'true';
    script.onload = () => {
      if (window.google?.accounts?.id) {
        resolve(window.google.accounts.id);
      } else {
        gisLoadPromise = null;
        reject(new Error('El cliente de autenticación de Google no está disponible.'));
      }
    };
    script.onerror = () => {
      gisLoadPromise = null;
      reject(new Error('Sin conexión a Google Identity Services. Puedes continuar trabajando en modo local.'));
    };
    document.head.appendChild(script);
  });

  return gisLoadPromise;
}
