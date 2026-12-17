/**
 * Kino Consulting Lab - Backend
 * Archivo: Auth.gs
 * Verificación criptográfica de Google ID Tokens, emisión de sesión temporal HMAC y control de autorización docente/estudiantil.
 */

/**
 * Verifica que la implementación Web App esté ejecutándose bajo la cuenta oficial del profesor.
 */
function assertDeployerIsProfessor_() {
  var effectiveEmail = String(Session.getEffectiveUser().getEmail() || '').toLowerCase().trim();
  if (effectiveEmail && effectiveEmail !== KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase()) {
    throw createServiceError_(
      'INVALID_DEPLOYER',
      'El backend debe ejecutarse exclusivamente bajo la cuenta autorizada del profesor (' + KINO_CONFIG.PROFESSOR_EMAIL + ').'
    );
  }
}

/**
 * Verifica un Google ID Token (JWT emitido por Google Identity Services) directamente contra el endpoint oficial de Google OAuth2.
 */
function verifyGoogleIdToken_(idToken) {
  if (!idToken || typeof idToken !== 'string' || idToken.length < 40) {
    throw createServiceError_('AUTH_REQUIRED', 'No se proporcionó una credencial válida de Google.');
  }

  var expectedClientId = getConfiguredGoogleClientId_();
  if (!expectedClientId) {
    throw createServiceError_(
      'BACKEND_MISCONFIGURED',
      'Falta configurar la propiedad GOOGLE_CLIENT_ID en Google Apps Script. Consulta CONFIGURACION_GOOGLE.md.'
    );
  }

  var url = 'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(idToken);
  var response = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });

  var status = response.getResponseCode();
  if (status !== 200) {
    throw createServiceError_('AUTH_EXPIRED', 'La sesión de Google expiró o el token no es válido. Inicia sesión nuevamente.');
  }

  var payload = JSON.parse(response.getContentText());
  var iss = String(payload.iss || '');
  if (iss !== 'accounts.google.com' && iss !== 'https://accounts.google.com') {
    throw createServiceError_('AUTH_INVALID_ISSUER', 'Emisor del token OAuth no reconocido.');
  }

  if (String(payload.aud || '').trim() !== expectedClientId) {
    throw createServiceError_(
      'AUTH_AUDIENCE_MISMATCH',
      'El Client ID del token no coincide con GOOGLE_CLIENT_ID configurado en el servidor.'
    );
  }

  var emailVerified = payload.email_verified === true || String(payload.email_verified).toLowerCase() === 'true';
  var email = String(payload.email || '').toLowerCase().trim();
  var sub = String(payload.sub || '').trim();
  if (!emailVerified || !email || !sub) {
    throw createServiceError_('AUTH_UNVERIFIED_EMAIL', 'La cuenta de Google no cuenta con correo verificado.');
  }

  var expSeconds = Number(payload.exp || 0);
  var nowSeconds = Math.floor(new Date().getTime() / 1000);
  if (expSeconds <= nowSeconds) {
    throw createServiceError_('AUTH_EXPIRED', 'La credencial de Google ha expirado. Vuelve a iniciar sesión.');
  }

  var name = String(payload.name || email.split('@')[0] || 'Estudiante').trim();
  var picture = String(payload.picture || '').trim();
  var role = email === KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase() ? 'PROFESOR' : 'ESTUDIANTE';

  return {
    sub: sub,
    email: email,
    name: name,
    picture: picture,
    role: role
  };
}

/**
 * Codifica bytes o texto en Base64 URL-safe sin relleno.
 */
function base64UrlEncodeBytes_(bytes) {
  return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, '');
}

function base64UrlEncodeText_(text) {
  return base64UrlEncodeBytes_(Utilities.newBlob(text, 'text/plain').getBytes());
}

function base64UrlDecodeText_(encoded) {
  var padded = encoded;
  while (padded.length % 4 !== 0) {
    padded += '=';
  }
  var bytes = Utilities.base64DecodeWebSafe(padded);
  return Utilities.newBlob(bytes).getDataAsString('UTF-8');
}

/**
 * Emite un token de sesión temporal firmado con HMAC-SHA256 usando el secreto privado del servidor.
 */
function issueServerSessionToken_(verifiedUser) {
  var now = new Date().getTime();
  var expiresAt = now + KINO_CONFIG.SESSION_TTL_MS;
  var claims = {
    sub: verifiedUser.sub,
    email: verifiedUser.email,
    name: verifiedUser.name,
    picture: verifiedUser.picture || '',
    iat: now,
    exp: expiresAt
  };
  var encodedClaims = base64UrlEncodeText_(JSON.stringify(claims));
  var signatureBytes = Utilities.computeHmacSha256Signature(encodedClaims, getOrCreateSessionSecret_());
  var encodedSig = base64UrlEncodeBytes_(signatureBytes);
  return {
    token: encodedClaims + '.' + encodedSig,
    expiresAt: new Date(expiresAt).toISOString()
  };
}

/**
 * Valida un token de sesión temporal firmado por el servidor y recalcula el rol dinámicamente.
 */
function verifyServerSessionToken_(sessionToken) {
  if (!sessionToken || typeof sessionToken !== 'string' || sessionToken.indexOf('.') === -1) {
    throw createServiceError_('AUTH_REQUIRED', 'Sesión no iniciada.');
  }

  var parts = sessionToken.split('.');
  if (parts.length !== 2) {
    throw createServiceError_('AUTH_EXPIRED', 'Formato de sesión inválido.');
  }

  var encodedClaims = parts[0];
  var providedSig = parts[1];
  var expectedSigBytes = Utilities.computeHmacSha256Signature(encodedClaims, getOrCreateSessionSecret_());
  var expectedSig = base64UrlEncodeBytes_(expectedSigBytes);

  if (!constantTimeEquals_(providedSig, expectedSig)) {
    throw createServiceError_('AUTH_EXPIRED', 'Firma de sesión inválida o revocada. Vuelve a iniciar sesión.');
  }

  var claims = JSON.parse(base64UrlDecodeText_(encodedClaims));
  var now = new Date().getTime();
  if (!claims || !claims.exp || Number(claims.exp) <= now) {
    throw createServiceError_('AUTH_EXPIRED', 'Es necesario volver a iniciar sesión.');
  }

  var email = String(claims.email || '').toLowerCase().trim();
  var sub = String(claims.sub || '').trim();
  if (!email || !sub) {
    throw createServiceError_('AUTH_EXPIRED', 'Datos de sesión incompletos.');
  }

  var role = email === KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase() ? 'PROFESOR' : 'ESTUDIANTE';
  return {
    sub: sub,
    email: email,
    name: String(claims.name || email.split('@')[0]).trim(),
    picture: String(claims.picture || '').trim(),
    role: role
  };
}

/**
 * Comparación en tiempo constante para evitar ataques de temporización sobre firmas HMAC.
 */
function constantTimeEquals_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Autentica una solicitud entrante mediante `idToken` de Google o `sessionToken` emitido por este backend,
 * y verifica la autorización del usuario en la hoja `AUTORIZACIONES`.
 */
function authenticateAndAuthorize_(reqBody, allowPendingStudentForLogin) {
  assertDeployerIsProfessor_();

  var verifiedUser = null;
  var freshSession = null;

  if (reqBody && reqBody.idToken) {
    verifiedUser = verifyGoogleIdToken_(String(reqBody.idToken));
    freshSession = issueServerSessionToken_(verifiedUser);
  } else if (reqBody && reqBody.sessionToken) {
    verifiedUser = verifyServerSessionToken_(String(reqBody.sessionToken));
  } else {
    throw createServiceError_('AUTH_REQUIRED', 'Es necesario iniciar sesión con Google.');
  }

  if (verifiedUser.role === 'PROFESOR') {
    return {
      user: verifiedUser,
      authorized: true,
      authorizationStatus: 'ACTIVO',
      session: freshSession
    };
  }

  // Verificar autorización del estudiante en el registro docente
  var infra = ensureInfrastructure_();
  var authStatus = checkAndRegisterStudentAuthorization_(infra.spreadsheet, verifiedUser);

  if (authStatus !== 'ACTIVO' && !allowPendingStudentForLogin) {
    var msg =
      authStatus === 'REVOCADO'
        ? 'Tu acceso a la sincronización con Google Drive fue revocado por el profesor. Tus avances siguen resguardados localmente.'
        : 'Tu correo (' +
          verifiedUser.email +
          ') quedó registrado como pendiente de autorización docente. Puedes trabajar en modo local mientras el profesor autoriza tu cuenta.';
    throw createServiceError_('STUDENT_NOT_AUTHORIZED', msg);
  }

  return {
    user: verifiedUser,
    authorized: authStatus === 'ACTIVO',
    authorizationStatus: authStatus,
    session: freshSession
  };
}

/**
 * Exige explícitamente que el solicitante autenticado sea el profesor titular.
 */
function requireProfessorRole_(authContext) {
  if (
    !authContext ||
    !authContext.user ||
    authContext.user.role !== 'PROFESOR' ||
    authContext.user.email.toLowerCase() !== KINO_CONFIG.PROFESSOR_EMAIL.toLowerCase()
  ) {
    throw createServiceError_('FORBIDDEN_PROFESSOR_ONLY', 'Acceso exclusivo para el profesor titular autorizado.');
  }
}
