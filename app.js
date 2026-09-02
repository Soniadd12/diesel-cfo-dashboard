/**
 * Motor Financiero y Controlador de la App Móvil Android
 * Diesel CFO - Tablero de Control Financiero
 *
 * SEGURIDAD:
 * - Eliminación de innerHTML para neutralizar XSS persistente y DOM-based.
 * - Validación exhaustiva de entradas (NaN, Infinity, negativos, rangos de negocio).
 * - Manejo seguro de memoria y gráficos Chart.js.
 */

let projectionChart = null;
let expensesChart = null;
let marginHistoryChart = null;

// Parámetros activos del simulador de estrés
let stressState = {
  delayDays: 0,
  costDelta: 0.0,
  volumeDeltaPercent: 0
};

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initStressSliders();
  initDataEntryForm();
  renderAllViews();
  registerPWA();
});

/**
 * Navegación móvil entre pestañas
 */
function initNavigation() {
  const navButtons = document.querySelectorAll('.nav-item');
  navButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetViewId = btn.getAttribute('data-view');
      switchView(targetViewId);
    });
  });
}

function switchView(viewId) {
  // Desactivar todas las vistas
  document.querySelectorAll('.view-section').forEach(view => view.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));

  // Activar vista seleccionada
  const targetView = document.getElementById(viewId);
  const targetBtn = document.querySelector(`.nav-item[data-view="${viewId}"]`);

  if (targetView) targetView.classList.add('active');
  if (targetBtn) targetBtn.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Redibujar gráficos si la vista los requiere
  if (viewId === 'view-projection') {
    setTimeout(renderProjectionChart, 100);
  } else if (viewId === 'view-dashboard') {
    setTimeout(renderDashboardCharts, 100);
  }
}

/**
 * Registro de Service Worker para PWA en Android
 */
function registerPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(err => {
      console.log('SW registration note:', err);
    });
  }
}

/**
 * Inicialización de controles deslizantes de estrés
 */
function initStressSliders() {
  const delaySlider = document.getElementById('slider-delay');
  const costSlider = document.getElementById('slider-cost');
  const volSlider = document.getElementById('slider-volume');

  const delayVal = document.getElementById('val-delay');
  const costVal = document.getElementById('val-cost');
  const volVal = document.getElementById('val-volume');

  if (delaySlider) {
    delaySlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      stressState.delayDays = Number.isFinite(val) ? Math.max(0, Math.min(val, 30)) : 0;
      if (delayVal) delayVal.textContent = `+${stressState.delayDays} Días`;
      updateProjection();
    });
  }

  if (costSlider) {
    costSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      stressState.costDelta = Number.isFinite(val) ? Math.max(-5.0, Math.min(val, 5.0)) : 0.0;
      const sign = stressState.costDelta >= 0 ? '+' : '';
      if (costVal) costVal.textContent = `${sign}$${stressState.costDelta.toFixed(2)}/L`;
      updateProjection();
    });
  }

  if (volSlider) {
    volSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      stressState.volumeDeltaPercent = Number.isFinite(val) ? Math.max(-50, Math.min(val, 100)) : 0;
      const sign = stressState.volumeDeltaPercent >= 0 ? '+' : '';
      if (volVal) volVal.textContent = `${sign}${stressState.volumeDeltaPercent}%`;
      updateProjection();
    });
  }

  const resetBtn = document.getElementById('btn-reset-stress');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      stressState = { delayDays: 0, costDelta: 0.0, volumeDeltaPercent: 0 };
      if (delaySlider) delaySlider.value = 0;
      if (costSlider) costSlider.value = 0;
      if (volSlider) volSlider.value = 0;
      if (delayVal) delayVal.textContent = '+0 Días';
      if (costVal) costVal.textContent = '+$0.00/L';
      if (volVal) volVal.textContent = '+0%';
      updateProjection();
    });
  }
}

/**
 * Manejo del formulario de captura diaria con validación estricta
 */
function initDataEntryForm() {
  const form = document.getElementById('form-daily-entry');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const parsePositive = (val, max, def = 0) => {
        const num = parseFloat(val);
        if (!Number.isFinite(num) || num < 0 || num > max) return null;
        return num;
      };

      const liters = parsePositive(document.getElementById('input-liters').value, 500000);
      const sellPrice = parsePositive(document.getElementById('input-sell-price').value, 200);
      const buyCost = parsePositive(document.getElementById('input-buy-cost').value, 200);
      const freight = parsePositive(document.getElementById('input-freight').value, 100);
      const collected = parsePositive(document.getElementById('input-collected').value, 50000000);
      const payments = parsePositive(document.getElementById('input-payments').value, 50000000);
      const shrinkage = parsePositive(document.getElementById('input-shrinkage').value || '0.2', 100, 0.2);

      if (liters === null || sellPrice === null || buyCost === null || freight === null || collected === null || payments === null || shrinkage === null) {
        alert('⚠️ Por favor ingresa valores numéricos válidos dentro de los límites operativos.');
        return;
      }

      const newOp = {
        date: new Date().toISOString().slice(0, 10),
        litersSold: Math.floor(liters),
        sellPrice: sellPrice,
        buyCost: buyCost,
        freight: freight,
        cashCollected: collected,
        supplierPayments: payments,
        shrinkagePercent: shrinkage
      };

      // Actualizar saldo de banco sintético
      window.dataManager.data.initialBankBalance = Math.max(0, window.dataManager.data.initialBankBalance + (collected - payments));
      window.dataManager.addOperation(newOp);

      alert('✅ Registro sintético guardado exitosamente. Métricas recalculadas.');
      form.reset();
      renderAllViews();
      switchView('view-dashboard');
    });
  }

  const btnExportExcel = document.getElementById('btn-export-excel');
  if (btnExportExcel) {
    btnExportExcel.addEventListener('click', () => {
      window.dataManager.exportToExcel(stressState);
    });
  }

  const btnExportExcel2 = document.getElementById('btn-export-excel-2');
  if (btnExportExcel2) {
    btnExportExcel2.addEventListener('click', () => {
      window.dataManager.exportToExcel(stressState);
    });
  }

  const btnResetData = document.getElementById('btn-reset-all-data');
  if (btnResetData) {
    btnResetData.addEventListener('click', () => {
      if (confirm('¿Deseas restablecer los datos locales a los valores sintéticos de ejemplo?')) {
        window.dataManager.clearAllData();
        renderAllViews();
        alert('Datos locales purgados y restablecidos.');
      }
    });
  }
}

/**
 * Renderizado de todas las vistas
 */
function renderAllViews() {
  renderDashboard();
  renderKPIsMatrix();
  renderRecentOperationsTable();
  renderClientsTable();
  updateProjection();
}

/**
 * 1. Vista Dashboard: "Temperatura de la Empresa"
 */
function renderDashboard() {
  const d = window.dataManager.data;
  
  // Cálculo de Margen Unitario actual
  const currentMargin = (d.dieselTargetPrice - d.dieselCostBase - d.freightCostPerLiter);
  
  // Cálculo de Runway (Días de supervivencia)
  const avgDailyBurn = 76000;
  const runwayDays = Math.max(0, Math.round(d.initialBankBalance / avgDailyBurn));

  // Semáforo General
  const statusBadge = document.getElementById('hero-status-badge');
  const heroAdvice = document.getElementById('hero-advice-text');

  if (d.initialBankBalance > 1200000 && currentMargin >= 1.80 && runwayDays >= 21) {
    if (statusBadge) {
      statusBadge.className = 'temp-badge badge-green';
      statusBadge.textContent = '🟢 ÓPTIMA';
    }
    if (heroAdvice) heroAdvice.textContent = 'Flujo de caja holgado. Margen unitario por litro saludable ($1.85/L). Capacidad para adquirir volumen adicional con descuento.';
  } else if (d.initialBankBalance > 700000 && currentMargin >= 1.30) {
    if (statusBadge) {
      statusBadge.className = 'temp-badge badge-yellow';
      statusBadge.textContent = '🟡 PRECAUCIÓN';
    }
    if (heroAdvice) heroAdvice.textContent = 'Atención con la cobranza de clientes con crédito a 30 días. No demorar compras en terminal para evitar sobrecostos.';
  } else {
    if (statusBadge) {
      statusBadge.className = 'temp-badge badge-red';
      statusBadge.textContent = '🔴 CRÍTICA';
    }
    if (heroAdvice) heroAdvice.textContent = 'Riesgo de iliquidez a corto plazo. Limitar créditos no esenciales y acelerar cobranza inmediata.';
  }

  // Métricas principales
  setText('val-bank-balance', `$${d.initialBankBalance.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
  setText('val-unit-margin', `$${currentMargin.toFixed(2)} / L`);
  setText('val-runway-days', `${runwayDays} Días`);
  setText('val-daily-volume', `${d.dailyVolumeTarget.toLocaleString()} L / día`);

  // Semáforos mini KPI
  setKPI('kpi-liquidity', `$${(d.initialBankBalance / 1000000).toFixed(2)}M`, 'Caja Bancos', d.initialBankBalance >= 1000000 ? 'green' : 'yellow');
  setKPI('kpi-margin', `$${currentMargin.toFixed(2)}/L`, 'Margen Bruto', currentMargin >= 1.80 ? 'green' : 'yellow');
  setKPI('kpi-dso', '23 Días', 'Plazo Cobro (DSO)', 'green');
  setKPI('kpi-gap', '16 Días', 'Descalce (DSO-DPO)', 'yellow');

  renderDashboardCharts();
}

function setKPI(id, val, caption, status) {
  const el = document.getElementById(id);
  if (!el) return;
  const valEl = el.querySelector('.kpi-value');
  const dotEl = el.querySelector('.kpi-dot');
  if (valEl) valEl.textContent = val;
  if (dotEl) {
    dotEl.style.backgroundColor = status === 'green' ? '#10b981' : (status === 'yellow' ? '#f59e0b' : '#ef4444');
    dotEl.style.boxShadow = `0 0 8px ${dotEl.style.backgroundColor}`;
  }
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/**
 * 2. Gráficos interactivos del Dashboard
 */
function renderDashboardCharts() {
  if (typeof Chart === 'undefined') return;

  const ctxExpenses = document.getElementById('chart-expenses-breakdown');
  if (ctxExpenses) {
    if (expensesChart) expensesChart.destroy();
    expensesChart = new Chart(ctxExpenses, {
      type: 'doughnut',
      data: {
        labels: ['Compra Diesel (Terminal)', 'Fletes y Casetas', 'Nómina', 'Impuestos', 'Mantenimiento Pipas', 'Rentas/Otros'],
        datasets: [{
          data: [82, 4.5, 4, 3.5, 1.5, 4.5],
          backgroundColor: ['#0284c7', '#06b6d4', '#38bdf8', '#f59e0b', '#ec4899', '#64748b'],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#94a3b8', boxWidth: 12, font: { size: 10 } }
          }
        },
        cutout: '68%'
      }
    });
  }

  const ctxMarginHistory = document.getElementById('chart-margin-history');
  if (ctxMarginHistory) {
    if (marginHistoryChart) marginHistoryChart.destroy();
    const ops = window.dataManager.data.recentOperations;
    const labels = ops.map(o => String(o.date).slice(5));
    const margins = ops.map(o => (o.sellPrice - o.buyCost - o.freight).toFixed(2));
    const volumes = ops.map(o => o.litersSold / 1000);

    marginHistoryChart = new Chart(ctxMarginHistory, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [
          {
            type: 'line',
            label: 'Margen ($/L)',
            data: margins,
            borderColor: '#38bdf8',
            backgroundColor: '#38bdf8',
            borderWidth: 2,
            yAxisID: 'y1',
            tension: 0.3
          },
          {
            type: 'bar',
            label: 'Miles de Litros (kL)',
            data: volumes,
            backgroundColor: 'rgba(2, 132, 199, 0.45)',
            borderRadius: 4,
            yAxisID: 'y'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y1: { position: 'right', ticks: { color: '#38bdf8', font: { size: 10 } }, grid: { display: false } }
        },
        plugins: {
          legend: { labels: { color: '#cbd5e1', font: { size: 10 } } }
        }
      }
    });
  }
}

/**
 * 3. Proyección a 30 Días y Modelo Predictivo
 */
function updateProjection() {
  const d = window.dataManager.data;
  const days = [];
  const balanceData = [];
  const inData = [];
  const outData = [];

  let currentBalance = d.initialBankBalance;
  const baseDailyVolume = d.dailyVolumeTarget * (1 + stressState.volumeDeltaPercent / 100);
  const dieselCost = d.dieselCostBase + stressState.costDelta;

  let lowestBalance = currentBalance;
  let lowestDay = 1;
  let totalCommittedOut = 0;
  let totalProjectedIn = 0;

  for (let day = 1; day <= 30; day++) {
    days.push(`Día ${day}`);
    
    // Entradas
    const cashSales = Math.round(baseDailyVolume * 0.30 * d.dieselTargetPrice);
    let creditCollected = 0;
    d.clients.forEach(c => {
      if ((c.dueDay + stressState.delayDays) === day) {
        creditCollected += c.balanceDue;
      }
    });
    if (creditCollected === 0) {
      creditCollected = Math.round(baseDailyVolume * 0.70 * d.dieselTargetPrice * 0.85);
    }
    const totalIn = cashSales + creditCollected;

    // Salidas
    const dieselPurchase = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * dieselCost) : 0;
    const freightExpense = (day % 2 === 1) ? Math.round(baseDailyVolume * 2 * d.freightCostPerLiter) : 0;
    const payroll = (day === 15 || day === 30) ? 320000 : 0;
    const maintenance = ([5, 12, 19, 26].includes(day)) ? 55000 : 0;
    const taxes = (day === 17) ? 580000 : 0;
    const otherFixed = (day === 1) ? 120000 : (day === 10 ? 150000 : 15000);

    const totalOut = dieselPurchase + freightExpense + payroll + maintenance + taxes + otherFixed;

    currentBalance = currentBalance + totalIn - totalOut;
    balanceData.push(currentBalance);
    inData.push(totalIn);
    outData.push(totalOut);

    totalProjectedIn += totalIn;
    totalCommittedOut += totalOut;

    if (currentBalance < lowestBalance) {
      lowestBalance = currentBalance;
      lowestDay = day;
    }
  }

  // Métricas del modelo
  setText('val-proj-min-balance', `$${lowestBalance.toLocaleString('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`);
  setText('val-proj-min-day', `Valle crítico: Día ${lowestDay}`);
  setText('val-proj-total-in', `$${(totalProjectedIn / 1000000).toFixed(2)}M`);
  setText('val-proj-total-out', `$${(totalCommittedOut / 1000000).toFixed(2)}M`);

  const coverageRatio = totalCommittedOut > 0 ? ((d.initialBankBalance + totalProjectedIn) / totalCommittedOut).toFixed(2) : '1.00';
  setText('val-proj-coverage', `${coverageRatio}x`);

  // Alerta de estrés con manipulación segura del DOM (sin innerHTML)
  const stressAlert = document.getElementById('proj-stress-alert');
  if (stressAlert) {
    stressAlert.replaceChildren(); // Limpiar hijos de forma segura

    const iconDiv = document.createElement('div');
    iconDiv.className = 'alert-icon';

    const textContainer = document.createElement('div');
    const titleDiv = document.createElement('div');
    titleDiv.className = 'alert-text-title';
    const descDiv = document.createElement('div');
    descDiv.className = 'alert-text-desc';

    if (lowestBalance < 0) {
      stressAlert.className = 'alert-banner badge-red';
      iconDiv.textContent = '🚨';
      titleDiv.textContent = 'ALERTA DE DÉFICIT DE CAJA';
      descDiv.textContent = `En este escenario de estrés, la empresa cae en saldo negativo el Día ${lowestDay} ($${lowestBalance.toLocaleString('es-MX')}). Se requiere anticipar cobranza o negociar plazo con terminal.`;
    } else if (lowestBalance < d.safetyCashThreshold) {
      stressAlert.className = 'alert-banner badge-yellow';
      iconDiv.textContent = '⚠️';
      titleDiv.textContent = 'PRECAUCIÓN: CAJA POR DEBAJO DEL MÍNIMO';
      descDiv.textContent = `El saldo tocará su punto más bajo el Día ${lowestDay} ($${lowestBalance.toLocaleString('es-MX')}), por debajo del umbral de seguridad de $${d.safetyCashThreshold.toLocaleString('es-MX')}.`;
    } else {
      stressAlert.className = 'alert-banner badge-green';
      iconDiv.textContent = '✅';
      titleDiv.textContent = 'FLUJO DE CAJA HOLGADO';
      descDiv.textContent = 'Todos los compromisos de compra de diesel, nómina e impuestos están cubiertos con margen de seguridad.';
    }

    textContainer.appendChild(titleDiv);
    textContainer.appendChild(descDiv);
    stressAlert.appendChild(iconDiv);
    stressAlert.appendChild(textContainer);
  }

  renderProjectionChart(days, balanceData, d.safetyCashThreshold);
}

function renderProjectionChart(days, balanceData, threshold) {
  if (typeof Chart === 'undefined') return;

  const ctx = document.getElementById('chart-projection-30d');
  if (!ctx) return;

  if (projectionChart) projectionChart.destroy();

  const labels = days || Array.from({ length: 30 }, (_, i) => `Día ${i + 1}`);
  const data = balanceData || [];

  projectionChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Saldo Bancario Proyectado ($)',
          data: data,
          borderColor: '#38bdf8',
          backgroundColor: 'rgba(56, 189, 248, 0.12)',
          fill: true,
          tension: 0.35,
          pointRadius: 2,
          pointHoverRadius: 6,
          borderWidth: 2.5
        },
        {
          label: 'Caja Mínima de Seguridad',
          data: Array(30).fill(threshold || 800000),
          borderColor: '#f59e0b',
          borderDash: [5, 5],
          pointRadius: 0,
          borderWidth: 1.5,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { size: 9 }, maxTicksLimit: 10 }, grid: { display: false } },
        y: {
          ticks: {
            color: '#94a3b8',
            font: { size: 9 },
            callback: (val) => `$${(val / 1000000).toFixed(1)}M`
          },
          grid: { color: 'rgba(255, 255, 255, 0.06)' }
        }
      },
      plugins: {
        legend: { labels: { color: '#cbd5e1', font: { size: 10 } } },
        tooltip: {
          callbacks: {
            label: (item) => `${item.dataset.label}: $${item.raw.toLocaleString('es-MX')} MXN`
          }
        }
      }
    }
  });
}

/**
 * 4. Matriz de KPIs y Detalles
 */
function renderKPIsMatrix() {
  // Renderizado declarativo seguro en HTML
}

/**
 * 5. Tablas de Operaciones y Clientes (Construcción segura con textContent y createElement)
 */
function renderRecentOperationsTable() {
  const tbody = document.getElementById('tbody-operations');
  if (!tbody) return;
  tbody.replaceChildren();

  const ops = [...window.dataManager.data.recentOperations].reverse();
  ops.forEach(op => {
    const margin = (op.sellPrice - op.buyCost - op.freight).toFixed(2);
    const row = document.createElement('tr');

    const tdDate = document.createElement('td');
    tdDate.textContent = String(op.date).slice(5);

    const tdLiters = document.createElement('td');
    tdLiters.textContent = `${Number(op.litersSold).toLocaleString()} L`;

    const tdPrice = document.createElement('td');
    tdPrice.textContent = `$${Number(op.sellPrice).toFixed(2)}`;

    const tdMargin = document.createElement('td');
    tdMargin.style.color = '#38bdf8';
    tdMargin.style.fontWeight = 'bold';
    tdMargin.textContent = `$${margin}`;

    const tdCollected = document.createElement('td');
    tdCollected.textContent = `$${(Number(op.cashCollected) / 1000).toFixed(0)}k`;

    row.appendChild(tdDate);
    row.appendChild(tdLiters);
    row.appendChild(tdPrice);
    row.appendChild(tdMargin);
    row.appendChild(tdCollected);

    tbody.appendChild(row);
  });
}

function renderClientsTable() {
  const tbody = document.getElementById('tbody-clients');
  if (!tbody) return;
  tbody.replaceChildren();

  window.dataManager.data.clients.forEach(c => {
    const row = document.createElement('tr');

    const tdName = document.createElement('td');
    tdName.style.fontWeight = '600';
    tdName.textContent = String(c.name);

    const tdTerms = document.createElement('td');
    tdTerms.textContent = `${c.termsDays}d`;

    const tdBalance = document.createElement('td');
    tdBalance.textContent = `$${(Number(c.balanceDue) / 1000).toFixed(0)}k`;

    const tdDue = document.createElement('td');
    tdDue.textContent = `Día ${c.dueDay}`;

    const tdRisk = document.createElement('td');
    const badgeColor = c.riskScore === 'Bajo' ? '#10b981' : (c.riskScore === 'Medio' ? '#f59e0b' : '#ef4444');

    const spanRisk = document.createElement('span');
    spanRisk.style.color = badgeColor;
    spanRisk.style.fontWeight = 'bold';
    spanRisk.style.fontSize = '0.75rem';
    spanRisk.textContent = `● ${c.riskScore}`;
    tdRisk.appendChild(spanRisk);

    row.appendChild(tdName);
    row.appendChild(tdTerms);
    row.appendChild(tdBalance);
    row.appendChild(tdDue);
    row.appendChild(tdRisk);

    tbody.appendChild(row);
  });
}

// Exportación para tests
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    stressState,
    switchView,
    renderDashboard,
    updateProjection,
    renderRecentOperationsTable,
    renderClientsTable
  };
}
