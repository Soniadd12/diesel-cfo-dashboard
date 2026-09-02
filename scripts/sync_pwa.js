/**
 * Script de Sincronización Automática de PWA
 * Copia los artefactos canónicos de la raíz a App_Web_PWA_Android/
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

console.log('🔄 Iniciando sincronización de PWA...');

if (!fs.existsSync(TARGET_DIR)) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
}

let syncCount = 0;

for (const file of SYNCED_FILES) {
  const srcPath = path.join(ROOT_DIR, file);
  const destPath = path.join(TARGET_DIR, file);

  if (!fs.existsSync(srcPath)) {
    console.error(`❌ Archivo origen no encontrado: ${srcPath}`);
    process.exit(1);
  }

  fs.copyFileSync(srcPath, destPath);
  const srcHash = getFileHash(srcPath);
  const destHash = getFileHash(destPath);

  if (srcHash !== destHash) {
    console.error(`❌ Error de verificación de hash para: ${file}`);
    process.exit(1);
  }

  console.log(`✅ Sincronizado: ${file} (SHA256: ${srcHash.slice(0, 12)}...)`);
  syncCount++;
}

console.log(`✨ Sincronización completada exitosamente (${syncCount} archivos).`);
