/**
 * Script de Verificación de Integridad y Paridad PWA
 * Valida que App_Web_PWA_Android/ sea una copia idéntica byte a byte de la raíz
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT_DIR = path.resolve(__dirname, '..');
const TARGET_DIR = path.resolve(ROOT_DIR, 'App_Web_PWA_Android');

const SYNCED_FILES = [
  'app.js',
  'data_manager.js',
  'index.html',
  'manifest.json',
  'styles.css',
  'sw.js',
  'vercel.json'
];

function getFileHash(filePath) {
  const fileBuffer = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(fileBuffer).digest('hex');
}

console.log('🔍 Comprobando paridad de PWA...');

let hasMismatch = false;

for (const file of SYNCED_FILES) {
  const srcPath = path.join(ROOT_DIR, file);
  const destPath = path.join(TARGET_DIR, file);

  if (!fs.existsSync(srcPath)) {
    console.error(`❌ Archivo raíz faltante: ${file}`);
    hasMismatch = true;
    continue;
  }

  if (!fs.existsSync(destPath)) {
    console.error(`❌ Archivo faltante en App_Web_PWA_Android: ${file}`);
    hasMismatch = true;
    continue;
  }

  const srcHash = getFileHash(srcPath);
  const destHash = getFileHash(destPath);

  if (srcHash !== destHash) {
    console.error(`❌ Discrepancia detectada en ${file}:`);
    console.error(`   Raíz:                ${srcHash}`);
    console.error(`   App_Web_PWA_Android: ${destHash}`);
    hasMismatch = true;
  } else {
    console.log(`✅ Coincidencia verificada: ${file}`);
  }
}

if (hasMismatch) {
  console.error('\n🚨 Error: La PWA en App_Web_PWA_Android/ no está sincronizada con la raíz.');
  console.error('👉 Ejecuta "npm run sync-pwa" para sincronizar automáticamente.\n');
  process.exit(1);
} else {
  console.log('\n✨ Integridad de PWA 100% verificada: sin discrepancias.\n');
  process.exit(0);
}
