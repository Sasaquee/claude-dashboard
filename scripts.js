// scripts.js
// Theme Toggle
function toggleTheme() {
  const html = document.documentElement;
  const currentTheme = html.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
}

// Load saved theme
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);

// Chart.js Global Configuration
Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
Chart.defaults.font.family = "'Inter', sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(0, 0, 0, 0.8)';
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

// Radar Chart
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
    scales: {
      r: {
        beginAtZero: false,
        min: 50,
        max: 100,
        ticks: {
          stepSize: 10,
          backdropColor: 'transparent',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        angleLines: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        pointLabels: {
          font: {
            size: 11,
            weight: '600',
          },
        },
      }
    },
    plugins: {
      legend: {
        display: false,
      },
    },
  }
});

// Cost Chart
let costChartType = 'bar';
const costCtx = document.getElementById('costChart').getContext('2d');
const costChart = new Chart(costCtx, {
  type: costChartType,
  data: {
    labels: ['Input (1M tok)', 'Output (1M tok)'],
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
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'USD',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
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

function updateCostChart(type) {
  costChart.config.type = type;
  costChart.update();
  
  document.querySelectorAll('.chart-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
}

// Bar Chart - Detailed Metrics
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
    scales: {
      y: {
        beginAtZero: false,
        min: 70,
        max: 100,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.dataset.label + ': ' + context.parsed.y + '%';
          }
        }
      }
    },
  }
});

// Speed Chart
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
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Latência (ms)',
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Tokens',
        },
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

// Accuracy Chart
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
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          padding: 15,
          usePointStyle: true,
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            return context.label + ': ' + context.parsed + '%';
          }
        }
      }
    },
  }
});

// Cognitive Chart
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
    plugins: {
      legend: {
        display: true,
        position: 'bottom',
        labels: {
          padding: 15,
        },
      },
    },
  }
});

// Table Filtering
function filterTable(category) {
  const rows = document.querySelectorAll('#comparisonTable tbody tr');
  
  rows.forEach(row => {
    if (category === 'all') {
      row.style.display = '';
    } else {
      row.style.display = row.getAttribute('data-category') === category ? '' : 'none';
    }
  });
  
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  event.target.classList.add('active');
}

// Table Sorting
let sortDirection = {};
function sortTable(columnIndex) {
  const table = document.getElementById('comparisonTable');
  const tbody = table.querySelector('tbody');
  const rows = Array.from(tbody.querySelectorAll('tr'));
  
  sortDirection[columnIndex] = !sortDirection[columnIndex];
  const direction = sortDirection[columnIndex] ? 1 : -1;
  
  rows.sort((a, b) => {
    const aValue = a.cells[columnIndex].textContent.trim();
    const bValue = b.cells[columnIndex].textContent.trim();
    
    // Try numeric comparison
    const aNum = parseFloat(aValue.replace(/[^0-9.-]/g, ''));
    const bNum = parseFloat(bValue.replace(/[^0-9.-]/g, ''));
    
    if (!isNaN(aNum) && !isNaN(bNum)) {
      return (aNum - bNum) * direction;
    }
    
    return aValue.localeCompare(bValue) * direction;
  });
  
  rows.forEach(row => tbody.appendChild(row));
}

// Animate score bars on scroll
const observerOptions = {
  threshold: 0.5,
  rootMargin: '0px',
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const bars = entry.target.querySelectorAll('.score-fill');
      bars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0%';
        setTimeout(() => {
          bar.style.width = width;
        }, 200);
      });
    }
  });
}, observerOptions);

document.querySelectorAll('.design-card').forEach(card => {
  observer.observe(card);
});

// Initialize animations
document.addEventListener('DOMContentLoaded', () => {
  console.log('🧠 Claude Dashboard · Opus 4.8 vs Sonnet 5 · Interactive Mode Active');
  
  // Add hover effects to stat cards
  document.querySelectorAll('.stat-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-4px)';
    });
    
    card.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
    });
  });
  
  // Animate chart containers
  document.querySelectorAll('.chart-container').forEach((container, index) => {
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    container.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    
    setTimeout(() => {
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
    }, index * 150);
  });
});

// Update charts on theme change
const themeObserver = new MutationObserver(() => {
  const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text-secondary').trim();
  Chart.defaults.color = textColor;
  
  // Update all charts
  [radarChart, costChart, barChart, speedChart, accuracyChart, cognitiveChart].forEach(chart => {
    chart.update();
  });
});

themeObserver.observe(document.documentElement, {
  attributes: true,
  attributeFilter: ['data-theme'],
});
