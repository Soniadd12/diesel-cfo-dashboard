/**
 * Suite de Pruebas de Integridad PWA, CSP y Despliegue
 * Valida:
 * 1. Paridad 100% idéntica entre la raíz y App_Web_PWA_Android/
 * 2. Existencia y completitud de cabeceras de seguridad en vercel.json
 * 3. Restricciones de seguridad en sw.js
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const PWA_DIR = path.resolve(ROOT_DIR, 'App_Web_PWA_Android');

function getHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

test('1. Paridad e Integridad de la PWA Canónica', async (t) => {
  const syncedFiles = [
    'app.js',
    'data_manager.js',
    'index.html',
    'manifest.json',
    'styles.css',
    'sw.js',
    'vercel.json'
  ];

  for (const file of syncedFiles) {
    await t.test(`Archivo ${file} es idéntico entre raíz y App_Web_PWA_Android/`, () => {
      const rootPath = path.join(ROOT_DIR, file);
      const pwaPath = path.join(PWA_DIR, file);

      assert.ok(fs.existsSync(rootPath), `Falta en raíz: ${file}`);
      assert.ok(fs.existsSync(pwaPath), `Falta en App_Web_PWA_Android: ${file}`);

      const rootHash = getHash(rootPath);
      const pwaHash = getHash(pwaPath);
      assert.strictEqual(rootHash, pwaHash, `Discrepancia en el hash SHA-256 para ${file}`);
    });
  }
});

test('2. Cabeceras de Seguridad y Content-Security-Policy en vercel.json', async (t) => {
  const vercelPath = path.join(ROOT_DIR, 'vercel.json');
  assert.ok(fs.existsSync(vercelPath), 'vercel.json debe existir');

  const config = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  assert.ok(Array.isArray(config.headers), 'vercel.json debe contener array de cabeceras');

  const rootHeaderRule = config.headers.find(h => h.source === '/(.*)');
  assert.ok(rootHeaderRule, 'Debe existir una regla de cabeceras para todas las rutas');

  const headerKeys = rootHeaderRule.headers.map(h => h.key);
  const requiredHeaders = [
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'X-Frame-Options',
    'Referrer-Policy',
    'Permissions-Policy',
    'Strict-Transport-Security',
    'Cross-Origin-Opener-Policy',
    'Cross-Origin-Resource-Policy'
  ];

  requiredHeaders.forEach(req => {
    assert.ok(headerKeys.includes(req), `Falta cabecera obligatoria: ${req}`);
  });

  const cspHeader = rootHeaderRule.headers.find(h => h.key === 'Content-Security-Policy');
  assert.ok(cspHeader.value.includes("default-src 'self'"), 'CSP debe contener default-src self');
  assert.ok(cspHeader.value.includes("object-src 'none'"), 'CSP debe bloquear plugins object-src none');
  assert.ok(cspHeader.value.includes("frame-ancestors 'none'"), 'CSP debe bloquear encuadre frame-ancestors none');
});

test('3. Service Worker Seguro (sw.js)', async (t) => {
  const swPath = path.join(ROOT_DIR, 'sw.js');
  const swContent = fs.readFileSync(swPath, 'utf8');

  await t.test('sw.js filtra solo peticiones GET', () => {
    assert.ok(swContent.includes("request.method !== 'GET'"), 'sw.js debe rechazar métodos no-GET');
  });

  await t.test('sw.js valida el mismo origen', () => {
    assert.ok(swContent.includes("url.origin !== self.location.origin"), 'sw.js debe validar same-origin');
  });
});
