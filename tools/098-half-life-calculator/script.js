(function () {
  'use strict';

  var UNIT_LABEL = {
    '1': 's',
    '60': 'min',
    '3600': 'h',
    '86400': 'd',
    '31557600': 'yr'
  };

  var decayForm = document.getElementById('decay-form');
  var reverseForm = document.getElementById('reverse-form');
  var errorBox = document.getElementById('error-box');
  var revError = document.getElementById('rev-error');
  var revResult = document.getElementById('rev-result');
  var tableBody = document.getElementById('table-body');
  var canvas = document.getElementById('decay-chart');
  var lastState = null;

  function num(id) {
    var el = document.getElementById(id);
    return el.value.trim() === '' ? NaN : Number(el.value);
  }

  function fmt(value) {
    if (!isFinite(value)) return '—';
    var abs = Math.abs(value);
    if (abs === 0) return '0';
    if (abs >= 1e7 || abs < 1e-4) return value.toExponential(4).replace('e+', '×10^');
    return Number(value.toPrecision(4)).toLocaleString('en-US', { maximumFractionDigits: 6 });
  }

  function fmtTime(seconds, unitSeconds) {
    return fmt(seconds / unitSeconds);
  }

  function showError(box, message) {
    box.textContent = message;
    box.hidden = false;
  }

  function clearError(box) {
    box.textContent = '';
    box.hidden = true;
  }

  function compute() {
    clearError(errorBox);
    var initial = num('initial');
    var halfLife = num('halfLife');
    var elapsed = num('elapsed');
    var hlUnit = Number(document.getElementById('halfLifeUnit').value);
    var elUnit = Number(document.getElementById('elapsedUnit').value);

    if (!isFinite(initial) || !isFinite(halfLife) || !isFinite(elapsed)) {
      showError(errorBox, 'Please fill in all three fields with numbers. Blank fields cannot be calculated.');
      return null;
    }
    if (initial <= 0) {
      showError(errorBox, 'Starting amount must be greater than zero.');
      return null;
    }
    if (halfLife <= 0) {
      showError(errorBox, 'Half-life must be greater than zero.');
      return null;
    }
    if (elapsed < 0) {
      showError(errorBox, 'Elapsed time cannot be negative. Use 0 to see the starting amount.');
      return null;
    }

    var halfLifeSec = halfLife * hlUnit;
    var elapsedSec = elapsed * elUnit;
    var halfLives = elapsedSec / halfLifeSec;
    var remaining = initial * Math.pow(0.5, halfLives);
    var percent = (remaining / initial) * 100;
    var lambda = Math.LN2 / halfLife;
    var meanLife = halfLife / Math.LN2;

    document.getElementById('out-remaining').textContent = fmt(remaining);
    document.getElementById('out-percent').textContent = fmt(percent) + '%';
    document.getElementById('out-halflives').textContent = fmt(halfLives);
    document.getElementById('out-lambda').textContent = fmt(lambda) + ' per ' + unitName(hlUnit);
    var unitShort = UNIT_LABEL[String(elUnit)];
    document.getElementById('out-formula').textContent =
      'N(t) = ' + fmt(initial) + ' × 0.5^(' + fmt(elapsed) + ' ' + unitShort + ' ÷ ' +
      fmt(halfLifeSec / elUnit) + ' ' + unitShort + ') = ' + fmt(remaining) +
      ' · mean lifetime ' + fmt(meanLife) + ' ' + unitName(hlUnit) + 's · ' +
      fmt(percent) + '% of the original amount remains.';

    buildTable(initial, halfLifeSec, elapsedSec, elUnit);
    var state = {
      initial: initial,
      halfLifeSec: halfLifeSec,
      elapsedSec: elapsedSec,
      unitSec: elUnit,
      remaining: remaining
    };
    drawChart(state);
    return state;
  }

  function unitName(unitSeconds) {
    switch (unitSeconds) {
      case 1: return 'second';
      case 60: return 'minute';
      case 3600: return 'hour';
      case 86400: return 'day';
      default: return 'year';
    }
  }

  function buildTable(initial, halfLifeSec, elapsedSec, elUnit) {
    var rows = [];
    var closest = Math.round(elapsedSec / halfLifeSec);
    for (var n = 0; n <= 10; n++) {
      var left = initial * Math.pow(0.5, n);
      var current = n === closest ? ' class="is-current"' : '';
      rows.push(
        '<tr' + current + '><td>' + n + '</td><td>' + fmtTime(n * halfLifeSec, elUnit) + ' ' + UNIT_LABEL[String(elUnit)] +
        '</td><td>' + fmt(left) + '</td><td>' + fmt((left / initial) * 100) + '%</td></tr>'
      );
    }
    tableBody.innerHTML = rows.join('');
  }

  function drawChart(state) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var cssW = canvas.clientWidth || 720;
    var cssH = 320;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    var pad = { l: 62, r: 18, t: 18, b: 40 };
    var plotW = cssW - pad.l - pad.r;
    var plotH = cssH - pad.t - pad.b;
    var tMax = Math.max(state.halfLifeSec * 3, state.elapsedSec * 1.15, state.halfLifeSec * 0.5);
    var yMax = state.initial * 1.05;

    function px(t) { return pad.l + (t / tMax) * plotW; }
    function py(v) { return pad.t + plotH - (v / yMax) * plotH; }

    ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.strokeStyle = '#e6d8f3';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#6b5f77';

    var i, value;
    for (i = 0; i <= 4; i++) {
      value = (yMax / 4) * i;
      var gy = py(value);
      ctx.beginPath();
      ctx.moveTo(pad.l, gy);
      ctx.lineTo(pad.l + plotW, gy);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(fmt(value), pad.l - 8, gy);
    }

    for (i = 0; i <= 4; i++) {
      var t = (tMax / 4) * i;
      var gx = px(t);
      ctx.beginPath();
      ctx.moveTo(gx, pad.t);
      ctx.lineTo(gx, pad.t + plotH);
      ctx.strokeStyle = i === 0 ? '#b79ad1' : '#f0e7f8';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#6b5f77';
      ctx.fillText(fmt(t / state.unitSec), gx, pad.t + plotH + 8);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5b5165';
    ctx.fillText('Time (' + UNIT_LABEL[String(state.unitSec)] + ')', pad.l + plotW / 2, cssH - 14);

    var gradient = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
    gradient.addColorStop(0, 'rgba(96, 8, 156, 0.16)');
    gradient.addColorStop(1, 'rgba(96, 8, 156, 0.01)');

    var steps = 220;
    ctx.beginPath();
    ctx.moveTo(px(0), py(state.initial));
    for (i = 1; i <= steps; i++) {
      var tt = (tMax / steps) * i;
      ctx.lineTo(px(tt), py(state.initial * Math.pow(0.5, tt / state.halfLifeSec)));
    }
    ctx.lineTo(px(tMax), py(0));
    ctx.lineTo(px(0), py(0));
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    for (i = 0; i <= steps; i++) {
      var st = (tMax / steps) * i;
      var sv = state.initial * Math.pow(0.5, st / state.halfLifeSec);
      if (i === 0) { ctx.moveTo(px(st), py(sv)); } else { ctx.lineTo(px(st), py(sv)); }
    }
    ctx.strokeStyle = '#60089c';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.fillStyle = '#7b2bb5';
    for (i = 1; i * state.halfLifeSec <= tMax; i++) {
      var mt = i * state.halfLifeSec;
      ctx.beginPath();
      ctx.arc(px(mt), py(state.initial * Math.pow(0.5, i)), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.elapsedSec <= tMax) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#4a0673';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(px(state.elapsedSec), pad.t);
      ctx.lineTo(px(state.elapsedSec), pad.t + plotH);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(px(state.elapsedSec), py(state.remaining), 5, 0, Math.PI * 2);
      ctx.fillStyle = '#4a0673';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function computeReverse() {
    clearError(revError);
    revResult.hidden = true;
    var start = num('rev-initial');
    var end = num('rev-final');
    var span = num('rev-time');
    var unit = Number(document.getElementById('rev-unit').value);

    if (!isFinite(start) || !isFinite(end) || !isFinite(span)) {
      showError(revError, 'Enter both readings and the time between them.');
      return;
    }
    if (start <= 0 || end <= 0) {
      showError(revError, 'Both readings must be greater than zero.');
      return;
    }
    if (end >= start) {
      showError(revError, 'The later reading must be smaller than the initial reading for decay to have occurred.');
      return;
    }
    if (span <= 0) {
      showError(revError, 'Time between readings must be greater than zero.');
      return;
    }

    var halfLives = Math.log(start / end) / Math.LN2;
    var halfLife = span / halfLives;
    var lambda = Math.LN2 / halfLife;

    revResult.innerHTML =
      'Half-life: <strong>' + fmt(halfLife) + ' ' + unitName(unit) + 's</strong><br>' +
      'That is ' + fmt(halfLives) + ' half-lives across ' + fmt(span) + ' ' + unitName(unit) + 's, ' +
      'with a decay constant of ' + fmt(lambda) + ' per ' + unitName(unit) + '.<br>' +
      '<span class="small text-muted">Solved with t½ = t × ln(2) ÷ ln(N₀ ÷ N).</span>';
    revResult.hidden = false;
  }

  decayForm.addEventListener('submit', function (event) {
    event.preventDefault();
    lastState = compute();
  });

  ['halfLifeUnit', 'elapsedUnit'].forEach(function (id) {
    document.getElementById(id).addEventListener('change', function () {
      if (!errorBox.hidden || !lastState) return;
      decayForm.dispatchEvent(new Event('submit', { cancelable: true }));
    });
  });

  document.getElementById('reset-btn').addEventListener('click', function () {
    document.getElementById('initial').value = '500';
    document.getElementById('halfLife').value = '5730';
    document.getElementById('halfLifeUnit').value = '31557600';
    document.getElementById('elapsed').value = '10000';
    document.getElementById('elapsedUnit').value = '31557600';
    decayForm.dispatchEvent(new Event('submit', { cancelable: true }));
  });

  reverseForm.addEventListener('submit', function (event) {
    event.preventDefault();
    computeReverse();
  });

  var resizeTimer;
  window.addEventListener('resize', function () {
    if (!lastState) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { drawChart(lastState); }, 150);
  });

  decayForm.dispatchEvent(new Event('submit', { cancelable: true }));
})();
