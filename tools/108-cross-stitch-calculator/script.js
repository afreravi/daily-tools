(function () {
  'use strict';

  var SKEIN_YARDS = 8;
  var CM_PER_INCH = 2.54;
  var TABLE_COUNTS = [11, 14, 16, 18, 20, 22, 25, 28, 32];

  var el = function (id) { return document.getElementById(id); };

  var inputs = {
    w: el('stitches-w'),
    h: el('stitches-h'),
    count: el('fabric-count'),
    custom: el('custom-count'),
    customWrap: el('custom-count-wrap'),
    overTwo: el('over-two'),
    allowance: el('allowance'),
    strands: el('strands')
  };

  var out = {
    design: el('out-design'),
    designCm: el('out-design-cm'),
    cut: el('out-cut'),
    cutCm: el('out-cut-cm'),
    stitches: el('out-stitches'),
    floss: el('out-floss'),
    flossYd: el('out-floss-yd'),
    error: el('error-box'),
    rows: el('fabric-rows'),
    canvas: el('skein-chart')
  };

  function numberField(input, fallback) {
    var raw = String(input.value).trim();
    if (raw === '') return fallback;
    var n = parseFloat(raw);
    return Number.isFinite(n) ? n : fallback;
  }

  function rawCount() {
    var v = inputs.count.value;
    return v === 'custom' ? numberField(inputs.custom, NaN) : parseFloat(v);
  }

  function effectiveCount() {
    var c = rawCount();
    if (!Number.isFinite(c) || c <= 0) return NaN;
    return inputs.overTwo.checked ? c / 2 : c;
  }

  function fmt(n, digits) {
    return n.toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function stitchesPerSkein(count, strands) {
    // One cross uses two stitch-lengths of floss per strand; a skein is 8 yards.
    return Math.floor((SKEIN_YARDS * 36 * count) / (2 * strands));
  }

  function readInputs() {
    var w = numberField(inputs.w, NaN);
    var h = numberField(inputs.h, NaN);
    var allowance = numberField(inputs.allowance, 3);
    var strands = parseInt(inputs.strands.value, 10) || 2;
    var count = effectiveCount();
    var errors = [];

    if (!Number.isFinite(w) || !Number.isFinite(h)) {
      errors.push('Enter a stitch width and height from the chart.');
    } else if (w < 1 || h < 1) {
      errors.push('Stitch counts must be at least 1.');
    } else if (w > 3000 || h > 3000) {
      errors.push('Stitch counts above 3,000 per side are outside this calculator\u2019s range.');
    }

    if (!Number.isFinite(count) || count <= 0) {
      errors.push('Enter a fabric count between 5 and 50 stitches per inch.');
    } else if (count < 2.5 || count > 50) {
      errors.push('Fabric count must be between 5 and 50 stitches per inch (2.5 to 50 after the over-2 rule).');
    }

    if (!Number.isFinite(allowance) || allowance < 0) {
      errors.push('Margin must be zero or a positive number of inches.');
    } else if (allowance > 24) {
      errors.push('Margins above 24 inches per side are unrealistic for cross stitch.');
    }

    if (errors.length) return { ok: false, errors: errors };

    return { ok: true, w: w, h: h, count: count, allowance: allowance, strands: strands };
  }

  function compute(d) {
    var designW = d.w / d.count;
    var designH = d.h / d.count;
    var totalStitches = d.w * d.h;
    var perSkein = stitchesPerSkein(d.count, d.strands);
    var skeins = Math.max(1, Math.ceil(totalStitches / Math.max(1, perSkein)));
    var flossYards = (totalStitches * 2 * d.strands) / (d.count * 36);

    return {
      designW: designW,
      designH: designH,
      cutW: designW + d.allowance * 2,
      cutH: designH + d.allowance * 2,
      totalStitches: totalStitches,
      perSkein: perSkein,
      skeins: skeins,
      flossYards: flossYards
    };
  }

  function showError(messages) {
    if (!messages || !messages.length) {
      out.error.classList.add('d-none');
      out.error.textContent = '';
      return;
    }
    out.error.textContent = messages.join(' ');
    out.error.classList.remove('d-none');
  }

  function clearResults() {
    ['design', 'designCm', 'cut', 'cutCm', 'stitches', 'floss', 'flossYd'].forEach(function (key) {
      out[key].textContent = '\u2014';
    });
    out.rows.innerHTML = '';
    drawChart(null);
  }

  function renderTable(d) {
    var html = TABLE_COUNTS.map(function (count) {
      var effective = inputs.overTwo.checked ? count / 2 : count;
      var perSkein = stitchesPerSkein(effective, d.strands);
      var skeins = Math.max(1, Math.ceil((d.w * d.h) / Math.max(1, perSkein)));
      var finishW = d.w / effective;
      var finishH = d.h / effective;
      var active = Math.abs(effective - d.count) < 0.001 ? ' class="is-current"' : '';
      return '<tr' + active + '>' +
        '<th scope="row">' + count + ' ct</th>' +
        '<td>' + fmt(finishW, 2) + ' &times; ' + fmt(finishH, 2) + ' in</td>' +
        '<td>' + fmt(finishW + d.allowance * 2, 2) + ' &times; ' + fmt(finishH + d.allowance * 2, 2) + ' in</td>' +
        '<td>' + skeins + '</td>' +
        '</tr>';
    }).join('');
    out.rows.innerHTML = html;
  }

  function drawChart(d) {
    var canvas = out.canvas;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 640;
    var cssHeight = 260;

    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var padLeft = 42;
    var padBottom = 30;
    var padTop = 14;
    var chartW = cssWidth - padLeft - 12;
    var chartH = cssHeight - padBottom - padTop;

    var totalStitches = d ? d.w * d.h : 0;
    var series = [];
    for (var i = 1; i <= 6; i += 1) {
      var value = 0;
      if (d) {
        var perSkein = stitchesPerSkein(d.count, i);
        value = Math.max(1, Math.ceil(totalStitches / Math.max(1, perSkein)));
      }
      series.push({ strands: i, value: value });
    }

    var max = series.reduce(function (m, s) { return Math.max(m, s.value); }, 0);
    if (max <= 0) max = 1;
    var step = Math.max(1, Math.ceil(max / 4));
    var axisMax = step * 4;

    ctx.strokeStyle = '#e2d8ee';
    ctx.lineWidth = 1;
    ctx.font = '11px Karla, sans-serif';
    ctx.fillStyle = '#7b7488';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (var t = 0; t <= 4; t += 1) {
      var y = padTop + chartH - (chartH * t) / 4;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + chartW, y);
      ctx.stroke();
      ctx.fillText(String(step * t), padLeft - 8, y);
    }

    var slot = chartW / series.length;
    var barW = Math.min(46, slot * 0.55);

    series.forEach(function (s, idx) {
      var x = padLeft + slot * idx + (slot - barW) / 2;
      var barH = axisMax ? (s.value / axisMax) * chartH : 0;
      var y = padTop + chartH - barH;
      var active = d && s.strands === d.strands;
      var gradient = ctx.createLinearGradient(0, y, 0, padTop + chartH);
      if (active) {
        gradient.addColorStop(0, '#60089c');
        gradient.addColorStop(1, '#8b3fc4');
      } else {
        gradient.addColorStop(0, '#c9a9e6');
        gradient.addColorStop(1, '#e8dbf6');
      }
      ctx.fillStyle = gradient;
      var radius = Math.min(6, barW / 2);
      ctx.beginPath();
      ctx.moveTo(x, padTop + chartH);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
      ctx.lineTo(x + barW - radius, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
      ctx.lineTo(x + barW, padTop + chartH);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = active ? '#3f0570' : '#565064';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.font = '600 12px Karla, sans-serif';
      if (d) ctx.fillText(String(s.value), x + barW / 2, y - 5);

      ctx.fillStyle = '#565064';
      ctx.font = '11px Karla, sans-serif';
      ctx.textBaseline = 'top';
      ctx.fillText(s.strands === 1 ? '1 strand' : s.strands + ' strands', x + barW / 2, padTop + chartH + 9);
    });

    ctx.strokeStyle = '#cfc4dc';
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop + chartH);
    ctx.lineTo(padLeft + chartW, padTop + chartH);
    ctx.stroke();
  }

  function render() {
    var data = readInputs();
    if (!data.ok) {
      showError(data.errors);
      clearResults();
      return;
    }
    showError(null);

    var r = compute(data);
    out.design.textContent = fmt(r.designW, 2) + ' \u00d7 ' + fmt(r.designH, 2) + ' in';
    out.designCm.textContent = fmt(r.designW * CM_PER_INCH, 1) + ' \u00d7 ' + fmt(r.designH * CM_PER_INCH, 1) + ' cm';
    out.cut.textContent = fmt(r.cutW, 2) + ' \u00d7 ' + fmt(r.cutH, 2) + ' in';
    out.cutCm.textContent = fmt(r.cutW * CM_PER_INCH, 1) + ' \u00d7 ' + fmt(r.cutH * CM_PER_INCH, 1) + ' cm';
    out.stitches.textContent = fmt(r.totalStitches, 0);
    out.floss.textContent = r.skeins + (r.skeins === 1 ? ' skein' : ' skeins');
    out.flossYd.textContent = fmt(r.flossYards, 0) + ' yd of ' + data.strands +
      (data.strands === 1 ? ' strand' : ' strands') + ' \u00b7 about ' + fmt(r.perSkein, 0) + ' stitches per skein';

    renderTable(data);
    drawChart(data);
  }

  function syncCustomVisibility() {
    var isCustom = inputs.count.value === 'custom';
    inputs.customWrap.classList.toggle('d-none', !isCustom);
    if (isCustom) inputs.custom.focus();
  }

  function reset() {
    inputs.w.value = 120;
    inputs.h.value = 90;
    inputs.count.value = '14';
    inputs.custom.value = 14;
    inputs.overTwo.checked = false;
    inputs.allowance.value = 3;
    inputs.strands.value = '2';
    syncCustomVisibility();
    render();
  }

  ['input', 'change'].forEach(function (evt) {
    document.getElementById('calc-form').addEventListener(evt, function (event) {
      if (event.target === inputs.count) syncCustomVisibility();
      render();
    });
  });

  el('reset-btn').addEventListener('click', reset);
  el('print-btn').addEventListener('click', function () { window.print(); });

  window.addEventListener('resize', function () {
    var data = readInputs();
    drawChart(data.ok ? data : null);
  });

  syncCustomVisibility();
  render();
})();
