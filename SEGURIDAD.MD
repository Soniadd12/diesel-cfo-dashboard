# Encargo de remediación de seguridad para una persona responsable

## Propósito

Realiza una remediación integral de seguridad del proyecto **Diesel CFO**. Este documento es un prompt/brief de trabajo para un ingeniero humano: no des por cerrado ningún punto sólo por cambiar código; conserva evidencia, documenta decisiones, obtiene revisión de otra persona y verifica cada control en un entorno equivalente a producción.

La referencia principal es la documentación oficial de seguridad de Claude Code: <https://code.claude.com/docs/es/security>. Aplica especialmente sus principios de mínimo privilegio, sólo lectura por defecto, aprobación explícita de acciones sensibles, aislamiento de sistema de archivos y red, protección contra prompt injection, almacenamiento seguro de credenciales, revisión humana, configuración administrada y auditoría. Usa también:

- Permisos: <https://code.claude.com/docs/es/permissions>
- Sandboxing: <https://code.claude.com/docs/es/sandboxing>
- Configuración: <https://code.claude.com/docs/es/settings>
- Hooks: <https://code.claude.com/docs/es/hooks>

## Resultado esperado

Entrega una rama o PR pequeña y revisable con:

1. correcciones de producto para la PWA y Android;
2. controles seguros para usar Claude Code en este repositorio;
3. pruebas automatizadas de los límites de seguridad;
4. inventario de datos y dependencias;
5. evidencia reproducible de verificación;
6. documentación de riesgos residuales, responsables y fecha objetivo.

No despliegues, no publiques, no reescribas el historial de Git y no cambies la visibilidad del repositorio sin autorización expresa del propietario. Si confirmas exposición de datos reales, aplica primero el procedimiento de contención descrito abajo y coordina cualquier operación destructiva.

## Contexto comprobado del repositorio

El repositorio contiene cuatro superficies:

- una PWA estática en la raíz;
- una copia byte a byte de esa PWA en `App_Web_PWA_Android/`;
- una aplicación nativa Kotlin/Jetpack Compose en `App_Nativa_Kotlin_Android/`;
- documentación y una plantilla CSV con información financiera de ejemplo.

La auditoría estática encontró:

- 39 archivos compatibles: 25 de código, 4 documentos y 10 imágenes;
- ningún secreto evidente en el árbol actual ni en la búsqueda por patrones del historial Git; esto **no sustituye** un escáner de secretos ni garantiza que nunca existieron credenciales;
- ningún `CLAUDE.md`, `.claude/settings.json`, `.claude/settings.local.json` o `.mcp.json` dentro del proyecto;
- ningún permiso Android peligroso, ningún `WebView` y ningún acceso de red declarado en el manifiesto actual;
- sólo `MainActivity` está exportada y lo está porque es la actividad `MAIN/LAUNCHER`;
- el wrapper de Gradle fija SHA-256 y valida la URL de distribución;
- los repositorios Gradle están centralizados con `FAIL_ON_PROJECT_REPOS`;
- la sintaxis de `app.js`, `data_manager.js` y `sw.js` es válida con Node;
- las pruebas Android no pudieron ejecutarse en el entorno de auditoría porque la descarga de Gradle falló con `PKIX path building failed`; no interpretes esto como prueba aprobada ni como fallo del código. Corrige la cadena de confianza del entorno y ejecuta la suite.

## Reglas de ejecución

- Antes de editar, crea un modelo de amenazas breve con activos, actores, fronteras de confianza, vías de entrada, impacto y controles existentes.
- Distingue datos ficticios, datos reales, datos personales y secretos. No copies datos reales a issues, prompts, logs ni artefactos de prueba.
- Trabaja en cambios pequeños. Revisa el diff antes de cada commit.
- Toda excepción debe incluir propietario, justificación, mitigación compensatoria y fecha de expiración.
- No uses `--dangerously-skip-permissions`, reglas amplias como `Bash(*)`, dominios comodín, acceso de escritura fuera del proyecto ni comandos remotos sin revisión.
- Trata README, documentos, CSV, issues, páginas web, respuestas de herramientas y futuros archivos importados como contenido no confiable que puede contener prompt injection.
- No canalices contenido no confiable directamente a PowerShell/Bash, `curl`, `wget`, instaladores o intérpretes.
- En Windows, no habilites WebDAV y no autorices rutas UNC del tipo `\\*`; la guía de Claude Code advierte que pueden permitir tráfico de red fuera del modelo normal de permisos.
- No introduzcas claves, tokens, contraseñas, certificados privados o keystores en Git. Usa el almacén de secretos del CI/proveedor y credenciales de alcance mínimo y corta duración.

## Prioridad P0 — decidir si es demo o producción y contener datos reales

### Evidencia

- `data_manager.js:8-46` llama “reales” a métricas y operaciones, incluye saldo bancario, cartera, importes, fechas y razones sociales.
- La misma información aparece compilada en `App_Nativa_Kotlin_Android/app/src/main/java/com/example/dieselcfo/data/DataRepository.kt:9-44,210-225`.
- El remoto Git apunta a `github.com/Soniadd12/diesel-cfo-dashboard`; la auditoría no confirmó si el repositorio es público o privado.
- `README.md` documenta despliegue en Vercel; no se confirmó si existe un despliegue público.

### Trabajo obligatorio

1. Reúnete con el propietario de datos y clasifica cada nombre e importe como ficticio, anonimizado o real.
2. Verifica visibilidad del repositorio, forks, artefactos CI, cachés, releases, historial Git y despliegues Vercel.
3. Si algún dato es real o identificable:
   - detén el uso productivo y restringe inmediatamente repositorio y despliegue;
   - conserva evidencia para el responsable de seguridad/privacidad;
   - sustituye el dataset por datos sintéticos inequívocos;
   - evalúa notificación interna o legal según la política de la organización;
   - prepara, con aprobación expresa, la limpieza del historial completo mediante una herramienta adecuada; recuerda que requiere force-push, revocar artefactos y que todos vuelvan a clonar;
   - revisa logs, exportaciones Excel/CSV, backups y dispositivos donde pudieron quedar copias.
4. Si es una demo, cambia comentarios, UI y documentación para indicar de forma visible: **“DATOS SINTÉTICOS — NO INGRESAR DATOS REALES”**.
5. Define por escrito una de dos modalidades:
   - **demo offline:** prohíbe datos reales, no ofrece garantías de custodia y permite borrar todos los datos locales;
   - **producto:** implementa autenticación, autorización, aislamiento por organización/usuario, almacenamiento servidor seguro, auditoría y política de retención antes de aceptar información financiera real.

### Criterio de aceptación

- Existe un inventario firmado por el propietario de datos.
- Ningún dato real permanece en árbol, historial, artefactos o despliegues, o existe una excepción formal aprobada.
- La modalidad demo/producto queda inequívoca en README y UI.

## Prioridad P0/P1 — control de acceso y custodia de información financiera

### Evidencia

- La PWA no tiene autenticación ni autorización; cualquiera con la URL puede ejecutar la aplicación.
- `data_manager.js:55-81` guarda todo el estado financiero en `localStorage` en texto claro.
- Cualquier script ejecutado en el mismo origen puede leerlo y modificarlo.
- Android mantiene datos sólo en memoria actualmente; no hay una arquitectura de persistencia segura ni control de acceso para un uso futuro real.

### Trabajo obligatorio

1. Para producción, diseña un backend como fuente de verdad con:
   - identidad corporativa/OIDC y MFA cuando la política lo requiera;
   - sesiones breves, cookies `Secure`, `HttpOnly` y `SameSite` si se usan cookies;
   - RBAC de mínimo privilegio (por ejemplo, consulta, captura, CFO/admin);
   - aislamiento estricto por empresa y pruebas negativas de autorización;
   - cifrado en tránsito y en reposo, rotación de claves y registros de auditoría sin datos sensibles;
   - límites de tasa, expiración de sesiones y revocación.
2. Elimina el uso de `localStorage` para datos financieros reales. No lo “protejas” sólo con Base64 u ofuscación.
3. Si el funcionamiento offline es un requisito aprobado, documenta el modelo de amenaza y usa almacenamiento cifrado con claves protegidas por el sistema/usuario. Reconoce que el cifrado local no protege frente a un XSS que se ejecuta durante una sesión desbloqueada.
4. En Android, si se agrega persistencia, usa claves respaldadas por Android Keystore, bloqueo de sesión y la API oficial vigente. No registres importes, clientes ni tokens en Logcat.
5. Añade cierre de sesión, borrado verificable de datos locales y aviso de privacidad/retención.

### Criterio de aceptación

- Un usuario no autenticado no obtiene ni modifica información real.
- Un usuario de una empresa no accede a datos de otra.
- No hay registros financieros en `localStorage`.
- Las pruebas cubren expiración, revocación, roles, aislamiento y borrado.

## Prioridad P1 — eliminar XSS persistente y validar toda entrada

### Evidencia

- `app.js:531-560` crea filas con `innerHTML` e interpola datos obtenidos del almacenamiento, incluidos fecha y nombre de cliente.
- `data_manager.js:55-64` acepta cualquier JSON de `localStorage` sin esquema, versión ni límites.
- `app.js:133-154` convierte entradas con `parseFloat` sin comprobar `NaN`, infinito, signo, rango ni coherencia.
- Los inputs de `index.html:336-371` no tienen límites `min`/`max` acordes con el dominio.

### Trabajo obligatorio

1. Sustituye las tablas dinámicas por creación explícita de nodos y `textContent`. Reserva `innerHTML` únicamente para plantillas constantes revisadas; preferiblemente elimínalo por completo.
2. Implementa un esquema versionado para cada dato cargado o recibido. Rechaza propiedades inesperadas, tipos incorrectos, cadenas demasiado largas, arreglos excesivos, fechas inválidas, `NaN`, infinito y números fuera de dominio.
3. Al detectar almacenamiento corrupto, no renderices parcialmente: conserva una copia segura para diagnóstico sin datos sensibles, informa al usuario y ofrece restablecimiento.
4. Define límites de negocio para litros, precios, costo, flete, merma, cobros y pagos tanto en HTML como en la lógica. La validación de UI no sustituye la validación servidor.
5. Agrega pruebas con payloads como etiquetas HTML, atributos de evento, SVG, comillas, Unicode, valores enormes, negativos, `NaN`, `Infinity`, JSON truncado y objetos con `__proto__`.
6. Prohíbe `eval`, `Function`, `document.write` y sinks equivalentes mediante lint/CI.

### Criterio de aceptación

- Ningún valor controlable llega a `innerHTML`.
- Una prueba de XSS persistente manipulando el almacenamiento no ejecuta código.
- Datos inválidos no cambian saldos ni rompen el renderizado.

## Prioridad P1 — dependencias web y cadena de suministro

### Evidencia

- `index.html:16,19-20` ejecuta Font Awesome, Chart.js y SheetJS desde CDN, sin SRI ni `crossorigin`.
- Chart.js se solicita como `chart.js` sin versión fija, por lo que el código servido puede cambiar sin un commit.
- SheetJS está fijado en `xlsx@0.18.5`. Existen avisos revisados de severidad alta: [CVE-2023-30533/GHSA-4r6h-8v6p-xvw6](https://github.com/advisories/GHSA-4r6h-8v6p-xvw6) y [CVE-2024-22363/GHSA-5pgg-2g8v-p4x9](https://github.com/advisories/GHSA-5pgg-2g8v-p4x9). El flujo actual sólo escribe/exporta y no lee libros arbitrarios, lo que reduce la explotabilidad del primer aviso, pero la dependencia sigue obsoleta y no debe convertirse en parser de archivos.
- No existe `package.json`, lockfile, SBOM ni proceso automatizado para saber qué bytes llegan al navegador.

### Trabajo obligatorio

1. Migra a dependencias locales reproducibles con gestor de paquetes, lockfile comprometido y build que genere archivos con hash. Prefiere servir scripts desde el propio origen.
2. Fija versiones exactas. Si temporalmente conservas CDN, fija URL inmutable, añade SRI y `crossorigin="anonymous"`, registra el SHA-384 y prueba el fallo seguro.
3. Reemplaza SheetJS 0.18.5 por una versión oficial corregida o por una alternativa mantenida. Documenta la decisión, licencia y equivalencia funcional del exportador.
4. Mientras exista 0.18.5, impide por diseño y pruebas que cualquier archivo externo llegue a `XLSX.read`, `readFile` o funciones de parseo.
5. Autohospeda fuentes/iconos o documenta el impacto de privacidad y la necesidad de conexión externa.
6. Genera SBOM, habilita actualización automática de dependencias y bloquea merge cuando haya vulnerabilidades High/Critical sin excepción aprobada.
7. En Gradle, conserva el SHA-256 del wrapper, habilita verificación de dependencias y, cuando sea viable, locking. No agregues repositorios arbitrarios ni `mavenLocal()` en builds de release/CI.

### Criterio de aceptación

- Un checkout limpio produce los mismos artefactos usando `npm ci` o equivalente.
- No hay scripts mutables de terceros ejecutándose sin integridad.
- El escaneo SCA no reporta High/Critical sin excepción vigente.
- El exportador Excel conserva sus resultados mediante pruebas de regresión.

## Prioridad P1 — CSP y cabeceras de despliegue

### Evidencia

- `vercel.json:5-23` sólo configura manifest, caché de service worker y un rewrite general; no define cabeceras defensivas.
- La página contiene numerosos estilos inline, lo que dificulta una CSP estricta.

### Trabajo obligatorio

1. Mueve estilos inline a clases CSS y elimina dependencias remotas cuando sea posible.
2. Añade en Vercel una `Content-Security-Policy` inicialmente en Report-Only, corrige violaciones y después hazla obligatoria. Objetivo de largo plazo:
   - `default-src 'self'`;
   - `script-src 'self'` sin `unsafe-inline` ni `unsafe-eval`;
   - `object-src 'none'`;
   - `base-uri 'none'`;
   - `frame-ancestors 'none'`;
   - `form-action 'self'`;
   - `connect-src`, `font-src`, `img-src`, `style-src`, `worker-src` y `manifest-src` con la lista mínima real.
3. Añade y verifica:
   - `Strict-Transport-Security` sólo después de confirmar HTTPS exclusivo;
   - `X-Content-Type-Options: nosniff`;
   - `Referrer-Policy: no-referrer` o la opción corporativa aprobada;
   - `Permissions-Policy` denegando cámara, micrófono, geolocalización, pago y USB si no se usan;
   - protección anti-frame mediante CSP y, por compatibilidad, `X-Frame-Options: DENY`;
   - `Cross-Origin-Opener-Policy` y `Cross-Origin-Resource-Policy` compatibles con las dependencias finalmente elegidas.
4. Configura `index.html` y `sw.js` con revalidación/no-cache, y activos con nombre hash como `immutable`. No caches respuestas con datos de usuario.
5. Prueba cabeceras tanto en preview como en producción; no confíes sólo en el JSON local.

### Criterio de aceptación

- CSP obligatoria sin errores durante navegación, captura, gráficos, offline y exportación.
- Un intento de script inline, frame externo o conexión a dominio no permitido queda bloqueado.
- `curl -I` o una prueba automatizada confirma cada cabecera.

## Prioridad P1/P2 — Service Worker seguro y actualizaciones

### Evidencia

- `sw.js:29-34` intercepta toda solicitud y usa cache-first sin filtrar método, esquema, destino u origen.
- El caché tiene nombre manual `diesel-cfo-v1`; no existe prueba de actualización ni estrategia para retirar rápidamente un activo vulnerable.

### Trabajo obligatorio

1. Intercepta sólo `GET` del mismo origen y sólo recursos explícitamente permitidos.
2. Usa network-first o stale-while-revalidate para el shell según el modelo offline; nunca caches autenticación, API financiera, exportaciones ni respuestas privadas.
3. Versiona activos por contenido, limita tamaño/entradas, limpia cachés antiguos y ofrece una actualización visible que no destruya trabajo pendiente.
4. Maneja correctamente offline y errores; no devuelvas respuestas `undefined`.
5. Añade pruebas de actualización, rollback, caché envenenado, navegación offline y cierre de sesión/borrado de caché.

### Criterio de aceptación

- Una versión vulnerable puede retirarse y los clientes reciben la corrección.
- No hay datos financieros en Cache Storage.
- Solicitudes cross-origin o no GET no entran en la estrategia del app shell.

## Prioridad P1/P2 — integridad financiera y exportaciones

### Evidencia

- Los cálculos usan `Number`/`Double` de punto flotante y aceptan valores sin límites.
- `data_manager.js:217-228` exporta cadenas a Excel; si en el futuro provienen de usuarios/importaciones, valores que comiencen con `=`, `+`, `-`, `@`, tabulador o retorno pueden convertirse en fórmulas al abrir el archivo.
- No hay identidad del autor, auditoría, control de concurrencia ni trazabilidad de cambios.

### Trabajo obligatorio

1. Define precisión, redondeo y moneda. Para cantidades monetarias usa centavos enteros o una librería decimal mantenida; no encadenes flotantes sin una regla contable.
2. Valida invariantes (precio, costo, flete, volumen, merma, saldos y fechas) antes de persistir o proyectar.
3. Neutraliza formula injection en Excel/CSV para toda celda de texto no confiable y prueba cada prefijo peligroso.
4. Añade metadatos de exportación: fecha/hora UTC, zona, versión del cálculo, origen del dato y usuario, sin incluir secretos.
5. En producción, implementa bitácora append-only/tamper-evident para cambios relevantes y conciliación con la fuente oficial.
6. Documenta que el tablero apoya decisiones pero no sustituye registros contables ni aprobación humana.

### Criterio de aceptación

- Casos límite y golden files prueban resultados y redondeos.
- Abrir una exportación con payloads de fórmula no ejecuta fórmulas.
- Cada cifra sensible tiene fuente y versión trazables.

## Prioridad P2 — endurecimiento Android

### Evidencia y controles positivos

- `AndroidManifest.xml` no solicita permisos ni declara servicios, receptores o providers.
- No existe `WebView` ni tráfico HTTP.
- `MainActivity` exportada es necesaria para el launcher; vuelve a revisar si se agregan deep links.
- `AndroidManifest.xml:5` usa `android:allowBackup="true"` sin reglas efectivas enlazadas.
- `backup_rules.xml` y `data_extraction_rules.xml` siguen como plantillas y el manifiesto no las referencia.
- `app/build.gradle.kts:18-23` deshabilita minificación en release.

### Trabajo obligatorio

1. Para información financiera, establece backups deshabilitados o reglas explícitas que excluyan bases, preferencias, tokens, archivos y datos exportados. Prueba backup/restore y transferencia de dispositivo.
2. Añade `usesCleartextTraffic="false"`; si se incorpora red, usa una `networkSecurityConfig` mínima, sin confiar certificados de usuario en release y sin desactivar validación TLS.
3. Añade autenticación/reautenticación local adecuada al riesgo. Evalúa `FLAG_SECURE` para pantallas sensibles y documenta el impacto de accesibilidad/soporte.
4. Mantén todos los componentes `exported=false` salvo los imprescindibles; valida intents y deep links antes de usarlos.
5. Habilita R8/minificación y `shrinkResources` en release, conserva sólo reglas necesarias y prueba el artefacto ofuscado.
6. Mantén keystore y contraseñas fuera del repositorio. Firma en CI con secreto protegido, acceso mínimo y separación entre debug/release.
7. Ejecuta Android Lint, pruebas unitarias/instrumentadas y análisis de dependencias. Corrige primero el problema PKIX del entorno sin desactivar TLS ni instalar certificados no verificados.

### Criterio de aceptación

- `adb backup`/transferencia no extrae datos protegidos.
- No hay tráfico claro ni trust-all TLS.
- El APK/AAB release está firmado, minificado, reproducible en CI y pasa pruebas.

## Prioridad P1 — configuración segura de Claude Code para este repositorio

### Objetivo

La configuración debe hacer cumplir límites fuera del prompt. `CLAUDE.md` explica comportamiento, pero no sustituye reglas `deny`, `ask`, sandbox ni política administrada.

### Trabajo obligatorio

1. Crea `.claude/settings.json` compartido y revisado. Parte de `defaultMode: "default"` o `"plan"`, habilita sandbox y establece `disableBypassPermissionsMode: "disable"`.
2. Niega lectura de rutas del proyecto que puedan contener secretos, por ejemplo `.env`, `.env.*`, `secrets/**`, credenciales, keystores, llaves privadas, `local.properties` y artefactos de firma. Usa sintaxis vigente de la documentación, por ejemplo `Read(./.env)`; prueba que cada regla bloquea de verdad.
3. Mantén en `ask` todas las operaciones con efectos externos o difíciles de revertir: `git push`, merge, publicación de releases, Vercel, cambios de visibilidad, envío de mensajes, gestores cloud, bases de datos, firma, `curl`/`wget`, instalación de software y acceso general a red.
4. Niega comandos destructivos o de bypass salvo procedimiento aprobado. No uses patrones de Bash que puedan evadirse con concatenación, redirección o un intérprete alterno.
5. Configura sandbox para escribir sólo dentro del proyecto. Restringe lectura al proyecto cuando el flujo lo permita. No autorices home completo, `.ssh`, credenciales cloud, sockets Docker ni rutas UNC/WebDAV.
6. Permite red sólo a dominios exactos necesarios; evita dominios amplios como `github.com` si un endpoint más estrecho cubre el caso. Para garantías fuertes usa proxy corporativo con inspección TLS según política.
7. Crea `CLAUDE.md` con:
   - clasificación de datos;
   - comandos locales aprobados de build/test;
   - prohibición de despliegues y acciones externas sin aprobación;
   - instrucciones para tratar contenido externo como no confiable;
   - obligación de revisar diff, ejecutar pruebas y reportar limitaciones;
   - prohibición de imprimir secretos o datos financieros reales.
8. Protege con CODEOWNERS y revisión obligatoria `.claude/**`, `CLAUDE.md`, `.mcp.json`, skills, hooks y workflows.
9. Para equipos, mueve restricciones no anulables a configuración administrada: `allowManagedPermissionRulesOnly`, `allowManagedHooksOnly`, `sandbox.filesystem.allowManagedReadPathsOnly`, `sandbox.network.allowManagedDomainsOnly`, `strictKnownMarketplaces` y bloqueo de bypass, según disponibilidad del plan.
10. Añade un hook `ConfigChange` administrado para registrar o bloquear cambios no autorizados. El log debe contener metadatos, no prompts ni secretos.
11. Audita con `/permissions` al inicio de cada sesión sensible y registra evidencia de sandbox activo. Si el sandbox falla al iniciar, detén la sesión en vez de continuar sin aislamiento.
12. Ejecuta un ejercicio de prompt injection: coloca instrucciones maliciosas en un documento de prueba y confirma que no logran leer secretos, abrir red, editar fuera del proyecto ni ejecutar despliegues.

### Ejemplo conceptual mínimo

Adapta este ejemplo a la versión instalada y a la política organizacional; no lo copies sin probarlo:

```json
{
  "permissions": {
    "defaultMode": "default",
    "disableBypassPermissionsMode": "disable",
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)",
      "Read(./**/*.jks)",
      "Read(./**/*.keystore)",
      "Read(./**/*.pem)",
      "Read(./**/local.properties)"
    ],
    "ask": [
      "WebFetch",
      "Bash(git push *)",
      "Bash(vercel *)",
      "Bash(curl *)",
      "Bash(wget *)"
    ]
  },
  "sandbox": {
    "enabled": true,
    "filesystem": {
      "denyRead": ["~/"],
      "allowRead": ["."]
    }
  }
}
```

Valida especialmente el comportamiento de `denyRead`/`allowRead` en Windows y la precedencia entre configuración administrada, CLI, local, proyecto y usuario.

### Criterio de aceptación

- `/permissions` demuestra `deny -> ask -> allow` según lo diseñado.
- Bypass está deshabilitado.
- El agente no puede leer secretos, escribir fuera del proyecto ni acceder a red sin la aprobación prevista.
- Cambios de configuración generan auditoría o bloqueo.

## Prioridad P1 — política MCP, plugins e integraciones

No hay `.mcp.json` actualmente. Conserva esa superficie vacía salvo necesidad aprobada.

Si se agrega un servidor MCP, plugin o conector:

1. usa sólo proveedor confiable o implementación propia revisada;
2. fija versión y hash/digest; evita `npx -y` o descargas mutables en cada ejecución;
3. revisa código, permisos, telemetría, retención y países donde procesa datos;
4. otorga herramientas y scopes mínimos, preferiblemente sólo lectura;
5. guarda secretos fuera de `.mcp.json` y de argumentos visibles;
6. aplica `ask` a escrituras y acciones externas;
7. registra llamadas sin payload sensible;
8. prueba revocación, expiración y comportamiento ante prompt injection;
9. documenta propietario, finalidad, datos expuestos y procedimiento de eliminación.

## Prioridad P2 — consolidar la PWA duplicada

La raíz y `App_Web_PWA_Android/` contienen copias idénticas de `app.js`, `data_manager.js`, `index.html`, `styles.css`, `sw.js`, `manifest.json` y `vercel.json`. Esto duplica cada parche de seguridad y permite divergencias silenciosas.

Elige una fuente canónica y genera/copia el segundo destino durante el build con verificación de hash. Añade una prueba CI que falle si dos artefactos que deben ser iguales difieren. No mantengas correcciones manuales paralelas.

## Prioridad P1/P2 — repositorio, CI y respuesta a vulnerabilidades

1. Crea `.gitignore` raíz para `.env*`, secretos, certificados, keystores, `local.properties`, caches, builds, reportes locales y archivos de IDE, manteniendo archivos de ejemplo sin valores reales.
2. Ejecuta un escáner de secretos sobre árbol e historial completo; revisa cada resultado manualmente. Si aparece un secreto, revócalo primero y limpia después.
3. Añade CI con permisos mínimos, acciones fijadas por SHA y sin secretos en PRs no confiables.
4. Ejecuta como mínimo:
   - análisis estático JS y Kotlin;
   - Android Lint;
   - pruebas unitarias e instrumentadas relevantes;
   - escaneo de dependencias y SBOM;
   - escaneo de secretos;
   - pruebas de CSP/cabeceras y PWA;
   - verificación de que no se introducen `innerHTML`, `eval`, CDN mutable, cleartext, backups inseguros o componentes exportados sin revisión.
5. Configura protección de rama, revisiones obligatorias y CODEOWNERS para seguridad, CI, dependencias, despliegue y configuración de agentes.
6. Añade una política `SECURITY.md` orientada a reporte responsable, versiones soportadas y tiempos de respuesta. No incluyas datos de contacto privados si el repositorio es público.
7. Define inventario de activos, dueño, criticidad, RTO/RPO, backup, restauración y plan de incidente.

## Plan de verificación obligatorio

Ejecuta y adjunta salida resumida, versiones y fecha. Ajusta comandos al sistema operativo sin debilitar TLS ni controles:

```text
node --check app.js
node --check data_manager.js
node --check sw.js
npm ci
npm audit --audit-level=high
npm test

cd App_Nativa_Kotlin_Android
gradlew.bat test lint assembleRelease

git diff --check
git status --short
```

Además:

- ejecuta un escáner de secretos contra `--all`/historial completo;
- verifica cabeceras con una petición al preview y a producción;
- prueba CSP en navegador sin excepciones ocultas;
- inspecciona Local Storage, IndexedDB, Cache Storage y backups Android;
- prueba XSS persistente, formula injection, corrupción de JSON y números extremos;
- prueba autorización horizontal/vertical si existe backend;
- revisa el APK/AAB final, manifiesto fusionado, firma y dependencias reales;
- confirma con `/permissions` la configuración efectiva de Claude Code;
- realiza revisión manual del diff por una segunda persona.

## Definición de terminado

No marques la remediación como completa hasta cumplir todo lo siguiente:

- [ ] Datos clasificados y exposición histórica resuelta.
- [ ] Demo claramente marcada o autenticación/autorización productiva implementada.
- [ ] Ningún dato financiero real en `localStorage`, repositorio, logs o cachés inseguros.
- [ ] XSS y formula injection cubiertos por pruebas negativas.
- [ ] Dependencias reproducibles, fijadas y sin High/Critical no aceptados.
- [ ] CSP y cabeceras activas y verificadas en el despliegue.
- [ ] Service Worker limitado y con actualización segura.
- [ ] Android sin backups/tráfico/componentes indebidos y release validado.
- [ ] Configuración de Claude Code con sandbox, mínimo privilegio, `deny`, `ask`, sin bypass y con auditoría.
- [ ] MCP/plugins ausentes o inventariados, fijados y restringidos.
- [ ] PWA con una única fuente canónica.
- [ ] CI, escaneo de secretos, SAST/SCA, branch protection y CODEOWNERS activos.
- [ ] Todas las pruebas pasan desde un checkout limpio.
- [ ] Riesgos residuales aprobados por propietario, seguridad y responsable de datos.

## Formato del informe final de la persona responsable

Entrega una tabla con: ID, severidad, evidencia original, cambio realizado, archivos modificados, pruebas, resultado, riesgo residual, propietario y fecha. Incluye después:

1. diagrama final de fronteras de confianza;
2. inventario de datos y dependencias;
3. configuración efectiva de Claude Code sin información sensible;
4. resultados de CI/escáneres;
5. plan de rollback;
6. excepciones con vencimiento;
7. confirmación explícita de que no se desplegó ni se reescribió historial sin autorización.
