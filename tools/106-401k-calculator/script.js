(function () {
  'use strict';

  var DEFERRAL_LIMIT = 23500;

  var fields = {
    currentAge: 'current-age',
    retirementAge: 'retirement-age',
    currentBalance: 'current-balance',
    salary: 'salary',
    deferral: 'deferral',
    matchRate: 'match-rate',
    matchCap: 'match-cap',
    returnRate: 'return-rate',
    salaryGrowth: 'salary-growth',
    inflation: 'inflation'
  };

  var inputs = {};
  Object.keys(fields).forEach(function (key) {
    inputs[key] = document.getElementById(fields[key]);
  });

  var limitBox = document.getElementById('respect-limit');
  var errorBox = document.getElementById('form-error');
  var form = document.getElementById('retirement-form');
  var resetBtn = document.getElementById('reset-btn');
  var milestoneBody = document.getElementById('milestone-body');
  var canvas = document.getElementById('growth-chart');
  var ctx = canvas.getContext('2d');

  var out = {
    balance: document.getElementById('out-balance'),
    today: document.getElementById('out-today'),
    employee: document.getElementById('out-employee'),
    employer: document.getElementById('out-employer'),
    growth: document.getElementById('out-growth'),
    income: document.getElementById('out-income')
  };

  var money = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0
  });

  function fmt(value) {
    return money.format(Math.round(value));
  }

  function compact(value) {
    var abs = Math.abs(value);
    if (abs >= 1000000) return '$' + (value / 1000000).toFixed(abs >= 10000000 ? 0 : 1) + 'M';
    if (abs >= 1000) return '$' + Math.round(value / 1000) + 'k';
    return '$' + Math.round(value);
  }

  function read(key) {
    var raw = inputs[key].value.trim();
    if (raw === '') return NaN;
    return Number(raw);
  }

  function validate(values) {
    var checks = [
      [values.currentAge >= 16 && values.currentAge <= 90, 'Enter a current age between 16 and 90.'],
      [values.retirementAge >= 17 && values.retirementAge <= 100, 'Enter a retirement age between 17 and 100.'],
      [values.retirementAge > values.currentAge, 'Retirement age must be higher than your current age.'],
      [values.currentBalance >= 0 && values.currentBalance <= 100000000, 'Current balance must be zero or a positive number.'],
      [values.salary >= 0 && values.salary <= 100000000, 'Salary must be zero or a positive number.'],
      [values.deferral >= 0 && values.deferral <= 100, 'Your contribution rate must be between 0% and 100%.'],
      [values.matchRate >= 0 && values.matchRate <= 200, 'Employer match must be between 0% and 200%.'],
      [values.matchCap >= 0 && values.matchCap <= 100, 'The match cap must be between 0% and 100% of pay.'],
      [values.returnRate >= -10 && values.returnRate <= 20, 'Annual return should be between -10% and 20%.'],
      [values.salaryGrowth >= 0 && values.salaryGrowth <= 15, 'Salary growth should be between 0% and 15%.'],
      [values.inflation >= 0 && values.inflation <= 15, 'Inflation should be between 0% and 15%.']
    ];

    for (var i = 0; i < checks.length; i++) {
      if (!checks[i][0]) return checks[i][1];
    }
    return '';
  }

  function project(values) {
    var years = Math.round(values.retirementAge - values.currentAge);
    var balance = values.currentBalance;
    var salary = values.salary;
    var deferralRate = values.deferral / 100;
    var matchRate = values.matchRate / 100;
    var matchCap = values.matchCap / 100;
    var growth = values.returnRate / 100;
    var raise = values.salaryGrowth / 100;
    var totalEmployee = 0;
    var totalEmployer = 0;
    var series = [{ age: values.currentAge, balance: balance, paid: values.currentBalance }];
    var milestones = [];

    for (var y = 1; y <= years; y++) {
      var employee = salary * deferralRate;
      if (limitBox.checked && employee > DEFERRAL_LIMIT) employee = DEFERRAL_LIMIT;
      var employer = salary * matchRate * Math.min(deferralRate, matchCap);

      totalEmployee += employee;
      totalEmployer += employer;
      balance = balance * (1 + growth) + employee + employer;

      var age = values.currentAge + y;
      series.push({ age: age, balance: balance, paid: values.currentBalance + totalEmployee + totalEmployer });

      if (y % 5 === 0 || y === years) {
        milestones.push({
          age: age,
          balance: balance,
          paid: values.currentBalance + totalEmployee + totalEmployer
        });
      }

      salary = salary * (1 + raise);
    }

    var paidIn = totalEmployee + totalEmployer;
    return {
      years: years,
      balance: balance,
      employee: totalEmployee,
      employer: totalEmployer,
      paidIn: paidIn,
      growth: balance - values.currentBalance - paidIn,
      today: balance / Math.pow(1 + values.inflation / 100, years),
      monthlyIncome: balance * 0.04 / 12,
      series: series,
      milestones: milestones
    };
  }

  function renderMilestones(result) {
    var rows = result.milestones.map(function (m) {
      return '<tr><td>' + m.age + '</td><td>' + fmt(m.balance) + '</td><td>' +
        fmt(m.paid) + '</td><td>' + fmt(m.balance - m.paid) + '</td></tr>';
    });
    milestoneBody.innerHTML = rows.join('');
  }

  function drawChart(series) {
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 640;
    var cssHeight = Math.max(220, Math.min(320, Math.round(cssWidth * 0.46)));
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.height = cssHeight + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var pad = { top: 14, right: 12, bottom: 26, left: 52 };
    var plotW = cssWidth - pad.left - pad.right;
    var plotH = cssHeight - pad.top - pad.bottom;
    if (plotW <= 10 || plotH <= 10) return;

    var maxValue = 0;
    series.forEach(function (p) {
      if (p.balance > maxValue) maxValue = p.balance;
      if (p.paid > maxValue) maxValue = p.paid;
    });
    if (maxValue <= 0) maxValue = 1;

    function x(i) {
      return pad.left + (series.length === 1 ? plotW / 2 : (i / (series.length - 1)) * plotW);
    }
    function y(v) {
      return pad.top + plotH - (v / maxValue) * plotH;
    }

    ctx.strokeStyle = '#ece0f7';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#6f6579';
    ctx.font = '11px Karla, sans-serif';
    ctx.textAlign = 'right';
    for (var g = 0; g <= 4; g++) {
      var value = (maxValue / 4) * g;
      var gy = y(value);
      ctx.beginPath();
      ctx.moveTo(pad.left, gy);
      ctx.lineTo(pad.left + plotW, gy);
      ctx.stroke();
      ctx.fillText(compact(value), pad.left - 8, gy + 4);
    }

    function lineFor(key, stroke, fill) {
      ctx.beginPath();
      series.forEach(function (p, i) {
        var px = x(i);
        var py = y(p[key]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      if (fill) {
        ctx.lineTo(x(series.length - 1), pad.top + plotH);
        ctx.lineTo(x(0), pad.top + plotH);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
      ctx.beginPath();
      series.forEach(function (p, i) {
        var px = x(i);
        var py = y(p[key]);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    lineFor('paid', '#c9a3e6', 'rgba(201, 163, 230, 0.28)');
    lineFor('balance', '#60089c', 'rgba(96, 8, 156, 0.12)');

    ctx.fillStyle = '#6f6579';
    ctx.textAlign = 'center';
    var ticks = Math.min(6, series.length);
    for (var t = 0; t < ticks; t++) {
      var idx = Math.round((t / (ticks - 1 || 1)) * (series.length - 1));
      ctx.fillText(series[idx].age, x(idx), cssHeight - 8);
    }
  }

  var lastSeries = null;

  function update() {
    var values = {};
    Object.keys(inputs).forEach(function (key) {
      values[key] = read(key);
    });

    var invalid = Object.keys(values).filter(function (key) {
      return isNaN(values[key]);
    });

    if (invalid.length) {
      errorBox.textContent = 'Please fill in every field with a number.';
      return;
    }

    var problem = validate(values);
    if (problem) {
      errorBox.textContent = problem;
      return;
    }

    errorBox.textContent = '';
    var result = project(values);

    out.balance.textContent = fmt(result.balance);
    out.today.textContent = '\u2248 ' + fmt(result.today) + " in today's dollars";
    out.employee.textContent = fmt(result.employee);
    out.employer.textContent = fmt(result.employer);
    out.growth.textContent = fmt(result.growth);
    out.income.textContent = fmt(result.monthlyIncome);

    renderMilestones(result);
    lastSeries = result.series;
    drawChart(result.series);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    update();
  });

  Object.keys(inputs).forEach(function (key) {
    inputs[key].addEventListener('input', update);
    inputs[key].addEventListener('change', update);
  });

  limitBox.addEventListener('change', update);

  resetBtn.addEventListener('click', function () {
    form.reset();
    errorBox.textContent = '';
    update();
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (lastSeries) drawChart(lastSeries);
    }, 150);
  });

  update();
})();
