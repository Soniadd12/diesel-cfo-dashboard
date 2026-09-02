/**
 * Suite de Pruebas Automatizadas de Seguridad
 * Valida:
 * 1. Neutralización de Formula Injection (CSV/Excel)
 * 2. Validación de Esquema & Resistencia a Prototype Pollution
 * 3. Ausencia de Sinks Peligrosos (eval, Function, document.write, innerHTML dinámico)
 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const {
  DataManager,
  validateSchema,
  sanitizeFormulaInjection,
  roundMoney,
  DEFAULT_FINANCIAL_DATA
} = require('../data_manager.js');

// Mock localStorage para pruebas unitarias
class MockLocalStorage {
  constructor() {
    this.store = {};
  }
  getItem(key) {
    return Object.prototype.hasOwnProperty.call(this.store, key) ? this.store[key] : null;
  }
  setItem(key, value) {
    this.store[key] = String(value);
  }
  removeItem(key) {
    delete this.store[key];
  }
  clear() {
    this.store = {};
  }
}

test('1. Neutralización de Formula Injection en cadenas de texto', async (t) => {
  await t.test('Prefijos peligrosos de fórmula (=, +, -, @, \\t, \\r) son neutralizados con comilla simple', () => {
    const maliciousPayloads = [
      '=SUM(A1:A10)',
      '=cmd|\'/C calc\'!\'A1\'',
      '+1234567890',
      '-2+3+cmd|',
      '@SUM(1+1)',
      '\t=HYPERLINK("http://attacker.com")',
      '\r=1+1',
      '\n=EXEC("cmd.exe")'
    ];

    maliciousPayloads.forEach(payload => {
      const sanitized = sanitizeFormulaInjection(payload);
      assert.ok(sanitized.startsWith("'"), `El payload "${payload}" no fue neutralizado. Resultado: "${sanitized}"`);
    });
  });

  await t.test('Cadenas seguras no son alteradas indebidamente', () => {
    const safeStrings = [
      'Transportes del Norte S.A.',
      'Constructora y Pavimentos MX',
      '2026-08-26',
      'Día 14',
      'Bajo'
    ];

    safeStrings.forEach(str => {
      const sanitized = sanitizeFormulaInjection(str);
      assert.strictEqual(sanitized, str);
    });
  });
});

test('2. Validación de Esquemas y Resistencia a Datos Corruptos', async (t) => {
  await t.test('Rechaza objetos con NaN o Infinity en saldos o costos', () => {
    const corruptedData1 = {
      ...DEFAULT_FINANCIAL_DATA,
      initialBankBalance: NaN
    };
    assert.strictEqual(validateSchema(corruptedData1), null);

    const corruptedData2 = {
      ...DEFAULT_FINANCIAL_DATA,
      dieselCostBase: Infinity
    };
    assert.strictEqual(validateSchema(corruptedData2), null);
  });

  await t.test('Rechaza valores negativos en campos estrictamente positivos', () => {
    const negativeData = {
      ...DEFAULT_FINANCIAL_DATA,
      initialBankBalance: -50000
    };
    assert.strictEqual(validateSchema(negativeData), null);
  });

  await t.test('Rechaza intentos de Prototype Pollution (__proto__, constructor, prototype)', () => {
    const pollutedPayload1 = JSON.parse('{"__proto__": {"admin": true}, "initialBankBalance": 1000}');
    assert.strictEqual(validateSchema(pollutedPayload1), null);

    const pollutedPayload2 = JSON.parse('{"constructor": {"prototype": {"isAdmin": true}}, "initialBankBalance": 1000}');
    assert.strictEqual(validateSchema(pollutedPayload2), null);
  });

  await t.test('DataManager carga fallback seguro si localStorage contiene JSON corrupto', () => {
    const storage = new MockLocalStorage();
    storage.setItem('DIESEL_CFO_DATA_V2', '{ malformed json :: [');
    
    const manager = new DataManager(storage);
    assert.strictEqual(manager.data.isSyntheticDemo, true);
    assert.strictEqual(manager.data.initialBankBalance, 1850000.0);
  });

  await t.test('DataManager carga fallback seguro si localStorage contiene datos fuera de esquema', () => {
    const storage = new MockLocalStorage();
    storage.setItem('DIESEL_CFO_DATA_V2', JSON.stringify({ initialBankBalance: "UNAUTHORIZED_STRING" }));
    
    const manager = new DataManager(storage);
    assert.strictEqual(manager.data.isSyntheticDemo, true);
    assert.strictEqual(manager.data.initialBankBalance, 1850000.0);
  });
});

test('3. Verificación Estática contra Sinks Peligrosos en Código Fuente', async (t) => {
  const rootDir = path.resolve(__dirname, '..');
  const sourceFiles = ['app.js', 'data_manager.js', 'sw.js'];

  for (const file of sourceFiles) {
    await t.test(`Verificación estática de seguridad en ${file}`, () => {
      const content = fs.readFileSync(path.join(rootDir, file), 'utf8');

      // Prohibir eval()
      assert.ok(!/\beval\s*\(/.test(content), `Uso prohibido de eval() encontrado en ${file}`);

      // Prohibir new Function()
      assert.ok(!/\bnew\s+Function\s*\(/.test(content), `Uso prohibido de new Function() encontrado en ${file}`);

      // Prohibir document.write()
      assert.ok(!/document\.write\s*\(/.test(content), `Uso prohibido de document.write() encontrado en ${file}`);

      // Prohibir innerHTML en app.js
      if (file === 'app.js') {
        assert.ok(!/\.innerHTML\s*=/.test(content), `Uso de innerHTML encontrado en ${file}. Debe usarse textContent o createElement.`);
      }
    });
  }
});
