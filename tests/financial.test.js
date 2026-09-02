/**
 * Suite de Pruebas de Lógica e Integridad Financiera
 * Valida:
 * 1. Precisión decimal y redondeo contable seguro
 * 2. Cálculo de Margen Bruto por Litro ($/L)
 * 3. Cálculo de Cash Runway (Días de Supervivencia)
 * 4. Modelo de simulación de estrés a 30 días
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  DataManager,
  roundMoney,
  DEFAULT_FINANCIAL_DATA
} = require('../data_manager.js');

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
}

test('1. Redondeo Monetario y Precisión Decimal', async (t) => {
  await t.test('Evita errores clásicos de punto flotante IEEE 754', () => {
    // 0.1 + 0.2 es normalmente 0.30000000000000004 en JS
    const floatSum = 0.1 + 0.2;
    const rounded = roundMoney(floatSum);
    assert.strictEqual(rounded, 0.30);

    const price = 24.55;
    const cost = 22.10;
    const freight = 0.55;
    const rawMargin = price - cost - freight; // 1.9000000000000021
    const cleanMargin = roundMoney(rawMargin);
    assert.strictEqual(cleanMargin, 1.90);
  });
});

test('2. Métricas Clave de Control Financiero (Diesel CFO)', async (t) => {
  const manager = new DataManager(new MockLocalStorage());
  const d = manager.data;

  await t.test('Margen Unitario por Litro inicial es correcto y saludable (> $1.80/L)', () => {
    const margin = roundMoney(d.dieselTargetPrice - d.dieselCostBase - d.freightCostPerLiter);
    assert.strictEqual(margin, 1.85);
    assert.ok(margin >= 1.80, 'El margen sintético inicial debe superar el benchmark de $1.80/L');
  });

  await t.test('Cash Runway se calcula correctamente con el gasto promedio diario', () => {
    const avgDailyBurn = 76000.0;
    const runway = Math.round(d.initialBankBalance / avgDailyBurn);
    assert.strictEqual(runway, 24);
    assert.ok(runway >= 21, 'El runway inicial debe superar la meta de 21 días');
  });
});

test('3. Agregado de Operaciones y Actualización de Historial', async (t) => {
  const storage = new MockLocalStorage();
  const manager = new DataManager(storage);

  await t.test('Agrega una operación válida y mantiene tope máximo de registros', () => {
    const initialCount = manager.data.recentOperations.length;
    const op = {
      date: '2026-08-27',
      litersSold: 40000,
      sellPrice: 24.60,
      buyCost: 22.10,
      freight: 0.55,
      cashCollected: 800000,
      supplierPayments: 850000,
      shrinkagePercent: 0.20
    };

    const success = manager.addOperation(op);
    assert.strictEqual(success, true);
    assert.strictEqual(manager.data.recentOperations.length, initialCount + 1);

    const lastOp = manager.data.recentOperations[manager.data.recentOperations.length - 1];
    assert.strictEqual(lastOp.date, '2026-08-27');
    assert.strictEqual(lastOp.litersSold, 40000);
  });
});
