
const pricing = {
  opus: { input: 15, output: 75 },
  sonnet: { input: 3, output: 15 },
};

const chartInstances = [];
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
const root = document.documentElement;
let currentCategory = 'all';
let currentSearch = '';
let sortDirection = {};

function safeStorageGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (error) {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    return null;
  }
}

function getSystemTheme() {
  return systemThemeQuery.matches ? 'dark' : 'light';
}

function getInitialTheme() {
  return safeStorageGet('theme') || getSystemTheme();
}

function updateThemeToggleIcon(theme) {
  const icon = document.getElementById('themeToggleIcon');
  if (icon) {
    icon.textContent = theme === 'dark' ? '☀️' : '🌓';
  }
}

function getThemeColors() {
  const styles = getComputedStyle(root);
  return {
    text: styles.getPropertyValue('--text').trim(),
    textSecondary: styles.getPropertyValue('--text-secondary').trim(),
    border: styles.getPropertyValue('--border').trim(),
    opusPrimary: styles.getPropertyValue('--opus-primary').trim(),
    opusSecondary: styles.getPropertyValue('--opus-secondary').trim(),
    sonnetPrimary: styles.getPropertyValue('--sonnet-primary').trim(),
    sonnetSecondary: styles.getPropertyValue('--sonnet-secondary').trim(),
    tooltipBg: root.getAttribute('data-theme') === 'dark' ? 'rgba(5, 8, 14, 0.95)' : 'rgba(14, 16, 20, 0.92)',
    tooltipBorder: root.getAttribute('data-theme') === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.12)',
  };
}

function applyChartTheme(chart, colors) {
  if (!chart || !chart.options) return;

  chart.options.plugins = chart.options.plugins || {};
  chart.options.plugins.legend = chart.options.plugins.legend || {};
  chart.options.plugins.legend.labels = chart.options.plugins.legend.labels || {};
  chart.options.plugins.legend.labels.color = colors.textSecondary;

  chart.options.plugins.tooltip = chart.options.plugins.tooltip || {};
  chart.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
  chart.options.plugins.tooltip.borderColor = colors.tooltipBorder;
  chart.options.plugins.tooltip.borderWidth = 1;
  chart.options.plugins.tooltip.titleColor = '#ffffff';
  chart.options.plugins.tooltip.bodyColor = '#ffffff';

  if (chart.options.scales?.r) {
    chart.options.scales.r.grid = chart.options.scales.r.grid || {};
    chart.options.scales.r.angleLines = chart.options.scales.r.angleLines || {};
    chart.options.scales.r.ticks = chart.options.scales.r.ticks || {};
    chart.options.scales.r.pointLabels = chart.options.scales.r.pointLabels || {};
    chart.options.scales.r.grid.color = colors.border;
    chart.options.scales.r.angleLines.color = colors.border;
    chart.options.scales.r.ticks.color = colors.textSecondary;
    chart.options.scales.r.pointLabels.color = colors.textSecondary;
  }

  if (chart.options.scales?.x) {
    chart.options.scales.x.grid = chart.options.scales.x.grid || {};
    chart.options.scales.x.ticks = chart.options.scales.x.ticks || {};
    chart.options.scales.x.title = chart.options.scales.x.title || {};
    chart.options.scales.x.grid.color = colors.border;
    chart.options.scales.x.ticks.color = colors.textSecondary;
    chart.options.scales.x.title.color = colors.textSecondary;
  }

  if (chart.options.scales?.y) {
    chart.options.scales.y.grid = chart.options.scales.y.grid || {};
    chart.options.scales.y.ticks = chart.options.scales.y.ticks || {};
    chart.options.scales.y.title = chart.options.scales.y.title || {};
    chart.options.scales.y.grid.color = colors.border;
    chart.options.scales.y.ticks.color = colors.textSecondary;
    chart.options.scales.y.title.color = colors.textSecondary;
  }

  chart.update('none');
}

function refreshAllChartThemes() {
  const colors = getThemeColors();
  Chart.defaults.color = colors.textSecondary;
  Chart.defaults.borderColor = colors.border;
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.font.size = 12;
  Chart.defaults.plugins.tooltip.backgroundColor = colors.tooltipBg;
  Chart.defaults.plugins.tooltip.borderColor = colors.tooltipBorder;
  Chart.defaults.plugins.tooltip.borderWidth = 1;
  Chart.defaults.plugins.tooltip.padding = 12;
  Chart.defaults.plugins.tooltip.cornerRadius = 10;
  Chart.defaults.plugins.legend.labels.color = colors.textSecondary;

  chartInstances.forEach(chart => applyChartTheme(chart, colors));
}

function applyTheme(theme, persist = false) {
  root.setAttribute('data-theme', theme);
  updateThemeToggleIcon(theme);
  if (persist) {
    safeStorageSet('theme', theme);
  }
  refreshAllChartThemes();
}

function toggleTheme() {
  const current = root.getAttribute('data-theme') || getInitialTheme();
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next, true);
}

window.toggleTheme = toggleTheme;

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function formatCountValue(el, value) {
  const decimals = Number(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';
  return `${prefix}${value.toFixed(decimals)}${suffix}`;
}

function animateCountUp(el, duration = 1200) {
  const target = Number(el.dataset.countTo || 0);
  const decimals = Number(el.dataset.decimals || 0);
  const prefix = el.dataset.prefix || '';
  const suffix = el.dataset.suffix || '';

  if (reducedMotionQuery.matches) {
    el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
    return;
  }

  const start = performance.now();
  const from = Number(el.dataset.countFrom || 0);

  const tick = now => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = from + (target - from) * eased;
    el.textContent = `${prefix}${value.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
    }
  };

  requestAnimationFrame(tick);
}

function observeCountUps() {
  const targets = document.querySelectorAll('.count-up');

  if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
    targets.forEach(el => animateCountUp(el, 1));
    return;
  }

  const countObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const items = entry.target.querySelectorAll('.count-up');
      items.forEach(el => {
        if (el.dataset.animated === 'true') return;
        el.dataset.animated = 'true';
        animateCountUp(el);
      });
      countObserver.unobserve(entry.target);
    });
  }, { threshold: 0.25, rootMargin: '0px 0px -10% 0px' });

  document.querySelectorAll('.hero-section, .quick-stats').forEach(section => countObserver.observe(section));
}

function animateDesignCards() {
  const cards = document.querySelectorAll('.design-card');

  if (reducedMotionQuery.matches || typeof IntersectionObserver === 'undefined') {
    cards.forEach(card => {
      card.querySelectorAll('.score-fill').forEach(bar => {
        bar.style.width = bar.style.width || '0%';
      });
    });
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const bars = entry.target.querySelectorAll('.score-fill');
      bars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0%';
        requestAnimationFrame(() => {
          bar.style.width = width;
        });
      });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.4 });

  cards.forEach(card => observer.observe(card));
}

function createCharts() {
  const colors = getThemeColors();

  const radarCtx = document.getElementById('radarChart').getContext('2d');
  const radarChart = new Chart(radarCtx, {
    type: 'radar',
    data: {
      labels: ['Raciocínio', 'Criatividade', 'Análise', 'Código', 'Velocidade', 'Precisão', 'Segurança'],
      datasets: [{
        label: 'Opus 4.8',
        data: [95, 92, 96, 90, 60, 94, 98],
        backgroundColor: 'rgba(178, 146, 106, 0.2)',
        borderColor: '#b2926a',
        borderWidth: 2,
        pointBackgroundColor: '#b2926a',
        pointBorderColor: '#fff',
        pointHoverRadius: 8,
        pointRadius: 5,
      }, {
        label: 'Sonnet 5',
        data: [88, 85, 90, 87, 95, 91, 96],
        backgroundColor: 'rgba(95, 125, 140, 0.2)',
        borderColor: '#5f7d8c',
        borderWidth: 2,
        pointBackgroundColor: '#5f7d8c',
        pointBorderColor: '#fff',
        pointHoverRadius: 8,
        pointRadius: 5,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      scales: {
        r: {
          beginAtZero: false,
          min: 50,
          max: 100,
          ticks: {
            stepSize: 10,
            backdropColor: 'transparent',
            color: colors.textSecondary,
          },
          grid: {
            color: colors.border,
          },
          angleLines: {
            color: colors.border,
          },
          pointLabels: {
            color: colors.textSecondary,
            font: {
              size: 11,
              weight: '600',
            },
          },
        }
      },
      plugins: {
        legend: { display: false },
      },
    }
  });

  const costCtx = document.getElementById('costChart').getContext('2d');
  const costChart = new Chart(costCtx, {
    type: 'bar',
    data: {
      labels: ['Entrada (1M tok)', 'Saída (1M tok)'],
      datasets: [{
        label: 'Opus 4.8',
        data: [15, 75],
        backgroundColor: ['rgba(178, 146, 106, 0.8)', 'rgba(178, 146, 106, 0.6)'],
        borderColor: '#b2926a',
        borderWidth: 2,
        borderRadius: 8,
      }, {
        label: 'Sonnet 5',
        data: [3, 15],
        backgroundColor: ['rgba(95, 125, 140, 0.8)', 'rgba(95, 125, 140, 0.6)'],
        borderColor: '#5f7d8c',
        borderWidth: 2,
        borderRadius: 8,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'US$', color: colors.textSecondary },
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
        x: {
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
        },
      },
    }
  });

  const barCtx = document.getElementById('barChart').getContext('2d');
  const barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Raciocínio\nLógico', 'Escrita\nCriativa', 'Análise\nCrítica', 'Geração de\nCódigo', 'Precisão\nFactual', 'Suporte\nMultilíngue'],
      datasets: [{
        label: 'Opus 4.8',
        data: [95, 92, 96, 90, 94, 98],
        backgroundColor: 'rgba(178, 146, 106, 0.8)',
        borderColor: '#b2926a',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }, {
        label: 'Sonnet 5',
        data: [88, 85, 90, 87, 91, 95],
        backgroundColor: 'rgba(95, 125, 140, 0.8)',
        borderColor: '#5f7d8c',
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      scales: {
        y: {
          beginAtZero: false,
          min: 70,
          max: 100,
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
        x: {
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.dataset.label}: ${context.parsed.y}%`;
            }
          }
        }
      },
    }
  });

  const speedCtx = document.getElementById('speedChart').getContext('2d');
  const speedChart = new Chart(speedCtx, {
    type: 'line',
    data: {
      labels: ['10', '50', '100', '200', '500', '1000', '2000'],
      datasets: [{
        label: 'Opus 4.8 (Latência ms)',
        data: [200, 400, 800, 1500, 3500, 6500, 12000],
        borderColor: '#b2926a',
        backgroundColor: 'rgba(178, 146, 106, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }, {
        label: 'Sonnet 5 (Latência ms)',
        data: [100, 200, 350, 600, 1200, 2200, 4000],
        borderColor: '#5f7d8c',
        backgroundColor: 'rgba(95, 125, 140, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Latência (ms)', color: colors.textSecondary },
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
        x: {
          title: { display: true, text: 'Tokens', color: colors.textSecondary },
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
        },
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
        },
      },
    }
  });

  const accuracyCtx = document.getElementById('accuracyChart').getContext('2d');
  const accuracyChart = new Chart(accuracyCtx, {
    type: 'doughnut',
    data: {
      labels: ['Opus 4.8 - Precisão', 'Opus 4.8 - Erro', 'Sonnet 5 - Precisão', 'Sonnet 5 - Erro'],
      datasets: [{
        data: [94, 6, 91, 9],
        backgroundColor: [
          'rgba(178, 146, 106, 0.8)',
          'rgba(178, 146, 106, 0.2)',
          'rgba(95, 125, 140, 0.8)',
          'rgba(95, 125, 140, 0.2)',
        ],
        borderColor: '#ffffff',
        borderWidth: 3,
        hoverOffset: 10,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            padding: 15,
            usePointStyle: true,
            color: colors.textSecondary,
          },
        },
        tooltip: {
          callbacks: {
            label(context) {
              return `${context.label}: ${context.parsed}%`;
            }
          }
        }
      },
    }
  });

  const cognitiveCtx = document.getElementById('cognitiveChart').getContext('2d');
  const cognitiveChart = new Chart(cognitiveCtx, {
    type: 'polarArea',
    data: {
      labels: ['Memória', 'Aprendizado', 'Adaptação', 'Raciocínio', 'Planejamento'],
      datasets: [{
        label: 'Opus 4.8',
        data: [9.5, 9.2, 8.8, 9.5, 9.0],
        backgroundColor: [
          'rgba(178, 146, 106, 0.7)',
          'rgba(178, 146, 106, 0.6)',
          'rgba(178, 146, 106, 0.5)',
          'rgba(178, 146, 106, 0.8)',
          'rgba(178, 146, 106, 0.65)',
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
      }, {
        label: 'Sonnet 5',
        data: [8.5, 8.2, 9.0, 8.7, 8.5],
        backgroundColor: [
          'rgba(95, 125, 140, 0.7)',
          'rgba(95, 125, 140, 0.6)',
          'rgba(95, 125, 140, 0.5)',
          'rgba(95, 125, 140, 0.8)',
          'rgba(95, 125, 140, 0.65)',
        ],
        borderColor: '#ffffff',
        borderWidth: 2,
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      animation: reducedMotionQuery.matches ? false : { duration: 900, easing: 'easeOutQuart' },
      scales: {
        r: {
          ticks: { color: colors.textSecondary },
          grid: { color: colors.border },
          angleLines: { color: colors.border },
          pointLabels: { color: colors.textSecondary },
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: {
            padding: 15,
            color: colors.textSecondary,
          },
        },
      },
    }
  });

  [radarChart, costChart, barChart, speedChart, accuracyChart, cognitiveChart].forEach(chart => chartInstances.push(chart));
  window.radarChart = radarChart;
  window.costChart = costChart;
  window.barChart = barChart;
  window.speedChart = speedChart;
  window.accuracyChart = accuracyChart;
  window.cognitiveChart = cognitiveChart;
  refreshAllChartThemes();
}

function updateCostChart(type) {
  if (!window.costChart) return;
  window.costChart.config.type = type;
  window.costChart.update();

  document.querySelectorAll('.chart-btn').forEach(btn => btn.classList.remove('active'));
  const clicked = typeof event !== 'undefined' ? event.target : null;
  if (clicked) {
    clicked.classList.add('active');
  } else {
    const activeButton = document.querySelector(`.chart-btn[onclick*="${type}"]`);
    if (activeButton) activeButton.classList.add('active');
  }
}

window.updateCostChart = updateCostChart;

function filterTable(category) {
  currentCategory = category;
  applyTableFilters();

  document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  const clicked = typeof event !== 'undefined' ? event.target : null;
  if (clicked) {
    clicked.classList.add('active');
  }
}

window.filterTable = filterTable;

function applyTableFilters() {
  const rows = document.querySelectorAll('#comparisonTable tbody tr');
  const query = currentSearch.trim().toLowerCase();

  rows.forEach(row => {
    const categoryMatch = currentCategory === 'all' || row.getAttribute('data-category') === currentCategory;
    const metricText = row.cells[0].textContent.toLowerCase();
    const searchMatch = !query || metricText.includes(query);
    row.style.display = categoryMatch && searchMatch ? '' : 'none';
  });
}

function sortTable(columnIndex) {
  const table = document.getElementById('comparisonTable');
  const tbody = table.querySelector('tbody');
  const rows = Array.from(tbody.querySelectorAll('tr'));

  sortDirection[columnIndex] = !sortDirection[columnIndex];
  const direction = sortDirection[columnIndex] ? 1 : -1;

  rows.sort((a, b) => {
    const aValue = a.cells[columnIndex].textContent.trim();
    const bValue = b.cells[columnIndex].textContent.trim();

    const aNum = parseFloat(aValue.replace(/[^0-9.-]/g, ''));
    const bNum = parseFloat(bValue.replace(/[^0-9.-]/g, ''));

    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) {
      return (aNum - bNum) * direction;
    }

    return aValue.localeCompare(bValue) * direction;
  });

  rows.forEach(row => tbody.appendChild(row));
  applyTableFilters();
}

window.sortTable = sortTable;

function updateCalculator() {
  const inputTokens = Number(document.getElementById('inputTokensNumber').value || 0);
  const outputTokens = Number(document.getElementById('outputTokensNumber').value || 0);
  const monthlyRequests = Number(document.getElementById('monthlyRequestsNumber').value || 0);

  const opusCost = ((inputTokens * pricing.opus.input) + (outputTokens * pricing.opus.output)) * monthlyRequests / 1000000;
  const sonnetCost = ((inputTokens * pricing.sonnet.input) + (outputTokens * pricing.sonnet.output)) * monthlyRequests / 1000000;
  const savings = Math.max(opusCost - sonnetCost, 0);
  const savingsPercent = opusCost > 0 ? (savings / opusCost) * 100 : 0;
  const maxCost = Math.max(opusCost, sonnetCost, 1);

  document.getElementById('opusCostValue').textContent = formatCurrency(opusCost);
  document.getElementById('sonnetCostValue').textContent = formatCurrency(sonnetCost);
  document.getElementById('opusCostSmall').textContent = formatCurrency(opusCost);
  document.getElementById('sonnetCostSmall').textContent = formatCurrency(sonnetCost);
  document.getElementById('savingsValue').textContent = formatCurrency(savings);
  document.getElementById('savingsPercent').textContent = `${savingsPercent.toFixed(1)}%`;
  document.getElementById('opusCostMeta').textContent = `${monthlyRequests.toLocaleString('pt-BR')} req./mês`;
  document.getElementById('sonnetCostMeta').textContent = `${monthlyRequests.toLocaleString('pt-BR')} req./mês`;
  document.getElementById('opusCostBar').style.width = `${(opusCost / maxCost) * 100}%`;
  document.getElementById('sonnetCostBar').style.width = `${(sonnetCost / maxCost) * 100}%`;
}

function bindSyncedInput(rangeId, numberId, callback) {
  const range = document.getElementById(rangeId);
  const number = document.getElementById(numberId);

  const syncFromRange = () => {
    number.value = range.value;
    callback();
  };

  const syncFromNumber = () => {
    const value = Math.max(Number(number.min), Math.min(Number(number.max), Number(number.value || number.min)));
    range.value = value;
    number.value = value;
    callback();
  };

  range.addEventListener('input', syncFromRange);
  number.addEventListener('input', syncFromNumber);
}

function escapeCsvValue(value) {
  const text = String(value ?? '');
  if (/[",\n;]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportComparisonCsv() {
  const table = document.getElementById('comparisonTable');
  const headers = Array.from(table.querySelectorAll('thead th')).map(th => th.textContent.replace('↕', '').trim());
  const rows = Array.from(table.querySelectorAll('tbody tr'));
  const csvRows = [headers.map(escapeCsvValue).join(',')];

  rows.forEach(row => {
    const values = Array.from(row.cells).map(cell => escapeCsvValue(cell.textContent.trim()));
    csvRows.push(values.join(','));
  });

  downloadFile('claude-comparacao.csv', csvRows.join('\n'), 'text/csv;charset=utf-8;');
}

function downloadDashboardData() {
  const table = document.getElementById('comparisonTable');
  const tableRows = Array.from(table.querySelectorAll('tbody tr')).map(row => ({
    categoria: row.getAttribute('data-category'),
    metrica: row.cells[0].textContent.trim(),
    opus: row.cells[1].textContent.trim(),
    sonnet: row.cells[2].textContent.trim(),
    diferenca: row.cells[3].textContent.trim(),
    vencedor: row.cells[4].textContent.trim(),
  }));

  const payload = {
    generatedAt: new Date().toISOString(),
    theme: root.getAttribute('data-theme'),
    pricing,
    charts: {
      radar: {
        labels: ['Raciocínio', 'Criatividade', 'Análise', 'Código', 'Velocidade', 'Precisão', 'Segurança'],
        opus: [95, 92, 96, 90, 60, 94, 98],
        sonnet: [88, 85, 90, 87, 95, 91, 96],
      },
      cost: {
        labels: ['Entrada (1M tok)', 'Saída (1M tok)'],
        opus: [15, 75],
        sonnet: [3, 15],
      },
      bar: {
        labels: ['Raciocínio', 'Escrita', 'Análise', 'Código', 'Precisão', 'Multilíngue'],
        opus: [95, 92, 96, 90, 94, 98],
        sonnet: [88, 85, 90, 87, 91, 95],
      },
      speed: {
        labels: ['10', '50', '100', '200', '500', '1000', '2000'],
        opus: [200, 400, 800, 1500, 3500, 6500, 12000],
        sonnet: [100, 200, 350, 600, 1200, 2200, 4000],
      },
      accuracy: {
        labels: ['Opus 4.8 - Precisão', 'Opus 4.8 - Erro', 'Sonnet 5 - Precisão', 'Sonnet 5 - Erro'],
        values: [94, 6, 91, 9],
      },
      cognitive: {
        labels: ['Memória', 'Aprendizado', 'Adaptação', 'Raciocínio', 'Planejamento'],
        opus: [9.5, 9.2, 8.8, 9.5, 9.0],
        sonnet: [8.5, 8.2, 9.0, 8.7, 8.5],
      },
    },
    table: tableRows,
  };

  downloadFile('claude-dashboard-dados.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8;');
}

function updateScrollUI() {
  const scrollBar = document.getElementById('scrollProgressBar');
  const backToTop = document.getElementById('backToTop');
  const doc = document.documentElement;
  const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
  const progress = (window.scrollY / maxScroll) * 100;

  if (scrollBar) scrollBar.style.width = `${Math.min(progress, 100)}%`;
  if (backToTop) backToTop.classList.toggle('is-visible', window.scrollY > 700);
}

function initEventListeners() {
  const tableSearch = document.getElementById('tableSearch');
  const exportCsvBtn = document.getElementById('exportCsvBtn');
  const exportDataBtn = document.getElementById('exportDataBtn');
  const backToTop = document.getElementById('backToTop');

  if (tableSearch) {
    tableSearch.addEventListener('input', event => {
      currentSearch = event.target.value;
      applyTableFilters();
    });
  }

  if (exportCsvBtn) {
    exportCsvBtn.addEventListener('click', exportComparisonCsv);
  }

  if (exportDataBtn) {
    exportDataBtn.addEventListener('click', downloadDashboardData);
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotionQuery.matches ? 'auto' : 'smooth' });
    });
  }

  bindSyncedInput('inputTokensRange', 'inputTokensNumber', updateCalculator);
  bindSyncedInput('outputTokensRange', 'outputTokensNumber', updateCalculator);
  bindSyncedInput('monthlyRequestsRange', 'monthlyRequestsNumber', updateCalculator);
  updateCalculator();
}

function initializeAnimations() {
  document.querySelectorAll('.chart-container').forEach((container, index) => {
    container.style.opacity = '0';
    container.style.transform = 'translateY(18px)';
    container.style.transition = 'opacity 0.55s ease, transform 0.55s ease';

    requestAnimationFrame(() => {
      setTimeout(() => {
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
      }, index * 120);
    });
  });
}

function setupThemeReaction() {
  const themeChangeHandler = () => {
    if (!safeStorageGet('theme')) {
      applyTheme(getSystemTheme(), false);
    }
  };

  if (typeof systemThemeQuery.addEventListener === 'function') {
    systemThemeQuery.addEventListener('change', themeChangeHandler);
  } else if (typeof systemThemeQuery.addListener === 'function') {
    systemThemeQuery.addListener(themeChangeHandler);
  }

  const themeObserver = new MutationObserver(() => {
    refreshAllChartThemes();
  });

  themeObserver.observe(root, {
    attributes: true,
    attributeFilter: ['data-theme'],
  });
}

function init() {
  const initialTheme = getInitialTheme();
  root.setAttribute('data-theme', initialTheme);
  updateThemeToggleIcon(initialTheme);

  createCharts();
  initEventListeners();
  observeCountUps();
  animateDesignCards();
  initializeAnimations();
  setupThemeReaction();
  updateScrollUI();

  console.log('🧠 Claude Dashboard · Opus 4.8 vs Sonnet 5 · Interactive Mode Active');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}

window.addEventListener('scroll', () => {
  requestAnimationFrame(updateScrollUI);
}, { passive: true });

window.addEventListener('resize', () => {
  requestAnimationFrame(updateScrollUI);
}, { passive: true });
