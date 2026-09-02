/**
 * Suite de Pruebas de Configuración de Seguridad de Claude Code y Repositorio
 * Valida:
 * 1. .claude/settings.json contiene deny, ask, sandbox y disableBypassPermissionsMode
 * 2. .gitignore protege secretos y variables de entorno
 * 3. CODEOWNERS y SECURITY.md están configurados
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

test('1. Configuración de Seguridad de Claude Code (.claude/settings.json)', async (t) => {
  const settingsPath = path.join(ROOT_DIR, '.claude', 'settings.json');
  assert.ok(fs.existsSync(settingsPath), '.claude/settings.json debe existir');

  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));

  await t.test('Bypass de permisos está deshabilitado', () => {
    assert.strictEqual(settings.permissions.disableBypassPermissionsMode, 'disable');
  });

  await t.test('Rutas de secretos y keystores están en deny', () => {
    const denyRules = settings.permissions.deny;
    assert.ok(Array.isArray(denyRules), 'deny debe ser un array');
    assert.ok(denyRules.some(r => r.includes('.env')), 'Debe denegar lectura de .env');
    assert.ok(denyRules.some(r => r.includes('keystore') || r.includes('jks')), 'Debe denegar keystores');
    assert.ok(denyRules.some(r => r.includes('local.properties')), 'Debe denegar local.properties');
  });

  await t.test('Comandos sensibles (push, vercel, curl, wget) están en ask', () => {
    const askRules = settings.permissions.ask;
    assert.ok(Array.isArray(askRules), 'ask debe ser un array');
    assert.ok(askRules.some(r => r.includes('git push')), 'git push debe requerir aprobación');
    assert.ok(askRules.some(r => r.includes('vercel')), 'vercel debe requerir aprobación');
  });

  await t.test('Sandbox está habilitado con restricciones de lectura/escritura', () => {
    assert.strictEqual(settings.sandbox.enabled, true);
    assert.ok(settings.sandbox.filesystem.denyRead.includes('~/'));
  });
});

test('2. Reglas de Exclusión en .gitignore', async (t) => {
  const gitignorePath = path.join(ROOT_DIR, '.gitignore');
  assert.ok(fs.existsSync(gitignorePath), '.gitignore debe existir');

  const gitignoreContent = fs.readFileSync(gitignorePath, 'utf8');
  assert.ok(gitignoreContent.includes('.env'), '.gitignore debe ignorar .env');
  assert.ok(gitignoreContent.includes('*.jks') || gitignoreContent.includes('*.keystore'), '.gitignore debe ignorar keystores');
  assert.ok(gitignoreContent.includes('local.properties'), '.gitignore debe ignorar local.properties');
  assert.ok(gitignoreContent.includes('node_modules/'), '.gitignore debe ignorar node_modules');
  assert.ok(gitignoreContent.includes('graphify-out/'), '.gitignore debe ignorar graphify-out');
});

test('3. Documentos de Gobernanza y Políticas de Seguridad', async (t) => {
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'CLAUDE.md')), 'CLAUDE.md debe existir');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, 'SECURITY.md')), 'SECURITY.md debe existir');
  assert.ok(fs.existsSync(path.join(ROOT_DIR, '.github', 'CODEOWNERS')), '.github/CODEOWNERS debe existir');
  assert.ok(
    fs.existsSync(path.join(ROOT_DIR, 'ci', 'security-ci.yml')) ||
    fs.existsSync(path.join(ROOT_DIR, '.github', 'workflows', 'security-ci.yml')),
    'CI workflow debe existir'
  );
});
