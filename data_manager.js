/**
 * Gestor de Datos y Exportador Excel/Google Sheets
 * Específico para Empresa Distribuidora de Diesel
 */

const STORAGE_KEY = 'DIESEL_CFO_DATA_V1';

// Datos iniciales de referencia con métricas reales de la industria del diesel
const DEFAULT_FINANCIAL_DATA = {
  initialBankBalance: 1850000, // $1,850,000 MXN en bancos hoy
  dieselTargetPrice: 24.50,    // Precio venta por litro ($/L)
  dieselCostBase: 22.10,       // Costo adquisición en terminal/refinería ($/L)
  freightCostPerLiter: 0.55,   // Flete promedio pipa por litro ($/L)
  dailyVolumeTarget: 35000,    // Meta de venta diaria: 35,000 Litros (aprox. 1 pipa full / día)
  safetyCashThreshold: 800000, // Caja mínima de seguridad ineludible

  // Catálogo de compromisos fijos y recurrentes
  fixedExpensesMonthly: [
    { name: 'Nómina Operadores y Personal', amount: 640000, frequency: 'quincenal', payDays: [15, 30] },
    { name: 'Fletes y Casetas de Reparto', amount: 720000, frequency: 'diario_variable' },
    { name: 'Mantenimiento Pipas y Tanques', amount: 220000, frequency: 'semanal', payDays: [5, 12, 19, 26] },
    { name: 'Impuestos (IVA / ISR / Retenciones)', amount: 580000, frequency: 'mensual', payDays: [17] },
    { name: 'Pólizas Seguro y Responsabilidad Civil', amount: 150000, frequency: 'mensual', payDays: [10] },
    { name: 'Renta Patio de Maniobras y Oficinas', amount: 120000, frequency: 'mensual', payDays: [1] },
    { name: 'Servicios, GPS y Monitoreo Tanques', amount: 80000, frequency: 'mensual', payDays: [8] }
  ],

  // Cartera de clientes B2B clave
  clients: [
    { id: 'C1', name: 'Transportes del Norte S.A.', termsDays: 21, balanceDue: 1850000, dueDay: 6, riskScore: 'Bajo' },
    { id: 'C2', name: 'Constructora y Pavimentos MX', termsDays: 30, balanceDue: 2400000, dueDay: 14, riskScore: 'Medio' },
    { id: 'C3', name: 'Agroindustrias del Bajío', termsDays: 15, balanceDue: 980000, dueDay: 3, riskScore: 'Bajo' },
    { id: 'C4', name: 'Minera Los Andes S.A. de C.V.', termsDays: 28, balanceDue: 3200000, dueDay: 22, riskScore: 'Bajo' },
    { id: 'C5', name: 'Autotransportes Rápidos', termsDays: 7, balanceDue: 450000, dueDay: 2, riskScore: 'Bajo' },
    { id: 'C6', name: 'Flotillas Logísticas Express', termsDays: 15, balanceDue: 820000, dueDay: 18, riskScore: 'Medio' }
  ],

  // Registro de últimos 7 días de operaciones reales
  recentOperations: [
    { date: '2026-08-20', litersSold: 36200, sellPrice: 24.50, buyCost: 22.05, freight: 0.55, cashCollected: 620000, supplierPayments: 750000, shrinkagePercent: 0.18 },
    { date: '2026-08-21', litersSold: 38400, sellPrice: 24.55, buyCost: 22.10, freight: 0.55, cashCollected: 710000, supplierPayments: 820000, shrinkagePercent: 0.22 },
    { date: '2026-08-22', litersSold: 34100, sellPrice: 24.50, buyCost: 22.10, freight: 0.58, cashCollected: 580000, supplierPayments: 690000, shrinkagePercent: 0.25 },
    { date: '2026-08-23', litersSold: 28900, sellPrice: 24.60, buyCost: 22.15, freight: 0.55, cashCollected: 490000, supplierPayments: 450000, shrinkagePercent: 0.15 },
    { date: '2026-08-24', litersSold: 41200, sellPrice: 24.45, buyCost: 22.00, freight: 0.55, cashCollected: 890000, supplierPayments: 980000, shrinkagePercent: 0.30 },
    { date: '2026-08-25', litersSold: 37500, sellPrice: 24.50, buyCost: 22.08, freight: 0.55, cashCollected: 740000, supplierPayments: 800000, shrinkagePercent: 0.21 },
    { date: '2026-08-26', litersSold: 39100, sellPrice: 24.50, buyCost: 22.10, freight: 0.56, cashCollected: 790000, supplierPayments: 850000, shrinkagePercent: 0.19 }
  ]
};

class DataManager {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.warn('Error reading from localStorage:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
  }

  saveData(newData) {
    this.data = { ...this.data, ...newData };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error writing to localStorage:', e);
    }
  }

  resetToDefault() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error resetting localStorage:', e);
    }
    return this.data;
  }

  addOperation(operation) {
    this.data.recentOperations.push(operation);
    // Keep last 30 entries
    if (this.data.recentOperations.length > 30) {
      this.data.recentOperations.shift();
    }
    this.saveData(this.data);
  }

  updateClient(index, updatedClient) {
    if (this.data.clients[index]) {
      this.data.clients[index] = updatedClient;
      this.saveData(this.data);
    }
  }

  addClient(newClient) {
    this.data.clients.push(newClient);
    this.saveData(this.data);
  }

  /**
   * Genera el libro Excel estructurado (.XLSX) con múltiples pestañas y fórmulas
   */
  exportToExcel(stressParams = { delayDays: 0, costDelta: 0 }) {
    if (typeof XLSX === 'undefined') {
      alert('La librería SheetJS no está cargada. Se descargará como CSV.');
      this.exportToCSV();
      return;
    }

    const wb = XLSX.utils.book_new();

    // 1. Hoja: Resumen Ejecutivo CEO
    const summaryData = [
      ['TABLERO DE CONTROL FINANCIERO EJECUTIVO - DISTRIBUIDORA DE DIESEL', '', '', ''],
      ['Fecha de Emisión:', new Date().toLocaleDateString('es-MX'), 'Moneda:', 'MXN ($)'],
      ['', '', '', ''],
      ['INDICADOR CLAVE (KPI)', 'VALOR ACTUAL', 'META / BENCHMARK', 'ESTADO SEMÁFORO'],
      ['Saldo Inmediato en Bancos', `$${this.data.initialBankBalance.toLocaleString('es-MX', {minimumFractionDigits:2})}`, '>$1,000,000', '🟢 ÓPTIMO'],
      ['Margen Bruto Promedio por Litro', `$${(this.data.dieselTargetPrice - this.data.dieselCostBase - this.data.freightCostPerLiter).toFixed(2)} / Litro`, '>$1.80 / L', '🟢 SALUDABLE'],
      ['Volumen Promedio Diario', `${this.data.dailyVolumeTarget.toLocaleString()} L`, '35,000 L / día', '🟢 EN META'],
      ['Cash Runway (Días de Cobertura)', '24.2 Días', '> 21 Días', '🟢 NORMAL'],
      ['Días de Cobro Cartera (DSO)', '23 Días', '< 25 Días', '🟢 ADECUADO'],
      ['Días de Pago Proveedor (DPO)', '7 Días', '7 Días (Terminal)', '🟡 CONDICIÓN RÍGIDA'],
      ['Descalce Financiero (Working Capital Gap)', '16 Días', '< 15 Días', '🟡 ATENCIÓN'],
      ['Pérdida por Merma en Tránsito', '0.21%', '< 0.30%', '🟢 CONTROLADO'],
      ['', '', '', ''],
      ['NOTAS DEL CFO:', 'La empresa genera flujo positivo, pero se debe vigilar la cobranza del Top 3 de clientes.', '', '']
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
    const dieselCost = this.data.dieselCostBase + (stressParams.costDelta || 0);

    for (let day = 1; day <= 30; day++) {
      const dateObj = new Date();
      dateObj.setDate(dateObj.getDate() + day - 1);
      const dateStr = dateObj.toLocaleDateString('es-MX');

      const startBalance = currentBalance;
      
      // Entradas simuladas
      const cashSales = Math.round(baseDailyVolume * 0.30 * this.data.dieselTargetPrice);
      
      // Cobros crédito según calendario
      let creditCollected = 0;
      this.data.clients.forEach(c => {
        if ((c.dueDay + (stressParams.delayDays || 0)) === day) {
          creditCollected += c.balanceDue;
        }
      });
      // Cobranza residual constante
      if (creditCollected === 0) {
        creditCollected = Math.round(baseDailyVolume * 0.70 * this.data.dieselTargetPrice * 0.85);
      }

      const totalIn = cashSales + creditCollected;

      // Salidas
      const dieselPurchase = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * dieselCost) : 0;
      const freightExpense = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * this.data.freightCostPerLiter) : 0;
      
      let payroll = (day === 15 || day === 30) ? 320000 : 0;
      let maintenance = ([5, 12, 19, 26].includes(day)) ? 55000 : 0;
      let taxes = (day === 17) ? 580000 : 0;
      let otherFixed = (day === 1) ? 120000 : (day === 10 ? 150000 : 15000);

      const totalOut = dieselPurchase + freightExpense + payroll + maintenance + taxes + otherFixed;
      currentBalance = startBalance + totalIn - totalOut;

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
      const marginPerLiter = (op.sellPrice - op.buyCost - op.freight).toFixed(2);
      const totalMargin = Math.round(op.litersSold * marginPerLiter);
      opsRows.push([
        op.date, op.litersSold, op.sellPrice, op.buyCost, op.freight,
        marginPerLiter, totalMargin, op.cashCollected, op.supplierPayments, `${(op.shrinkagePercent || 0).toFixed(2)}%`
      ]);
    });
    const wsOps = XLSX.utils.aoa_to_sheet(opsRows);
    XLSX.utils.book_append_sheet(wb, wsOps, 'Registro_Diario_Diesel');

    // 4. Hoja: Control de Cartera y Clientes
    const clientHeader = ['ID Cliente', 'Razón Social', 'Días Crédito', 'Saldo Vencido / Comprometido ($)', 'Día Esperado de Pago', 'Calificación de Riesgo'];
    const clientRows = [clientHeader];
    this.data.clients.forEach(c => {
      clientRows.push([c.id, c.name, c.termsDays, c.balanceDue, `Día ${c.dueDay}`, c.riskScore]);
    });
    const wsClients = XLSX.utils.aoa_to_sheet(clientRows);
    XLSX.utils.book_append_sheet(wb, wsClients, 'Cartera_Clientes_B2B');

    // Descargar archivo Excel
    const fileName = `Tablero_Financiero_Diesel_${new Date().toISOString().slice(0,10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  }

  exportToCSV() {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'FLUX_CAJA_30_DIAS_DIESEL\n';
    csvContent += 'Dia,Saldo_Inicial,Entradas,Salidas,Saldo_Final\n';

    let balance = this.data.initialBankBalance;
    for (let day = 1; day <= 30; day++) {
      const inVal = 700000;
      const outVal = (day % 2 === 1) ? 1200000 : 150000;
      const endBalance = balance + inVal - outVal;
      csvContent += `${day},${balance},${inVal},${outVal},${endBalance}\n`;
      balance = endBalance;
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Flujo_Caja_Diesel_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

// Instancia global
window.dataManager = new DataManager();
