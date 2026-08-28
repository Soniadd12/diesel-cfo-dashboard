/**
 * DIESEL CFO - INTERACTIVE CONTROLLER & UI ENGINE
 * Control dinámico de widgets, reloj en vivo, SVG renderers, simulación y modales
 */

document.addEventListener('DOMContentLoaded', () => {
  initClockAndDate();
  initSVGWaves();
  initDonutCharts();
  initWeeklyBars();
  initTasksInteractivity();
  initShortcutsAndModals();
  initThemeToggle();
  initStressSimulator();
  renderDynamicMetrics();
});

/* ==========================================================================
   1. LIVE CLOCK & DATE ENGINE
   ========================================================================== */
function initClockAndDate() {
  const clockElement = document.getElementById('live-clock');
  const dateHeading = document.getElementById('live-date-heading');
  const daySubheading = document.getElementById('live-day-sub');

  function updateTime() {
    const now = new Date();
    
    // Formato 12 horas: HH:MM:SS AM/PM o HH:MM AM/PM
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 = 12
    const strHours = String(hours).padStart(2, '0');

    if (clockElement) {
      clockElement.textContent = `${strHours}:${minutes} ${ampm}`;
    }

    if (dateHeading && daySubheading) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      dateHeading.textContent = `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
      daySubheading.textContent = days[now.getDay()];
    }
  }

  updateTime();
  setInterval(updateTime, 1000);
}

/* ==========================================================================
   2. SVG WAVE GENERATOR & ANIMATIONS
   ========================================================================== */
function initSVGWaves() {
  // Hero Sparkline Wave
  const heroWaveSvg = document.getElementById('hero-wave-svg');
  if (heroWaveSvg) {
    const points = [
      { x: 10, y: 48 },
      { x: 50, y: 45 },
      { x: 90, y: 52 },
      { x: 130, y: 40 },
      { x: 170, y: 22 },
      { x: 210, y: 28 },
      { x: 250, y: 15 },
      { x: 290, y: 22 },
      { x: 330, y: 35 }
    ];

    let pathD = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const xc = (points[i].x + points[i + 1].x) / 2;
      const yc = (points[i].y + points[i + 1].y) / 2;
      pathD += ` Q ${points[i].x} ${points[i].y}, ${xc} ${yc}`;
    }
    pathD += ` T ${points[points.length - 1].x} ${points[points.length - 1].y}`;

    heroWaveSvg.innerHTML = `
      <defs>
        <linearGradient id="heroWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#1d4ed8" />
          <stop offset="50%" stop-color="#00d2ff" />
          <stop offset="100%" stop-color="#3b82f6" />
        </linearGradient>
        <linearGradient id="heroAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#00d2ff" stop-opacity="0.25" />
          <stop offset="100%" stop-color="#00d2ff" stop-opacity="0.0" />
        </linearGradient>
      </defs>
      <!-- Area Fill -->
      <path d="${pathD} L 330 65 L 10 65 Z" fill="url(#heroAreaGrad)" />
      <!-- Glowing Line -->
      <path d="${pathD}" fill="none" stroke="url(#heroWaveGrad)" stroke-width="2.5" stroke-linecap="round" style="filter: drop-shadow(0 0 8px rgba(0, 210, 255, 0.8));" />
      <!-- Glowing Nodes -->
      ${points.map(p => `
        <circle cx="${p.x}" cy="${p.y}" r="3" fill="#ffffff" stroke="#00d2ff" stroke-width="1.5" style="filter: drop-shadow(0 0 6px rgba(0, 210, 255, 0.9));" />
      `).join('')}
    `;
  }

  // Current Mood Sine Wave
  const moodWaveSvg = document.getElementById('mood-wave-svg');
  if (moodWaveSvg) {
    moodWaveSvg.innerHTML = `
      <defs>
        <linearGradient id="moodWaveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#38bdf8" />
          <stop offset="60%" stop-color="#60a5fa" />
          <stop offset="100%" stop-color="#f43f5e" />
        </linearGradient>
      </defs>
      <path class="mood-wave-path" d="M 10 32 C 60 12, 100 52, 160 30 C 220 10, 270 48, 330 25" />
    `;
  }
}

/* ==========================================================================
   3. DONUT RINGS & PROGRESS ENGINES
   ========================================================================== */
function initDonutCharts() {
  updateProductivityDonut();
  updateStatusDonut();
  updateFocusRing();
}

function updateProductivityDonut() {
  const kpis = window.dataManager ? window.dataManager.calculateKPIs() : { productivityPercent: 78, completedTasksCount: 14, totalTasksCount: 18 };
  
  const pctEl = document.getElementById('prod-percent-val');
  const completedEl = document.getElementById('prod-completed-tasks');
  const totalEl = document.getElementById('prod-total-tasks');
  const circleVal = document.getElementById('prod-donut-circle');

  if (pctEl) pctEl.innerHTML = `${kpis.productivityPercent}<span>%</span>`;
  if (completedEl) completedEl.textContent = kpis.completedTasksCount;
  if (totalEl) totalEl.textContent = kpis.totalTasksCount;

  if (circleVal) {
    const radius = 38;
    const circumference = 2 * Math.PI * radius; // ~238.76
    circleVal.style.strokeDasharray = circumference;
    const offset = circumference - (kpis.productivityPercent / 100) * circumference;
    circleVal.style.strokeDashoffset = offset;
  }
}

function updateStatusDonut() {
  const circleVal = document.getElementById('status-donut-circle');
  if (circleVal) {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    circleVal.style.strokeDasharray = circumference;
    const offset = circumference - (0.92 * circumference);
    circleVal.style.strokeDashoffset = offset;
  }
}

function updateFocusRing() {
  const circleVal = document.getElementById('focus-ring-circle');
  if (circleVal) {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    circleVal.style.strokeDasharray = circumference;
    // 80% filled ring like mockup
    const offset = circumference - (0.78 * circumference);
    circleVal.style.strokeDashoffset = offset;
  }
}

/* ==========================================================================
   4. WEEKLY ACTIVITY BARS INTERACTIVITY
   ========================================================================== */
function initWeeklyBars() {
  const barColumns = document.querySelectorAll('.bar-column');
  const peakBadge = document.getElementById('peak-vol-badge');

  const volumes = [
    { day: 'Mon', vol: '112k L', hours: '6.2h' },
    { day: 'Tue', vol: '124k L', hours: '6.8h' },
    { day: 'Wed', vol: '118k L', hours: '6.4h' },
    { day: 'Thu', vol: '135k L', hours: '7.1h' },
    { day: 'Fri', vol: '138k L', hours: '7.4h' },
    { day: 'Sat', vol: '142k L', hours: '7.8h' },
    { day: 'Sun', vol: '98k L', hours: '5.1h' }
  ];

  barColumns.forEach((col, index) => {
    col.addEventListener('mouseenter', () => {
      if (peakBadge && volumes[index]) {
        peakBadge.textContent = `${volumes[index].hours}`;
        peakBadge.style.left = `${(index * 14.2) + 7}%`;
      }
    });
  });
}

/* ==========================================================================
   5. TASKS / OPERATIONAL CHECKLIST
   ========================================================================== */
function initTasksInteractivity() {
  renderTasks();

  const addTaskBtn = document.getElementById('btn-add-task');
  if (addTaskBtn) {
    addTaskBtn.addEventListener('click', () => {
      const taskName = prompt('Ingrese el nuevo compromiso / cobranza clave:');
      if (taskName && taskName.trim()) {
        window.dataManager.addTask(taskName.trim());
        renderTasks();
        updateProductivityDonut();
      }
    });
  }
}

function renderTasks() {
  const taskListEl = document.getElementById('task-list-container');
  if (!taskListEl || !window.dataManager) return;

  const tasks = window.dataManager.data.tasks;
  taskListEl.innerHTML = '';

  tasks.forEach(task => {
    const item = document.createElement('div');
    item.className = `task-item ${task.completed ? 'completed' : ''}`;
    
    let statusClass = 'status-pending';
    let statusText = 'Pending';

    if (task.completed) {
      statusClass = 'status-completed';
      statusText = 'Completed';
    } else if (task.status === 'progress') {
      statusClass = 'status-progress';
      statusText = 'In Progress';
    }

    item.innerHTML = `
      <div class="task-left">
        <div class="task-check-circle">
          <i class="fa-solid fa-check"></i>
        </div>
        <span class="task-title">${task.title}</span>
      </div>
      <span class="task-status-pill ${statusClass}">${statusText}</span>
    `;

    item.addEventListener('click', () => {
      window.dataManager.toggleTask(task.id);
      renderTasks();
      updateProductivityDonut();
    });

    taskListEl.appendChild(item);
  });
}

/* ==========================================================================
   6. SHORTCUTS & MODAL CONTROLLERS
   ========================================================================== */
function initShortcutsAndModals() {
  // Modal Elements
  const modalSimulator = document.getElementById('modal-simulator');
  const modalKpis = document.getElementById('modal-kpis');
  const modalTransaction = document.getElementById('modal-transaction');
  const modalCloseBtns = document.querySelectorAll('.modal-close-btn');
  const modalOverlays = document.querySelectorAll('.modal-overlay');

  function closeModal() {
    modalOverlays.forEach(m => m.classList.remove('active'));
  }

  modalCloseBtns.forEach(btn => btn.addEventListener('click', closeModal));
  modalOverlays.forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });
  });

  // Shortcut triggers
  document.querySelectorAll('[data-action]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const action = el.getAttribute('data-action');
      handleAction(action);
    });
  });

  function handleAction(action) {
    switch (action) {
      case 'open-simulator':
        if (modalSimulator) modalSimulator.classList.add('active');
        renderProjectionChart();
        break;
      case 'open-kpis':
        if (modalKpis) modalKpis.classList.add('active');
        break;
      case 'open-sales':
      case 'open-collections':
      case 'open-terminal':
        if (modalTransaction) {
          const typeSelect = document.getElementById('txn-type');
          if (typeSelect) {
            if (action === 'open-sales') typeSelect.value = 'sale';
            if (action === 'open-collections') typeSelect.value = 'collection';
            if (action === 'open-terminal') typeSelect.value = 'supplier';
          }
          modalTransaction.classList.add('active');
        }
        break;
      case 'export-excel':
        if (window.dataManager) {
          window.dataManager.exportToExcel(stressState);
        }
        break;
    }
  }

  // Botón iniciar / Focus timer trigger
  const btnStart = document.getElementById('btn-focus-start');
  if (btnStart) {
    btnStart.addEventListener('click', () => {
      handleAction('open-simulator');
    });
  }
}

/* ==========================================================================
   7. STRESS SIMULATOR & PROJECTION CHART
   ========================================================================== */
let stressState = {
  delayDays: 0,
  costDelta: 0.0,
  volumeDeltaPercent: 0
};
let projectionChartInstance = null;

function initStressSimulator() {
  const sliderDelay = document.getElementById('slider-delay');
  const sliderCost = document.getElementById('slider-cost');
  const sliderVolume = document.getElementById('slider-volume');

  const valDelay = document.getElementById('val-delay');
  const valCost = document.getElementById('val-cost');
  const valVolume = document.getElementById('val-volume');

  if (sliderDelay) {
    sliderDelay.addEventListener('input', (e) => {
      stressState.delayDays = parseInt(e.target.value, 10);
      if (valDelay) valDelay.textContent = `+${stressState.delayDays} Días`;
      updateSimulatorValues();
    });
  }

  if (sliderCost) {
    sliderCost.addEventListener('input', (e) => {
      stressState.costDelta = parseFloat(e.target.value);
      const sign = stressState.costDelta >= 0 ? '+' : '';
      if (valCost) valCost.textContent = `${sign}$${stressState.costDelta.toFixed(2)}/L`;
      updateSimulatorValues();
    });
  }

  if (sliderVolume) {
    sliderVolume.addEventListener('input', (e) => {
      stressState.volumeDeltaPercent = parseInt(e.target.value, 10);
      const sign = stressState.volumeDeltaPercent >= 0 ? '+' : '';
      if (valVolume) valVolume.textContent = `${sign}${stressState.volumeDeltaPercent}%`;
      updateSimulatorValues();
    });
  }

  // Formulario de Transacciones
  const formTxn = document.getElementById('form-transaction');
  if (formTxn) {
    formTxn.addEventListener('submit', (e) => {
      e.preventDefault();
      const liters = parseFloat(document.getElementById('txn-liters').value) || 0;
      const price = parseFloat(document.getElementById('txn-price').value) || 24.50;
      const cost = parseFloat(document.getElementById('txn-cost').value) || 22.10;
      const amount = parseFloat(document.getElementById('txn-amount').value) || 0;

      window.dataManager.addOperation({
        date: new Date().toISOString().slice(0, 10),
        litersSold: liters,
        sellPrice: price,
        buyCost: cost,
        freight: 0.55,
        cashCollected: amount,
        supplierPayments: amount * 0.9,
        shrinkagePercent: 0.20
      });

      alert('Operación registrada exitosamente.');
      document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
      renderDynamicMetrics();
    });
  }
}

function updateSimulatorValues() {
  renderProjectionChart();
  renderDynamicMetrics();
}

function renderProjectionChart() {
  const ctx = document.getElementById('projection-canvas');
  if (!ctx || typeof Chart === 'undefined') return;

  const projection = window.dataManager.generate30DayProjection(stressState);
  const labels = projection.map(p => `D${p.day}`);
  const balances = projection.map(p => Math.round(p.finalBalance / 1000)); // En miles ($k)
  const safetyLine = Array(30).fill(800); // $800k umbral

  if (projectionChartInstance) {
    projectionChartInstance.destroy();
  }

  projectionChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Saldo Caja Proyectado ($k MXN)',
          data: balances,
          borderColor: '#00d2ff',
          backgroundColor: 'rgba(0, 210, 255, 0.12)',
          borderWidth: 3,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: '#ffffff',
          pointBorderColor: '#00d2ff',
          pointRadius: 3
        },
        {
          label: 'Caja Mínima de Seguridad ($800k)',
          data: safetyLine,
          borderColor: '#ef4444',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: '#94a3b8', font: { size: 11 } }
        }
      },
      scales: {
        x: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: { color: '#64748b', font: { size: 10 } }
        },
        y: {
          grid: { color: 'rgba(255, 255, 255, 0.05)' },
          ticks: {
            color: '#64748b',
            callback: (val) => `$${val}k`
          }
        }
      }
    }
  });
}

/* ==========================================================================
   8. DYNAMIC METRICS & SEMAPHORES
   ========================================================================== */
function renderDynamicMetrics() {
  if (!window.dataManager) return;
  const kpis = window.dataManager.calculateKPIs(stressState);

  // Focus Timer metric
  const focusTimeDisplay = document.getElementById('focus-time-metric');
  if (focusTimeDisplay) {
    focusTimeDisplay.textContent = `${kpis.cashRunwayDays} Días`;
  }

  // Margin indicator
  const marginBadge = document.getElementById('kpi-margin-badge');
  if (marginBadge) {
    marginBadge.textContent = `$${kpis.unitGrossMargin.toFixed(2)}/L`;
  }
}

/* ==========================================================================
   9. THEME TOGGLE (DARK / LIGHT)
   ========================================================================== */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle-btn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      toggleBtn.innerHTML = `
        <i class="fa-solid ${isLight ? 'fa-moon' : 'fa-sun'} dock-theme-icon"></i>
        <span>${isLight ? 'Dark' : 'Light'}</span>
      `;
    });
  }
}
