(function () {
  'use strict';

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STORAGE_KEY = 'bucks2bar.data.v1';
  const SAMPLE = {
    income: [4200, 4200, 4350, 4200, 4500, 4800, 4200, 4200, 4600, 4200, 4200, 5200],
    expense: [3100, 2900, 3300, 3000, 3400, 3800, 3500, 3100, 3200, 3000, 3600, 4400]
  };

  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
  const usdWhole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  const body = document.getElementById('data-body');
  let data = load();
  let chart = null;

  function emptyData() {
    return { income: Array(12).fill(0), expense: Array(12).fill(0) };
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.income.length === 12 && saved.expense.length === 12) {
        return {
          income: saved.income.map(toAmount),
          expense: saved.expense.map(toAmount)
        };
      }
    } catch (e) { /* fall through to defaults */ }
    return emptyData();
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch (e) { /* storage unavailable */ }
  }

  function toAmount(value) {
    const n = parseFloat(value);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function buildRows() {
    body.innerHTML = '';
    MONTHS.forEach((month, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML =
        '<th scope="row" class="fw-normal">' + month + '</th>' +
        '<td>' + inputGroup('income', i, month + ' income') + '</td>' +
        '<td>' + inputGroup('expense', i, month + ' expenses') + '</td>';
      body.appendChild(tr);
    });
  }

  function inputGroup(type, index, label) {
    return '<div class="input-group input-group-sm">' +
      '<span class="input-group-text">$</span>' +
      '<input type="number" min="0" step="0.01" inputmode="decimal" class="form-control" ' +
      'placeholder="0.00" data-type="' + type + '" data-index="' + index + '" aria-label="' + label + ' in USD">' +
      '</div>';
  }

  function fillInputs() {
    body.querySelectorAll('input').forEach((input) => {
      const value = data[input.dataset.type][Number(input.dataset.index)];
      input.value = value ? value : '';
    });
  }

  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  function updateTotals() {
    const income = sum(data.income);
    const expense = sum(data.expense);
    const net = income - expense;
    document.getElementById('total-income').textContent = usd.format(income);
    document.getElementById('total-expense').textContent = usd.format(expense);
    document.getElementById('sum-income').textContent = usd.format(income);
    document.getElementById('sum-expense').textContent = usd.format(expense);
    const netEl = document.getElementById('sum-net');
    netEl.textContent = usd.format(net);
    netEl.className = 'fw-bold ' + (net >= 0 ? 'text-success' : 'text-danger');
  }

  function renderChart() {
    updateTotals();
    if (chart) {
      chart.data.datasets[0].data = data.income.slice();
      chart.data.datasets[1].data = data.expense.slice();
      chart.update();
      return;
    }
    chart = new Chart(document.getElementById('bar-chart'), {
      type: 'bar',
      data: {
        labels: MONTHS,
        datasets: [
          { label: 'Income', data: data.income.slice(), backgroundColor: 'rgba(25, 135, 84, 0.8)' },
          { label: 'Expenses', data: data.expense.slice(), backgroundColor: 'rgba(220, 53, 69, 0.8)' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: 'Amount (USD)' },
            ticks: { callback: (v) => usdWhole.format(v) }
          }
        },
        plugins: {
          legend: { position: 'top' },
          tooltip: {
            callbacks: {
              label: (ctx) => ctx.dataset.label + ': ' + usd.format(ctx.parsed.y)
            }
          }
        }
      }
    });
  }

  body.addEventListener('input', (e) => {
    const input = e.target;
    if (!input.dataset.type) return;
    data[input.dataset.type][Number(input.dataset.index)] = toAmount(input.value);
    save();
    updateTotals();
  });

  document.getElementById('sample-btn').addEventListener('click', () => {
    data = { income: SAMPLE.income.slice(), expense: SAMPLE.expense.slice() };
    save();
    fillInputs();
    updateTotals();
  });

  document.getElementById('clear-btn').addEventListener('click', () => {
    data = emptyData();
    save();
    fillInputs();
    updateTotals();
  });

  const usernameForm = document.getElementById('username-form');
  const usernameInput = document.getElementById('username');
  const usernameFeedback = document.getElementById('username-feedback');

  function usernameError(value) {
    const problems = [];
    if (value.length < 5) problems.push('be at least 5 characters long');
    if (!/[A-Z]/.test(value)) problems.push('contain an uppercase letter');
    if (!/\d/.test(value)) problems.push('contain a number');
    if (!/[^A-Za-z0-9]/.test(value)) problems.push('contain a special character');
    return problems.length ? 'Username must ' + problems.join(', ') + '.' : '';
  }

  function showUsernameFeedback(error) {
    usernameInput.classList.toggle('is-invalid', Boolean(error));
    usernameInput.classList.toggle('is-valid', !error);
    usernameFeedback.className = 'mt-1 ' + (error ? 'text-danger' : 'text-success');
    usernameFeedback.textContent = error || 'Username accepted.';
  }

  usernameForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showUsernameFeedback(usernameError(usernameInput.value));
  });

  usernameInput.addEventListener('input', () => {
    if (usernameInput.classList.contains('is-invalid') || usernameInput.classList.contains('is-valid')) {
      showUsernameFeedback(usernameError(usernameInput.value));
    }
  });

  document.getElementById('download-btn').addEventListener('click', () => {
    if (!chart) return;
    // Canvas is transparent by default; draw onto a white background so the PNG is readable anywhere.
    const src = chart.canvas;
    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(src, 0, 0);
    const link = document.createElement('a');
    link.download = 'bucks2bar-chart.png';
    link.href = out.toDataURL('image/png');
    link.click();
  });

  document.getElementById('chart-tab').addEventListener('shown.bs.tab', renderChart);

  buildRows();
  fillInputs();
  updateTotals();
})();
