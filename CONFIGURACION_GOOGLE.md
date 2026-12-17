# CONFIGURACION_GOOGLE.md — Guía Paso a Paso de Integración con Google Drive y Google Sheets

Esta guía describe cómo activar la autenticación real con Google (`CONTINUAR CON GOOGLE`), el almacenamiento automático en la carpeta privada del profesor en Google Drive, la base de datos en Google Sheets y el **Panel Docente** para **Kino Consulting Lab**.

> **Nota importante de operación continua:** Mientras completas esta configuración inicial, la aplicación publicada en GitHub Pages (`https://mauriciovelazquez-coder.github.io/kino-consulting-lab/`) **funciona al 100% en modo local (IndexedDB + exportación PDF/JSON)** sin bloquear a ningún estudiante.

---

## Resumen de Arquitectura de Seguridad

1. **Frontend estático en GitHub Pages** (`https://mauriciovelazquez-coder.github.io/kino-consulting-lab/`):
   - Utiliza **Google Identity Services** (OAuth 2.0 Web Client ID público, **sin Client Secret** en el navegador).
   - Obtiene un `id_token` (JWT OpenID Connect) firmado criptográficamente por Google con el nombre, correo verificado e identificador único (`sub`) del usuario.
   - Envía solicitudes `POST` con `Content-Type: text/plain;charset=utf-8` al servicio Web App de Google Apps Script (evitando bloqueos de preflight `OPTIONS` / CORS en `script.google.com`).
2. **Backend autenticado en Google Apps Script** (`Kino Consulting Lab - Backend`):
   - Proyecto independiente (separado por completo del script `Classroom Clase Kino`).
   - Se ejecuta bajo la identidad del profesor titular (`mauriciovelazquez@espacio3i.com`), manteniendo **100% privada** la carpeta principal de la materia (`1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf`).
   - Verifica cada `id_token` directamente contra `https://oauth2.googleapis.com/tokeninfo` comprobando firma, expiración, correo verificado y audiencia (`GOOGLE_CLIENT_ID`).
   - Valida permisos en el servidor: únicamente `mauriciovelazquez@espacio3i.com` recibe el rol `PROFESOR` y acceso al **Panel Docente**; cada `ESTUDIANTE` autorizado solo puede leer y actualizar su propio expediente (`sub`).

---

## Paso 1. Crear el OAuth Client ID público en Google Cloud Console

1. Inicia sesión en [Google Cloud Console](https://console.cloud.google.com/) exclusivamente con la cuenta **`mauriciovelazquez@espacio3i.com`**.
2. En el selector superior de proyectos, haz clic en **Proyecto nuevo** (New Project):
   - **Nombre del proyecto:** `Kino Consulting Lab`
   - Haz clic en **Crear** y selecciónalo.
3. En el menú lateral izquierdo ve a **APIs y servicios → Biblioteca** (*APIs & Services → Library*) y verifica/habilita (opcional si usarás solo Apps Script, recomendado para administración):
   - **Google Drive API**
   - **Google Sheets API**
4. Ve a **APIs y servicios → Pantalla de consentimiento de OAuth** (*OAuth consent screen* / *Google Auth Platform*):
   - Si perteneces al dominio Workspace (`espacio3i.com`) pero tus estudiantes de la Universidad Kino iniciarán sesión con cuentas externas (`@unikino.mx`, `@gmail.com`, etc.), selecciona tipo de audiencia **Externo (External)** y publícalo en estado **En producción (In production)** para que cualquier estudiante autorizado pueda autenticarse sin límite de 100 usuarios de prueba.
   - **Nombre de la aplicación:** `Kino Consulting Lab — Universidad Kino`
   - **Correo de asistencia del usuario y contacto del desarrollador:** `mauriciovelazquez@espacio3i.com`
   - **Dominios autorizados:** `github.io`
   - No agregues permisos sensibles de Drive en el Client ID del frontend (el frontend únicamente solicita identidad básica OpenID: `openid`, `email`, `profile`, lo cual **no requiere verificación de seguridad de Google**).
5. Ve a **APIs y servicios → Credenciales** (*Credentials*):
   - Haz clic en **+ Crear credenciales → ID de cliente de OAuth** (*Create Credentials → OAuth client ID*).
   - **Tipo de aplicación:** `Aplicación web` (*Web application*).
   - **Nombre:** `Kino Consulting Lab - GitHub Pages`
   - En **Orígenes de JavaScript autorizados** (*Authorized JavaScript origins*), agrega exactamente:
     - `https://mauriciovelazquez-coder.github.io`
     - `http://localhost:5173`
     - `http://127.0.0.1:4173`
   - *(Deja vacío "URI de redireccionamiento autorizados", ya que Google Identity Services funciona mediante popup/FedCM en SPA).*
   - Haz clic en **Crear** y copia únicamente el **ID de cliente** (termina en `.apps.googleusercontent.com`). **Nunca copies ni subas el Secreto del cliente al repositorio.**

---

## Paso 2. Crear y autorizar el proyecto Google Apps Script (`Kino Consulting Lab - Backend`)

1. Abre [script.google.com](https://script.google.com/) habiendo iniciado sesión con **`mauriciovelazquez@espacio3i.com`**.
   - **Importante:** No modifiques tu proyecto existente `Classroom Clase Kino`. Haz clic en **+ Nuevo proyecto** (*New project*).
2. Haz clic en el título superior *"Proyecto sin título"* y cámbialo exactamente a:
   ```text
   Kino Consulting Lab - Backend
   ```
3. En la barra lateral izquierda del editor de Apps Script haz clic en el ícono de engrane **Configuración del proyecto** (*Project Settings*):
   - Marca la casilla **Mostrar el archivo de manifiesto "appsscript.json" en el editor**.
4. Regresa al **Editor** (`< >`) en la barra lateral izquierda y copia el contenido de los archivos generados en este repositorio dentro de `backend/apps-script/`:
   - Abre `appsscript.json` en el editor y reemplaza todo su contenido por el de `backend/apps-script/appsscript.json`.
   - Reemplaza el contenido de `Código.gs` por el de `backend/apps-script/Código.gs`.
   - Haz clic en **+** junto a *Archivos* → **Secuencia de comandos** (*Script*) para crear estos 5 archivos adicionales (sin escribir `.gs` al nombrarlos, Apps Script lo añade solo) y pega su contenido respectivo:
     1. `Config` ← `backend/apps-script/Config.gs`
     2. `Auth` ← `backend/apps-script/Auth.gs`
     3. `Storage` ← `backend/apps-script/Storage.gs`
     4. `Recovery` ← `backend/apps-script/Recovery.gs`
     5. `Tracking` ← `backend/apps-script/Tracking.gs`
   - Presiona `Cmd + S` (Guardar proyecto).
5. **Registrar tu `GOOGLE_CLIENT_ID` en las propiedades privadas del servidor:**
   - En **Configuración del proyecto** (engrane izquierdo), baja hasta **Propiedades de secuencia de comandos** (*Script Properties*).
   - Haz clic en **Añadir propiedad de secuencia de comandos**:
     - **Propiedad:** `GOOGLE_CLIENT_ID`
     - **Valor:** pega el ID de cliente creado en el Paso 1 (`...apps.googleusercontent.com`).
   - Haz clic en **Guardar propiedades de secuencia de comandos**.
6. **Inicializar carpetas y hoja de Google Sheets + Autorizar permisos del profesor:**
   - Regresa al **Editor** (`< >`), selecciona el archivo `Código.gs`.
   - En la barra superior de ejecución (junto a *Ejecutar* / *Depurar*), elige en el menú desplegable la función **`inicializarKinoConsultingLab`** y haz clic en **Ejecutar**.
   - Google mostrará el diálogo **Se requiere autorización** → Haz clic en **Revisar permisos** → Selecciona `mauriciovelazquez@espacio3i.com` → **Permitir**.
   - Al concluir la ejecución verás en el registro inferior los enlaces directos a la estructura creada automáticamente dentro de `Nuevos Paradigmas para la Competitividad - Materia` (`1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf`):
     ```text
     Kino Consulting Lab/
       ├── Base de datos de laboratorios/
       ├── Seguimiento académico/
       │     └── Seguimiento académico - Kino Consulting Lab (Google Sheet con pestañas ESTUDIANTES, LABORATORIOS, INDICADORES, RESULTADOS LABORATORIO 01, AUTORIZACIONES)
       └── Expedientes/
     ```

---

## Paso 3. Implementar el Backend como Aplicación Web (Web App)

1. Dentro del editor de `Kino Consulting Lab - Backend`, haz clic arriba a la derecha en **Implementar → Nueva implementación** (*Deploy → New deployment*).
2. Haz clic en el engrane junto a *Selecciona el tipo* y elige **Aplicación web** (*Web app*).
3. Configura exactamente estas opciones:
   - **Descripción:** `Kino Consulting Lab Backend v1.1.0`
   - **Ejecutar como (*Execute as*):** `Yo (mauriciovelazquez@espacio3i.com)`
   - **Quién tiene acceso (*Who has access*):** `Cualquier persona` (*Anyone*)
     *(Nota de seguridad: esto únicamente habilita que el navegador desde `https://mauriciovelazquez-coder.github.io` alcance el endpoint HTTPS sin bloqueo CORS de redirección de login HTML; dentro de `doPost`, toda petición sin un `id_token` firmado por Google y autorizado es rechazada de inmediato y `doGet` no expone ningún dato académico).*
4. Haz clic en **Implementar** (*Deploy*) y copia la **URL de la aplicación web** (tiene la forma `https://script.google.com/macros/s/AKfycb.../exec`).

---

## Paso 4. Conectar los identificadores públicos con el Frontend en GitHub Pages

1. Abre el archivo `public/google-config.json` en este repositorio y coloca los dos valores obtenidos:
   ```json
   {
     "googleClientId": "TU_CLIENT_ID.apps.googleusercontent.com",
     "appsScriptUrl": "https://script.google.com/macros/s/TU_DEPLOYMENT_ID/exec",
     "professorEmail": "mauriciovelazquez@espacio3i.com",
     "courseDriveFolderId": "1ExYATR-MybhCNd_YtYQW0fDIP_AMMLsf"
   }
   ```
2. Publica la actualización a GitHub Pages ejecutando en la terminal del proyecto:
   ```bash
   npm run deploy
   ```
   *(También puedes compartirme ambos valores —el `Client ID` y la `URL /exec` de la aplicación web— en este chat y yo actualizaré `public/google-config.json`, ejecutaré las verificaciones y lo publicaré por ti).*

---

## Paso 5. Operación Docente Durante el Curso

1. Entra a `https://mauriciovelazquez-coder.github.io/kino-consulting-lab/`, haz clic en **CONTINUAR CON GOOGLE**, acepta el aviso académico e inicia sesión con **`mauriciovelazquez@espacio3i.com`**.
2. El servidor validará tu identidad y habilitará en el menú lateral izquierdo la sección exclusiva **Panel Docente** (`/#/panel-docente`).
3. En la sección inferior **Autorización de correos de estudiantes** del Panel Docente puedes:
   - Pegar la lista de correos de tus estudiantes de Google Classroom para autorizarlos de antemano, o
   - Aprobar con un clic a los estudiantes que aparezcan como `PENDIENTE`, o
   - Cambiar temporalmente la política a *"Autorizar automáticamente cuentas Google verificadas en clase"* durante la primera sesión presencial.
4. Cada vez que actualices código en Apps Script en el futuro, recuerda usar **Implementar → Administrar implementaciones → Editar (lápiz) → Versión: Nueva versión → Implementar** para conservar la misma URL `/exec`.
