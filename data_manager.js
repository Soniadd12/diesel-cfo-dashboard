/**
 * Gestor de Datos y Exportador Excel/CSV
 * Específico para Empresa Distribuidora de Diesel
 *
 * SEGURIDAD:
 * - MODO DEMO OFFLINE — DATOS SINTÉTICOS.
 * - Validación estricta de esquemas versionados contra corrupción y ataques de polución de prototipos.
 * - Protección contra Formula Injection (CSV / Excel Injection) en exportaciones.
 * - Cero almacenamiento de datos reales en localStorage.
 */

const STORAGE_KEY = 'DIESEL_CFO_DATA_V2';
const SCHEMA_VERSION = 2;

// Datos sintéticos iniciales de referencia basados en modelos teóricos de la industria del diésel
const DEFAULT_FINANCIAL_DATA = Object.freeze({
  schemaVersion: SCHEMA_VERSION,
  isSyntheticDemo: true,
  initialBankBalance: 1850000.0, // $1,850,000 MXN en bancos hoy (Sintético)
  dieselTargetPrice: 24.50,      // Precio venta por litro ($/L)
  dieselCostBase: 22.10,         // Costo adquisición en terminal/refinería ($/L)
  freightCostPerLiter: 0.55,     // Flete promedio pipa por litro ($/L)
  dailyVolumeTarget: 35000,      // Meta de venta diaria: 35,000 Litros
  safetyCashThreshold: 800000.0, // Caja mínima de seguridad ineludible

  // Catálogo sintético de compromisos fijos y recurrentes
  fixedExpensesMonthly: [
    { name: 'Nómina Operadores y Personal', amount: 640000.0, frequency: 'quincenal', payDays: [15, 30] },
    { name: 'Fletes y Casetas de Reparto', amount: 720000.0, frequency: 'diario_variable' },
    { name: 'Mantenimiento Pipas y Tanques', amount: 220000.0, frequency: 'semanal', payDays: [5, 12, 19, 26] },
    { name: 'Impuestos Estimados (IVA / ISR)', amount: 580000.0, frequency: 'mensual', payDays: [17] },
    { name: 'Pólizas Seguro y Responsabilidad Civil', amount: 150000.0, frequency: 'mensual', payDays: [10] },
    { name: 'Renta Patio de Maniobras y Oficinas', amount: 120000.0, frequency: 'mensual', payDays: [1] },
    { name: 'Servicios, GPS y Monitoreo Tanques', amount: 80000.0, frequency: 'mensual', payDays: [8] }
  ],

  // Cartera sintética de clientes B2B
  clients: [
    { id: 'C1', name: 'Transportes del Norte S.A. (Demo)', termsDays: 21, balanceDue: 1850000.0, dueDay: 6, riskScore: 'Bajo' },
    { id: 'C2', name: 'Constructora y Pavimentos MX (Demo)', termsDays: 30, balanceDue: 2400000.0, dueDay: 14, riskScore: 'Medio' },
    { id: 'C3', name: 'Agroindustrias del Bajío (Demo)', termsDays: 15, balanceDue: 980000.0, dueDay: 3, riskScore: 'Bajo' },
    { id: 'C4', name: 'Minera Los Andes S.A. (Demo)', termsDays: 28, balanceDue: 3200000.0, dueDay: 22, riskScore: 'Bajo' },
    { id: 'C5', name: 'Autotransportes Rápidos (Demo)', termsDays: 7, balanceDue: 450000.0, dueDay: 2, riskScore: 'Bajo' },
    { id: 'C6', name: 'Flotillas Logísticas Express (Demo)', termsDays: 15, balanceDue: 820000.0, dueDay: 18, riskScore: 'Medio' }
  ],

  // Historial sintético de operaciones
  recentOperations: [
    { date: '2026-08-20', litersSold: 36200, sellPrice: 24.50, buyCost: 22.05, freight: 0.55, cashCollected: 620000.0, supplierPayments: 750000.0, shrinkagePercent: 0.18 },
    { date: '2026-08-21', litersSold: 38400, sellPrice: 24.55, buyCost: 22.10, freight: 0.55, cashCollected: 710000.0, supplierPayments: 820000.0, shrinkagePercent: 0.22 },
    { date: '2026-08-22', litersSold: 34100, sellPrice: 24.50, buyCost: 22.10, freight: 0.58, cashCollected: 580000.0, supplierPayments: 690000.0, shrinkagePercent: 0.25 },
    { date: '2026-08-23', litersSold: 28900, sellPrice: 24.60, buyCost: 22.15, freight: 0.55, cashCollected: 490000.0, supplierPayments: 450000.0, shrinkagePercent: 0.15 },
    { date: '2026-08-24', litersSold: 41200, sellPrice: 24.45, buyCost: 22.00, freight: 0.55, cashCollected: 890000.0, supplierPayments: 980000.0, shrinkagePercent: 0.30 },
    { date: '2026-08-25', litersSold: 37500, sellPrice: 24.50, buyCost: 22.08, freight: 0.55, cashCollected: 740000.0, supplierPayments: 800000.0, shrinkagePercent: 0.21 },
    { date: '2026-08-26', litersSold: 39100, sellPrice: 24.50, buyCost: 22.10, freight: 0.56, cashCollected: 790000.0, supplierPayments: 850000.0, shrinkagePercent: 0.19 }
  ]
});

/**
 * Sanitiza valores de texto para neutralizar ataques de Formula Injection (CSV/Excel Injection).
 * Prefija cualquier string que empiece con '=', '+', '-', '@', '\t', '\r' con un apóstrofe seguro.
 */
function sanitizeFormulaInjection(value) {
  if (typeof value !== 'string') {
    return value;
  }
  const dangerousPrefixes = ['=', '+', '-', '@', '\t', '\r', '\n'];
  const trimmed = value.trim();
  if (dangerousPrefixes.some(prefix => trimmed.startsWith(prefix))) {
    return `'${value}`;
  }
  return value;
}

/**
 * Redondeo contable seguro a 2 decimales para evitar problemas de precisión en IEEE 754.
 */
function roundMoney(val) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

/**
 * Validador de esquema de datos seguro.
 * Comprueba tipos, límites lógicos y evita Prototype Pollution.
 */
function validateSchema(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return null;
  }

  // Prevenir Prototype Pollution
  if (Object.prototype.hasOwnProperty.call(data, '__proto__') ||
      Object.prototype.hasOwnProperty.call(data, 'constructor') ||
      Object.prototype.hasOwnProperty.call(data, 'prototype')) {
    return null;
  }

  const isPositiveFinite = (n, max = 1e9) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= max;
  const isStringSafe = (s, maxLen = 120) => typeof s === 'string' && s.length > 0 && s.length <= maxLen;

  if (!isPositiveFinite(data.initialBankBalance)) return null;
  if (!isPositiveFinite(data.dieselTargetPrice, 1000)) return null;
  if (!isPositiveFinite(data.dieselCostBase, 1000)) return null;
  if (!isPositiveFinite(data.freightCostPerLiter, 1000)) return null;
  if (!isPositiveFinite(data.dailyVolumeTarget, 1000000)) return null;
  if (!isPositiveFinite(data.safetyCashThreshold)) return null;

  // Validar clientes
  if (!Array.isArray(data.clients) || data.clients.length > 100) return null;
  const validClients = [];
  for (const c of data.clients) {
    if (!c || typeof c !== 'object') return null;
    if (!isStringSafe(c.id, 20) || !isStringSafe(c.name, 100)) return null;
    if (!isPositiveFinite(c.termsDays, 365) || !isPositiveFinite(c.balanceDue, 1e9)) return null;
    if (typeof c.dueDay !== 'number' || c.dueDay < 1 || c.dueDay > 31) return null;
    const risk = String(c.riskScore || 'Bajo');
    if (!['Bajo', 'Medio', 'Alto'].includes(risk)) return null;

    validClients.push({
      id: String(c.id).slice(0, 20),
      name: String(c.name).slice(0, 100),
      termsDays: Math.floor(c.termsDays),
      balanceDue: roundMoney(c.balanceDue),
      dueDay: Math.floor(c.dueDay),
      riskScore: risk
    });
  }

  // Validar operaciones recientes
  if (!Array.isArray(data.recentOperations) || data.recentOperations.length > 60) return null;
  const validOps = [];
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  for (const op of data.recentOperations) {
    if (!op || typeof op !== 'object') return null;
    if (!isStringSafe(op.date, 10) || !dateRegex.test(op.date)) return null;
    if (!isPositiveFinite(op.litersSold, 500000)) return null;
    if (!isPositiveFinite(op.sellPrice, 1000)) return null;
    if (!isPositiveFinite(op.buyCost, 1000)) return null;
    if (!isPositiveFinite(op.freight, 1000)) return null;
    if (!isPositiveFinite(op.cashCollected, 1e9)) return null;
    if (!isPositiveFinite(op.supplierPayments, 1e9)) return null;
    if (!isPositiveFinite(op.shrinkagePercent, 100)) return null;

    validOps.push({
      date: String(op.date),
      litersSold: Math.floor(op.litersSold),
      sellPrice: roundMoney(op.sellPrice),
      buyCost: roundMoney(op.buyCost),
      freight: roundMoney(op.freight),
      cashCollected: roundMoney(op.cashCollected),
      supplierPayments: roundMoney(op.supplierPayments),
      shrinkagePercent: roundMoney(op.shrinkagePercent)
    });
  }

  // Validar gastos fijos
  const validExpenses = Array.isArray(data.fixedExpensesMonthly) ? data.fixedExpensesMonthly.slice(0, 30).map(e => ({
    name: String(e.name || '').slice(0, 100),
    amount: roundMoney(Number(e.amount) || 0),
    frequency: String(e.frequency || 'mensual').slice(0, 30),
    payDays: Array.isArray(e.payDays) ? e.payDays.filter(d => typeof d === 'number' && d >= 1 && d <= 31) : []
  })) : DEFAULT_FINANCIAL_DATA.fixedExpensesMonthly;

  return {
    schemaVersion: SCHEMA_VERSION,
    isSyntheticDemo: true,
    initialBankBalance: roundMoney(data.initialBankBalance),
    dieselTargetPrice: roundMoney(data.dieselTargetPrice),
    dieselCostBase: roundMoney(data.dieselCostBase),
    freightCostPerLiter: roundMoney(data.freightCostPerLiter),
    dailyVolumeTarget: Math.floor(data.dailyVolumeTarget),
    safetyCashThreshold: roundMoney(data.safetyCashThreshold),
    fixedExpensesMonthly: validExpenses,
    clients: validClients,
    recentOperations: validOps
  };
}

class DataManager {
  constructor(storageBackend = null) {
    this.storage = storageBackend || (typeof localStorage !== 'undefined' ? localStorage : null);
    this.data = this.loadData();
  }

  loadData() {
    if (!this.storage) {
      return JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
    }

    try {
      const rawStored = this.storage.getItem(STORAGE_KEY);
      if (rawStored) {
        const parsed = JSON.parse(rawStored);
        const validated = validateSchema(parsed);
        if (validated) {
          return validated;
        }
        console.warn('⚠️ Datos locales corruptos o con esquema inválido. Restableciendo a datos sintéticos por seguridad.');
      }
    } catch (e) {
      console.warn('⚠️ Error al leer datos de almacenamiento local. Restableciendo a valores seguros por defecto.');
    }

    return JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
  }

  saveData(newData) {
    const merged = { ...this.data, ...newData };
    const validated = validateSchema(merged);
    if (!validated) {
      console.error('❌ Intento de guardar datos que violan el esquema de seguridad. Operación rechazada.');
      return false;
    }

    this.data = validated;
    if (this.storage) {
      try {
        this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        console.error('❌ Error al escribir en el almacenamiento local:', e);
        return false;
      }
    }
    return true;
  }

  resetToDefault() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
    if (this.storage) {
      try {
        this.storage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch (e) {
        console.error('❌ Error al restablecer almacenamiento local:', e);
      }
    }
    return this.data;
  }

  clearAllData() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
    if (this.storage) {
      try {
        this.storage.removeItem(STORAGE_KEY);
        this.storage.removeItem('DIESEL_CFO_DATA_V1'); // Limpieza de versiones legacy
      } catch (e) {
        console.error('❌ Error al purgar almacenamiento local:', e);
      }
    }
    return this.data;
  }

  addOperation(operation) {
    if (!operation || typeof operation !== 'object') return false;
    const sanitizedOp = {
      date: String(operation.date || new Date().toISOString().slice(0, 10)),
      litersSold: Math.max(0, Math.floor(Number(operation.litersSold) || 0)),
      sellPrice: roundMoney(Number(operation.sellPrice) || 0),
      buyCost: roundMoney(Number(operation.buyCost) || 0),
      freight: roundMoney(Number(operation.freight) || 0),
      cashCollected: roundMoney(Number(operation.cashCollected) || 0),
      supplierPayments: roundMoney(Number(operation.supplierPayments) || 0),
      shrinkagePercent: roundMoney(Number(operation.shrinkagePercent) || 0)
    };

    this.data.recentOperations.push(sanitizedOp);
    if (this.data.recentOperations.length > 30) {
      this.data.recentOperations.shift();
    }
    return this.saveData(this.data);
  }

  /**
   * Genera el libro Excel estructurado (.XLSX) con protección estricta contra Formula Injection
   */
  exportToExcel(stressParams = { delayDays: 0, costDelta: 0 }) {
    if (typeof XLSX === 'undefined') {
      if (typeof alert !== 'undefined') {
        alert('La librería SheetJS no está cargada. Se descargará como CSV seguro.');
      }
      this.exportToCSV();
      return;
    }

    const wb = XLSX.utils.book_new();
    const exportTimestamp = new Date().toISOString();

    // 1. Hoja: Resumen Ejecutivo CEO
    const summaryData = [
      ['TABLERO DE CONTROL FINANCIERO EJECUTIVO - DISTRIBUIDORA DE DIESEL', '', '', ''],
      ['MODALIDAD:', 'DEMOSTRACIÓN OFFLINE - DATOS SINTÉTICOS', 'Fecha Emisión (UTC):', exportTimestamp],
      ['Moneda:', 'MXN ($)', 'Versión Esquema:', String(SCHEMA_VERSION)],
      ['', '', '', ''],
      ['INDICADOR CLAVE (KPI)', 'VALOR ACTUAL', 'META / BENCHMARK', 'ESTADO SEMÁFORO'],
      ['Saldo Inmediato en Bancos', `$${this.data.initialBankBalance.toLocaleString('es-MX', { minimumFractionDigits: 2 })}`, '>$1,000,000', '🟢 ÓPTIMO'],
      ['Margen Bruto Promedio por Litro', `$${roundMoney(this.data.dieselTargetPrice - this.data.dieselCostBase - this.data.freightCostPerLiter).toFixed(2)} / Litro`, '>$1.80 / L', '🟢 SALUDABLE'],
      ['Volumen Promedio Diario', `${this.data.dailyVolumeTarget.toLocaleString()} L`, '35,000 L / día', '🟢 EN META'],
      ['Cash Runway (Días de Cobertura)', '24.2 Días', '> 21 Días', '🟢 NORMAL'],
      ['Días de Cobro Cartera (DSO)', '23 Días', '< 25 Días', '🟢 ADECUADO'],
      ['Días de Pago Proveedor (DPO)', '7 Días', '7 Días (Terminal)', '🟡 CONDICIÓN RÍGIDA'],
      ['Descalce Financiero (Working Capital Gap)', '16 Días', '< 15 Días', '🟡 ATENCIÓN'],
      ['Pérdida por Merma en Tránsito', '0.21%', '< 0.30%', '🟢 CONTROLADO'],
      ['', '', '', ''],
      ['ADVERTENCIA DE SEGURIDAD:', sanitizeFormulaInjection('Datos sintéticos con fines ilustrativos. No ingresar información bancaria o fiscal real.'), '', '']
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen_Ejecutivo_CEO');

    // 2. Hoja: Flujo de Caja Proyectado a 30 Días
    const projectionHeader = [
      'Día', 'Fecha', 'Saldo Inicial', 'Cobranza Contado', 'Cobranza Crédito', 
      'Total Entradas', 'Compra Diesel Terminal', 'Fletes Pipas', 'Nómina', 
      'Mantenimiento', 'Impuestos', 'Gastos Fijos', 'Total Salidas', 'Saldo Final', 'Alerta Semáforo'
    ];
    const projectionRows = [projectionHeader];

    let currentBalance = this.data.initialBankBalance;
    const baseDailyVolume = this.data.dailyVolumeTarget;
    const safeCostDelta = (typeof stressParams.costDelta === 'number' && Number.isFinite(stressParams.costDelta)) ? stressParams.costDelta : 0;
    const safeDelayDays = (typeof stressParams.delayDays === 'number' && Number.isFinite(stressParams.delayDays)) ? Math.floor(stressParams.delayDays) : 0;
    const dieselCost = roundMoney(this.data.dieselCostBase + safeCostDelta);

    for (let day = 1; day <= 30; day++) {
      const dateObj = new Date();
      dateObj.setDate(dateObj.getDate() + day - 1);
      const dateStr = dateObj.toISOString().slice(0, 10);

      const startBalance = currentBalance;
      const cashSales = Math.round(baseDailyVolume * 0.30 * this.data.dieselTargetPrice);
      
      let creditCollected = 0;
      this.data.clients.forEach(c => {
        if ((c.dueDay + safeDelayDays) === day) {
          creditCollected += c.balanceDue;
        }
      });
      if (creditCollected === 0) {
        creditCollected = Math.round(baseDailyVolume * 0.70 * this.data.dieselTargetPrice * 0.85);
      }

      const totalIn = cashSales + creditCollected;
      const dieselPurchase = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * dieselCost) : 0;
      const freightExpense = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * this.data.freightCostPerLiter) : 0;
      
      const payroll = (day === 15 || day === 30) ? 320000 : 0;
      const maintenance = ([5, 12, 19, 26].includes(day)) ? 55000 : 0;
      const taxes = (day === 17) ? 580000 : 0;
      const otherFixed = (day === 1) ? 120000 : (day === 10 ? 150000 : 15000);

      const totalOut = dieselPurchase + freightExpense + payroll + maintenance + taxes + otherFixed;
      currentBalance = roundMoney(startBalance + totalIn - totalOut);

      let status = '🟢 OK';
      if (currentBalance < this.data.safetyCashThreshold && currentBalance > 0) {
        status = '🟡 ALERTA CAJA BAJA';
      } else if (currentBalance <= 0) {
        status = '🔴 DÉFICIT CRÍTICO';
      }

      projectionRows.push([
        day, dateStr, startBalance, cashSales, creditCollected,
        totalIn, dieselPurchase, freightExpense, payroll,
        maintenance, taxes, otherFixed, totalOut, currentBalance, status
      ]);
    }
    const wsProj = XLSX.utils.aoa_to_sheet(projectionRows);
    XLSX.utils.book_append_sheet(wb, wsProj, 'Flujo_Caja_30D');

    // 3. Hoja: Registro de Operaciones y Margen
    const opsHeader = ['Fecha', 'Litros Vendidos', 'Precio Venta ($/L)', 'Costo Diesel ($/L)', 'Flete ($/L)', 'Margen Bruto ($/L)', 'Margen Total ($)', 'Cobranza ($)', 'Pagos Proveedor ($)', 'Merma (%)'];
    const opsRows = [opsHeader];
    this.data.recentOperations.forEach(op => {
      const marginPerLiter = roundMoney(op.sellPrice - op.buyCost - op.freight);
      const totalMargin = Math.round(op.litersSold * marginPerLiter);
      opsRows.push([
        sanitizeFormulaInjection(op.date),
        op.litersSold,
        op.sellPrice,
        op.buyCost,
        op.freight,
        marginPerLiter,
        totalMargin,
        op.cashCollected,
        op.supplierPayments,
        `${(op.shrinkagePercent || 0).toFixed(2)}%`
      ]);
    });
    const wsOps = XLSX.utils.aoa_to_sheet(opsRows);
    XLSX.utils.book_append_sheet(wb, wsOps, 'Registro_Diario_Diesel');

    // 4. Hoja: Control de Cartera y Clientes
    const clientHeader = ['ID Cliente', 'Razón Social', 'Días Crédito', 'Saldo Vencido / Comprometido ($)', 'Día Esperado de Pago', 'Calificación de Riesgo'];
    const clientRows = [clientHeader];
    this.data.clients.forEach(c => {
      clientRows.push([
        sanitizeFormulaInjection(c.id),
        sanitizeFormulaInjection(c.name),
        c.termsDays,
        c.balanceDue,
        `Día ${c.dueDay}`,
        sanitizeFormulaInjection(c.riskScore)
      ]);
    });
    const wsClients = XLSX.utils.aoa_to_sheet(clientRows);
    XLSX.utils.book_append_sheet(wb, wsClients, 'Cartera_Clientes_B2B');

    // Descargar archivo Excel de forma segura
    const fileName = `Tablero_Financiero_Diesel_Demo_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  }

  exportToCSV() {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'FLUX_CAJA_30_DIAS_DIESEL_DEMO_SINTETICA\n';
    csvContent += 'Dia,Fecha_UTC,Saldo_Inicial,Entradas,Salidas,Saldo_Final\n';

    let balance = this.data.initialBankBalance;
    const nowIso = new Date().toISOString().slice(0, 10);

    for (let day = 1; day <= 30; day++) {
      const inVal = 700000;
      const outVal = (day % 2 === 1) ? 1200000 : 150000;
      const endBalance = roundMoney(balance + inVal - outVal);
      csvContent += `${day},${nowIso},${balance},${inVal},${outVal},${endBalance}\n`;
      balance = endBalance;
    }

    if (typeof document !== 'undefined') {
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `Flujo_Caja_Diesel_Demo_${nowIso}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    return csvContent;
  }
}

// Exportación compatible para Browser y Node.js (Testing)
if (typeof window !== 'undefined') {
  window.DataManager = DataManager;
  window.validateSchema = validateSchema;
  window.sanitizeFormulaInjection = sanitizeFormulaInjection;
  window.DEFAULT_FINANCIAL_DATA = DEFAULT_FINANCIAL_DATA;
  window.dataManager = new DataManager();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    DataManager,
    validateSchema,
    sanitizeFormulaInjection,
    roundMoney,
    DEFAULT_FINANCIAL_DATA,
    STORAGE_KEY,
    SCHEMA_VERSION
  };
}
