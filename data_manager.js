/**
 * DIESEL CFO - MOTOR DE DATOS Y EXPORTADOR FINANCIERO
 * Gestión de estado, persistencia local y exportación a Excel (.xlsx)
 */

const STORAGE_KEY = 'DIESEL_CFO_PREMIUM_V2';

const DEFAULT_FINANCIAL_DATA = {
  initialBankBalance: 1850000, // $1,850,000 MXN disponibles
  dieselTargetPrice: 24.50,    // Precio venta por litro ($/L)
  dieselCostBase: 22.10,       // Costo adquisición terminal Tuxpan ($/L)
  freightCostPerLiter: 0.55,   // Costo flete por litro ($/L)
  dailyVolumeTarget: 35000,    // 35,000 L/día (aprox. 1 pipa full)
  safetyCashThreshold: 800000, // Caja mínima de seguridad

  // Compromisos fijos mensuales
  fixedExpensesMonthly: [
    { name: 'Nómina Operadores y Personal', amount: 640000, frequency: 'quincenal', payDays: [15, 30] },
    { name: 'Fletes y Casetas de Reparto', amount: 720000, frequency: 'diario_variable' },
    { name: 'Mantenimiento Pipas y Tanques', amount: 220000, frequency: 'semanal', payDays: [5, 12, 19, 26] },
    { name: 'Impuestos (IVA / ISR / Retenciones)', amount: 580000, frequency: 'mensual', payDays: [17] },
    { name: 'Pólizas Seguro y Responsabilidad Civil', amount: 150000, frequency: 'mensual', payDays: [10] },
    { name: 'Renta Patio de Maniobras y Oficinas', amount: 120000, frequency: 'mensual', payDays: [1] },
    { name: 'Servicios, GPS y Monitoreo Tanques', amount: 80000, frequency: 'mensual', payDays: [8] }
  ],

  // Cartera de clientes B2B
  clients: [
    { id: 'C1', name: 'Transportes del Norte S.A.', termsDays: 21, balanceDue: 1850000, dueDay: 6, riskScore: 'Bajo' },
    { id: 'C2', name: 'Constructora y Pavimentos MX', termsDays: 30, balanceDue: 2400000, dueDay: 14, riskScore: 'Medio' },
    { id: 'C3', name: 'Agroindustrias del Bajío', termsDays: 15, balanceDue: 980000, dueDay: 3, riskScore: 'Bajo' },
    { id: 'C4', name: 'Minera Los Andes S.A. de C.V.', termsDays: 28, balanceDue: 3200000, dueDay: 22, riskScore: 'Bajo' },
    { id: 'C5', name: 'Autotransportes Rápidos', termsDays: 7, balanceDue: 450000, dueDay: 2, riskScore: 'Bajo' },
    { id: 'C6', name: 'Flotillas Logísticas Express', termsDays: 15, balanceDue: 820000, dueDay: 18, riskScore: 'Medio' }
  ],

  // Tareas / Compromisos críticos del dashboard
  tasks: [
    { id: 't1', title: 'Cobro Flotilla Minera del Norte', status: 'completed', completed: true },
    { id: 't2', title: 'Pago Pedido Terminal Tuxpan (Pipa #2)', status: 'completed', completed: true },
    { id: 't3', title: 'Revisión Margen $/L Pipa #4', status: 'progress', completed: false },
    { id: 't4', title: 'Auditoría Mermas y Despacho', status: 'pending', completed: false }
  ],

  // Operaciones recientes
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
      console.warn('Error al leer de localStorage:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
  }

  saveData(newData) {
    this.data = { ...this.data, ...newData };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error al guardar en localStorage:', e);
    }
  }

  resetToDefault() {
    this.data = JSON.parse(JSON.stringify(DEFAULT_FINANCIAL_DATA));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (e) {
      console.error('Error al reiniciar datos:', e);
    }
    return this.data;
  }

  toggleTask(taskId) {
    const task = this.data.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      task.status = task.completed ? 'completed' : 'pending';
      this.saveData(this.data);
    }
    return this.data.tasks;
  }

  addTask(title) {
    const newTask = {
      id: 't_' + Date.now(),
      title: title,
      status: 'pending',
      completed: false
    };
    this.data.tasks.push(newTask);
    this.saveData(this.data);
    return newTask;
  }

  addOperation(operation) {
    this.data.recentOperations.push(operation);
    if (this.data.recentOperations.length > 30) {
      this.data.recentOperations.shift();
    }
    this.saveData(this.data);
  }

  calculateKPIs(stressParams = { delayDays: 0, costDelta: 0.0, volumeDeltaPercent: 0 }) {
    const ops = this.data.recentOperations;
    const lastOp = ops[ops.length - 1] || {
      litersSold: 35000,
      sellPrice: 24.50,
      buyCost: 22.10,
      freight: 0.55
    };

    const effectiveBuyCost = (lastOp.buyCost || 22.10) + stressParams.costDelta;
    const effectiveFreight = lastOp.freight || 0.55;
    const effectiveSellPrice = lastOp.sellPrice || 24.50;
    const unitGrossMargin = effectiveSellPrice - (effectiveBuyCost + effectiveFreight);

    const totalFixedMonthly = this.data.fixedExpensesMonthly.reduce((sum, item) => sum + item.amount, 0);
    const dailyFixedBurn = totalFixedMonthly / 30;

    const effectiveDailyVolume = (this.data.dailyVolumeTarget || 35000) * (1 + (stressParams.volumeDeltaPercent / 100));
    const dailyVariableCost = effectiveDailyVolume * (effectiveBuyCost + effectiveFreight);
    const dailyTotalOutflow = dailyFixedBurn + dailyVariableCost;

    const bankBalance = this.data.initialBankBalance || 1850000;
    const cashRunwayDays = dailyTotalOutflow > 0 ? Math.floor(bankBalance / (dailyTotalOutflow * 0.05 + dailyFixedBurn)) : 30;

    const dso = 23 + stressParams.delayDays;
    const dpo = 7;
    const workingCapitalGap = dso - dpo;

    const completedTasksCount = this.data.tasks.filter(t => t.completed).length;
    const totalTasksCount = this.data.tasks.length;
    const productivityPercent = totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 78;

    return {
      bankBalance,
      unitGrossMargin,
      cashRunwayDays: Math.min(Math.max(cashRunwayDays, 3), 45),
      dailyVolume: effectiveDailyVolume,
      dso,
      dpo,
      workingCapitalGap,
      totalFixedMonthly,
      safetyThreshold: this.data.safetyCashThreshold,
      productivityPercent,
      completedTasksCount,
      totalTasksCount
    };
  }

  generate30DayProjection(stressParams = { delayDays: 0, costDelta: 0.0, volumeDeltaPercent: 0 }) {
    const projection = [];
    let currentBalance = this.data.initialBankBalance || 1850000;
    const effectiveBuyCost = (this.data.dieselCostBase || 22.10) + stressParams.costDelta;
    const effectiveFreight = this.data.freightCostPerLiter || 0.55;
    const effectiveSellPrice = this.data.dieselTargetPrice || 24.50;
    const effectiveVolume = (this.data.dailyVolumeTarget || 35000) * (1 + (stressParams.volumeDeltaPercent / 100));

    const totalFixedMonthly = this.data.fixedExpensesMonthly.reduce((sum, item) => sum + item.amount, 0);
    const dailyFixedBurn = totalFixedMonthly / 30;

    for (let day = 1; day <= 30; day++) {
      let expectedCollections = 0;
      let scheduledPayments = 0;

      // Cobranza de cartera
      this.data.clients.forEach(client => {
        const effectiveDueDay = ((client.dueDay + stressParams.delayDays - 1) % 30) + 1;
        if (effectiveDueDay === day) {
          expectedCollections += client.balanceDue;
        }
      });

      // Ventas contado del día
      expectedCollections += (effectiveVolume * 0.15) * effectiveSellPrice;

      // Compras de combustible en terminal
      scheduledPayments += (effectiveVolume * 0.85) * (effectiveBuyCost + effectiveFreight);

      // Gastos fijos programados
      this.data.fixedExpensesMonthly.forEach(expense => {
        if (expense.payDays && expense.payDays.includes(day)) {
          scheduledPayments += (expense.amount / expense.payDays.length);
        } else if (expense.frequency === 'diario_variable') {
          scheduledPayments += (expense.amount / 30);
        }
      });

      const netDailyFlow = expectedCollections - scheduledPayments;
      currentBalance += netDailyFlow;

      projection.push({
        day,
        label: `Día ${day}`,
        initialBalance: currentBalance - netDailyFlow,
        collections: expectedCollections,
        payments: scheduledPayments,
        netFlow: netDailyFlow,
        finalBalance: currentBalance,
        isSafe: currentBalance >= this.data.safetyCashThreshold
      });
    }

    return projection;
  }

  exportToExcel(stressParams = { delayDays: 0, costDelta: 0.0, volumeDeltaPercent: 0 }) {
    if (typeof XLSX === 'undefined') {
      alert('Error: La librería de generación Excel (SheetJS) no está cargada.');
      return;
    }

    const projection = this.generate30DayProjection(stressParams);
    const kpis = this.calculateKPIs(stressParams);

    const wb = XLSX.utils.book_new();

    // Hoja 1: Resumen Ejecutivo
    const wsSummaryData = [
      ['DIESEL CFO - TABLERO DE CONTROL FINANCIERO EJECUTIVO'],
      ['Fecha de Emisión:', new Date().toLocaleString()],
      [''],
      ['INDICADOR CLAVE (KPI)', 'VALOR ACTUAL', 'META / ESTÁNDAR', 'ESTADO'],
      ['Saldo Disponible en Bancos', kpis.bankBalance, '$1,000,000.00', kpis.bankBalance >= 1000000 ? 'ÓPTIMO' : 'ALERTA'],
      ['Cash Runway (Días de Supervivencia)', `${kpis.cashRunwayDays} Días`, '> 15 Días', kpis.cashRunwayDays >= 15 ? 'ÓPTIMO' : 'RIESGO'],
      ['Margen Bruto Unitario ($/L)', `$${kpis.unitGrossMargin.toFixed(2)}/L`, '> $1.80/L', kpis.unitGrossMargin >= 1.80 ? 'ÓPTIMO' : 'BAJO'],
      ['Días de Cobro Cartera (DSO)', `${kpis.dso} Días`, '< 25 Días', kpis.dso <= 25 ? 'ÓPTIMO' : 'ALTO'],
      ['Días Pago Terminal (DPO)', `${kpis.dpo} Días`, '7 Días', 'FIJO TERMINAL'],
      ['Descalce de Plazos (Working Capital Gap)', `${kpis.workingCapitalGap} Días`, '< 18 Días', kpis.workingCapitalGap <= 18 ? 'MANEJABLE' : 'ALTO RIESGO'],
      ['Volumen Diario Promedio', `${Math.round(kpis.dailyVolume).toLocaleString()} Litros`, '35,000 Litros', 'NORMAL'],
      ['Compromisos Fijos Mensuales', kpis.totalFixedMonthly, '-', 'PRESUPUESTADO']
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(wsSummaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Ejecutivo');

    // Hoja 2: Proyección 30 Días
    const wsProjectionData = [
      ['Día', 'Saldo Inicial', 'Entradas (Cobranza y Contado)', 'Salidas (Terminal y Operación)', 'Flujo Neto Diario', 'Saldo Final Acumulado', 'Semáforo de Seguridad']
    ];
    projection.forEach(row => {
      wsProjectionData.push([
        `Día ${row.day}`,
        Math.round(row.initialBalance),
        Math.round(row.collections),
        Math.round(row.payments),
        Math.round(row.netFlow),
        Math.round(row.finalBalance),
        row.isSafe ? 'SEGURO' : 'ILÍQUIDO (ALERTA)'
      ]);
    });
    const wsProjection = XLSX.utils.aoa_to_sheet(wsProjectionData);
    XLSX.utils.book_append_sheet(wb, wsProjection, 'Proyección 30 Días');

    // Descargar archivo .xlsx
    const fileName = `Diesel_CFO_Reporte_Financiero_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(wb, fileName);
  }
}

window.dataManager = new DataManager();
