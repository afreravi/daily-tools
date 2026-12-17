(function () {
  'use strict';

  // 2026 federal parameters (approximate; see the page disclaimer).
  var SS_WAGE_BASE = 184500;
  var SE_FACTOR = 0.9235;
  var STD_DEDUCTION = { single: 16100, married: 32200, hoh: 24150 };
  var ADDL_MED_THRESHOLD = { single: 200000, married: 250000, hoh: 200000 };
  var BRACKETS = {
    single: [[12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]],
    married: [[24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24], [512450, 0.32], [768700, 0.35], [Infinity, 0.37]],
    hoh: [[17700, 0.10], [67450, 0.12], [105700, 0.22], [201775, 0.24], [256225, 0.32], [640600, 0.35], [Infinity, 0.37]]
  };

  var STATES = [
    ['AL', 'Alabama', 5.0], ['AK', 'Alaska', 0], ['AZ', 'Arizona', 2.5], ['AR', 'Arkansas', 3.9],
    ['CA', 'California', 9.3], ['CO', 'Colorado', 4.4], ['CT', 'Connecticut', 6.99], ['DE', 'Delaware', 6.6],
    ['DC', 'District of Columbia', 8.5], ['FL', 'Florida', 0], ['GA', 'Georgia', 5.19], ['HI', 'Hawaii', 8.25],
    ['ID', 'Idaho', 5.3], ['IL', 'Illinois', 4.95], ['IN', 'Indiana', 3.0], ['IA', 'Iowa', 3.8],
    ['KS', 'Kansas', 5.2], ['KY', 'Kentucky', 4.0], ['LA', 'Louisiana', 3.0], ['ME', 'Maine', 7.15],
    ['MD', 'Maryland', 5.5], ['MA', 'Massachusetts', 5.0], ['MI', 'Michigan', 4.25], ['MN', 'Minnesota', 7.85],
    ['MS', 'Mississippi', 4.0], ['MO', 'Missouri', 4.7], ['MT', 'Montana', 5.9], ['NE', 'Nebraska', 5.2],
    ['NV', 'Nevada', 0], ['NH', 'New Hampshire', 0], ['NJ', 'New Jersey', 6.37], ['NM', 'New Mexico', 5.9],
    ['NY', 'New York', 6.0], ['NC', 'North Carolina', 3.99], ['ND', 'North Dakota', 2.5], ['OH', 'Ohio', 2.75],
    ['OK', 'Oklahoma', 4.75], ['OR', 'Oregon', 9.9], ['PA', 'Pennsylvania', 3.07], ['RI', 'Rhode Island', 5.99],
    ['SC', 'South Carolina', 6.2], ['SD', 'South Dakota', 0], ['TN', 'Tennessee', 0], ['TX', 'Texas', 0],
    ['UT', 'Utah', 4.55], ['VT', 'Vermont', 8.75], ['VA', 'Virginia', 5.75], ['WA', 'Washington', 0],
    ['WV', 'West Virginia', 4.82], ['WI', 'Wisconsin', 7.65], ['WY', 'Wyoming', 0]
  ];

  var COLORS = {
    se: '#4b0779',
    fed: '#8339c2',
    state: '#c09ce0',
    keep: '#166b63',
    grid: '#eae1f4',
    axis: '#b6a9c6'
  };

  var form = document.getElementById('tax-form');
  var els = {
    profit: document.getElementById('profit'),
    status: document.getElementById('status'),
    state: document.getElementById('state'),
    stateRate: document.getElementById('state-rate'),
    w2: document.getElementById('w2'),
    error: document.getElementById('error'),
    takeHome: document.getElementById('take-home'),
    takeHomeSub: document.getElementById('take-home-sub'),
    netEarnings: document.getElementById('net-earnings'),
    seTax: document.getElementById('se-tax'),
    ssPart: document.getElementById('ss-part'),
    medicarePart: document.getElementById('medicare-part'),
    fedTax: document.getElementById('fed-tax'),
    stateTax: document.getElementById('state-tax'),
    stateNote: document.getElementById('state-note'),
    totalTax: document.getElementById('total-tax'),
    effRate: document.getElementById('eff-rate'),
    quarterly: document.getElementById('quarterly'),
    monthly: document.getElementById('monthly'),
    legend: document.getElementById('split-legend')
  };

  var lastResult = null;

  function money(value) {
    var rounded = Math.round(value);
    return '$' + rounded.toLocaleString('en-US');
  }

  function bracketTax(taxable, status) {
    var rows = BRACKETS[status] || BRACKETS.single;
    var tax = 0;
    var lower = 0;
    for (var i = 0; i < rows.length; i++) {
      var upper = rows[i][0];
      var rate = rows[i][1];
      if (taxable > lower) {
        var slice = Math.min(taxable, upper) - lower;
        tax += slice * rate;
      }
      lower = upper;
      if (taxable <= upper) break;
    }
    return tax;
  }

  function compute(profit, status, stateRate, w2) {
    var netEarnings = profit * SE_FACTOR;
    var ssRoom = Math.max(0, SS_WAGE_BASE - w2);
    var ss = Math.min(netEarnings, ssRoom) * 0.124;
    var medicare = netEarnings * 0.029;
    var overThreshold = Math.max(0, netEarnings + w2 - ADDL_MED_THRESHOLD[status]);
    var surtax = overThreshold * 0.009;
    var seTax = ss + medicare + surtax;

    var halfSE = seTax / 2;
    var agi = Math.max(0, profit - halfSE);
    var taxableBeforeQbi = Math.max(0, agi - STD_DEDUCTION[status]);
    var qbiBase = Math.max(0, profit - halfSE);
    var qbi = Math.min(qbiBase * 0.2, taxableBeforeQbi * 0.2);
    var taxable = Math.max(0, taxableBeforeQbi - qbi);
    var fedTax = bracketTax(taxable, status);
    var stateTax = profit * (stateRate / 100);
    var totalTax = seTax + fedTax + stateTax;

    return {
      profit: profit,
      netEarnings: netEarnings,
      ss: ss,
      medicare: medicare,
      surtax: surtax,
      seTax: seTax,
      halfSE: halfSE,
      qbi: qbi,
      taxable: taxable,
      fedTax: fedTax,
      stateTax: stateTax,
      totalTax: totalTax,
      takeHome: Math.max(0, profit - totalTax),
      effectiveRate: profit > 0 ? (totalTax / profit) * 100 : 0
    };
  }

  function readInputs() {
    var profitRaw = els.profit.value.trim();
    var w2Raw = els.w2.value.trim();
    var rateRaw = els.stateRate.value.trim();

    if (profitRaw === '') {
      return { error: 'Enter your annual net profit — 0 is fine if you had a loss year.' };
    }
    var profit = Number(profitRaw);
    if (!isFinite(profit)) {
      return { error: 'Net profit must be a number.' };
    }
    if (profit < 0) {
      return { error: 'Net profit cannot be negative. Enter 0 for a loss year — no self-employment tax is due on a loss.' };
    }
    if (profit > 10000000) {
      return { error: 'Net profit above $10,000,000 is outside this calculator\u2019s range.' };
    }

    var w2 = w2Raw === '' ? 0 : Number(w2Raw);
    if (!isFinite(w2) || w2 < 0) {
      return { error: 'W-2 wages must be zero or a positive number.' };
    }
    if (w2 > 10000000) {
      return { error: 'W-2 wages above $10,000,000 are outside this calculator\u2019s range.' };
    }

    var rate = rateRaw === '' ? 0 : Number(rateRaw);
    if (!isFinite(rate) || rate < 0 || rate > 20) {
      return { error: 'State rate must be between 0% and 20%.' };
    }

    return { profit: profit, w2: w2, rate: rate, status: els.status.value };
  }

  function setText(el, value) {
    if (el) el.textContent = value;
  }

  function render(result) {
    setText(els.takeHome, money(result.takeHome));
    setText(els.takeHomeSub, 'From ' + money(result.profit) + ' profit — you keep ' +
      (result.profit > 0 ? (100 - result.effectiveRate).toFixed(1) : '0') + '% after tax.');
    setText(els.netEarnings, money(result.netEarnings));
    setText(els.seTax, money(result.seTax));
    setText(els.ssPart, money(result.ss));
    setText(els.medicarePart, money(result.medicare + result.surtax));
    setText(els.fedTax, money(result.fedTax));
    setText(els.stateTax, money(result.stateTax));
    setText(els.totalTax, money(result.totalTax));
    setText(els.effRate, result.effectiveRate.toFixed(1) + '%');
    setText(els.quarterly, money(result.totalTax / 4));
    setText(els.monthly, money(result.takeHome / 12));

    var stateName = els.state.options[els.state.selectedIndex] ? els.state.options[els.state.selectedIndex].text : '';
    setText(els.stateNote, stateName ? stateName.split(' (')[0].toLowerCase() : 'estimated');

    renderLegend(result);
    drawSplit(result);
    drawCurve(result);
  }

  function renderLegend(result) {
    if (!els.legend) return;
    var items = [
      ['Self-employment tax', COLORS.se],
      ['Federal income tax', COLORS.fed],
      ['State income tax', COLORS.state],
      ['Your take-home', COLORS.keep]
    ];
    els.legend.innerHTML = items.map(function (item) {
      return '<li><span class="swatch" style="background:' + item[1] + '"></span>' + item[0] + '</li>';
    }).join('');
  }

  function prepCanvas(canvas) {
    var ratio = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 520;
    var cssHeight = cssWidth * (240 / 520);
    canvas.width = Math.round(cssWidth * ratio);
    canvas.height = Math.round(cssHeight * ratio);
    var ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);
    return { ctx: ctx, w: cssWidth, h: cssHeight };
  }

  function drawSplit(result) {
    var canvas = document.getElementById('split-chart');
    if (!canvas || !canvas.getContext) return;
    var c = prepCanvas(canvas);
    var ctx = c.ctx;
    var padX = 4;
    var barY = 58;
    var barH = 62;
    var barW = c.w - padX * 2;

    ctx.fillStyle = '#5d5468';
    ctx.font = '600 12px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('How each dollar of profit is split', padX, 26);
    ctx.fillStyle = '#8b819a';
    ctx.font = '400 11px "IBM Plex Sans", sans-serif';
    ctx.fillText(money(result.profit) + ' net profit', padX, 43);

    if (result.profit <= 0) {
      ctx.fillStyle = COLORS.keep;
      ctx.fillRect(padX, barY, barW, barH);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 13px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No tax due on $0 profit', padX + barW / 2, barY + barH / 2 + 5);
      return;
    }

    var segments = [
      { value: result.seTax, color: COLORS.se },
      { value: result.fedTax, color: COLORS.fed },
      { value: result.stateTax, color: COLORS.state },
      { value: result.takeHome, color: COLORS.keep }
    ];
    var x = padX;
    var total = result.profit;
    segments.forEach(function (seg) {
      var w = (seg.value / total) * barW;
      if (w <= 0) return;
      ctx.fillStyle = seg.color;
      ctx.fillRect(x, barY, w, barH);
      if (w > 46) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(Math.round((seg.value / total) * 100) + '%', x + w / 2, barY + barH / 2 + 4);
      }
      x += w;
    });

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    ctx.strokeRect(padX, barY, barW, barH);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#5d5468';
    ctx.font = '400 11px "IBM Plex Mono", monospace';
    ctx.fillText('$0', padX, barY + barH + 20);
    ctx.textAlign = 'right';
    ctx.fillText(money(total), padX + barW, barY + barH + 20);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#166b63';
    ctx.font = '600 12px "IBM Plex Sans", sans-serif';
    ctx.fillText('Take-home ' + money(result.takeHome) + ' · tax ' + result.effectiveRate.toFixed(1) + '%', padX, barY + barH + 46);
  }

  function drawCurve(result) {
    var canvas = document.getElementById('curve-chart');
    if (!canvas || !canvas.getContext) return;
    var c = prepCanvas(canvas);
    var ctx = c.ctx;
    var left = 52;
    var right = 12;
    var top = 18;
    var bottom = 34;
    var plotW = c.w - left - right;
    var plotH = c.h - top - bottom;

    var maxProfit = Math.max(100000, result.profit * 2);
    var points = [];
    var steps = 40;
    for (var i = 0; i <= steps; i++) {
      var p = (maxProfit / steps) * i;
      var r = compute(p, els.status.value, Number(els.stateRate.value) || 0, Number(els.w2.value) || 0);
      points.push({ profit: p, keep: r.takeHome });
    }
    var maxKeep = Math.max(1000, points[points.length - 1].keep);

    ctx.strokeStyle = COLORS.grid;
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gy = top + (plotH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(left, gy);
      ctx.lineTo(left + plotW, gy);
      ctx.stroke();
    }

    ctx.beginPath();
    points.forEach(function (pt, idx) {
      var px = left + (pt.profit / maxProfit) * plotW;
      var py = top + plotH - (pt.keep / maxKeep) * plotH;
      if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = COLORS.keep;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.lineTo(left + plotW, top + plotH);
    ctx.lineTo(left, top + plotH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(22, 107, 99, 0.10)';
    ctx.fill();

    if (result.profit > 0 && result.profit <= maxProfit) {
      var cx = left + (result.profit / maxProfit) * plotW;
      var cy = top + plotH - (result.takeHome / maxKeep) * plotH;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.se;
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.fillStyle = '#8b819a';
    ctx.font = '400 10.5px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(money(maxKeep), left - 8, top + 4);
    ctx.fillText(money(maxKeep / 2), left - 8, top + plotH / 2 + 4);
    ctx.fillText('$0', left - 8, top + plotH + 4);

    ctx.textAlign = 'center';
    ctx.fillText('$0', left, c.h - 12);
    ctx.fillText(money(maxProfit), left + plotW, c.h - 12);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#5d5468';
    ctx.font = '400 11px "IBM Plex Sans", sans-serif';
    ctx.fillText('Annual profit →', left, c.h - 12 - 15);
  }

  function recalc(showErrors) {
    var input = readInputs();
    if (input.error) {
      if (showErrors) {
        els.error.textContent = input.error;
        els.error.hidden = false;
      }
      return;
    }
    els.error.hidden = true;
    els.error.textContent = '';
    lastResult = compute(input.profit, input.status, input.rate, input.w2);
    render(lastResult);
  }

  function fillStates() {
    els.state.innerHTML = STATES.map(function (s) {
      return '<option value="' + s[0] + '" data-rate="' + s[2] + '">' + s[1] + ' (' + s[0] + ')</option>';
    }).join('');
    els.state.value = 'CO';
    els.stateRate.value = '4.4';
  }

  function onStateChange() {
    var opt = els.state.options[els.state.selectedIndex];
    var rate = opt ? opt.getAttribute('data-rate') : '0';
    els.stateRate.value = rate === null ? '0' : rate;
    recalc(false);
  }

  fillStates();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    recalc(true);
  });
  els.state.addEventListener('change', onStateChange);
  [els.profit, els.stateRate, els.w2, els.status].forEach(function (el) {
    el.addEventListener('input', function () { recalc(false); });
    el.addEventListener('change', function () { recalc(false); });
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (lastResult) {
        drawSplit(lastResult);
        drawCurve(lastResult);
      }
    }, 150);
  });

  recalc(false);
})();
