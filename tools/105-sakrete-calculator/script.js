(function () {
  'use strict';

  // Published coverage of Sakrete concrete mixes, in cubic feet per bag.
  var YIELDS = { '80': 0.60, '60': 0.45, '50': 0.375, '40': 0.30 };
  var BAG_SIZES = ['80', '60', '50', '40'];
  var QUARTS_PER_LB = 0.0375; // ~3 quarts for an 80 lb bag
  var CU_FT_PER_CU_YD = 27;
  var CU_FT_PER_M3 = 35.3147;
  var SQ_FT_PER_INCH_DEPTH = 12; // sq ft covered by 1 cu ft at 1 in thick
  var IN3_PER_FT3 = 1728;

  var form = document.getElementById('pour-form');
  var projectType = document.getElementById('project-type');
  var groupSlab = document.getElementById('group-slab');
  var groupPost = document.getElementById('group-post');
  var bagSize = document.getElementById('bag-size');
  var errorBox = document.getElementById('error-box');
  var body = document.getElementById('bag-table-body');
  var canvas = document.getElementById('bag-chart');

  var out = {
    total: document.getElementById('bag-total'),
    sub: document.getElementById('bag-sub'),
    volume: document.getElementById('out-volume'),
    yards: document.getElementById('out-yards'),
    weight: document.getElementById('out-weight'),
    water: document.getElementById('out-water'),
    cost: document.getElementById('out-cost'),
    metric: document.getElementById('out-metric'),
    badge: document.getElementById('ticket-size')
  };

  var lastResult = null;

  function format(value, digits) {
    return Number(value).toLocaleString('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    });
  }

  function readNumber(id, label, min, max) {
    var field = document.getElementById(id);
    var raw = field.value.trim();
    var value = Number(raw);
    if (raw === '' || !isFinite(value)) {
      throw new Error('Enter a number for ' + label + '.');
    }
    if (value <= 0) {
      throw new Error(label + ' must be greater than zero.');
    }
    if (value < min) {
      throw new Error(label + ' looks too small — the minimum is ' + min + '.');
    }
    if (value > max) {
      throw new Error(label + ' looks too large — the maximum is ' + max + '.');
    }
    return value;
  }

  function readWaste() {
    var field = document.getElementById('waste');
    var raw = field.value.trim();
    var value = raw === '' ? 0 : Number(raw);
    if (!isFinite(value) || value < 0 || value > 50) {
      throw new Error('Waste allowance must be between 0% and 50%.');
    }
    return value;
  }

  function readPrice() {
    var field = document.getElementById('price');
    var raw = field.value.trim();
    var value = raw === '' ? 0 : Number(raw);
    if (!isFinite(value) || value < 0) {
      throw new Error('Price per bag must be zero or more.');
    }
    if (value > 200) {
      throw new Error('Price per bag above $200 seems wrong — check the entry.');
    }
    return value;
  }

  function cylinderVolumeFt3(diameterIn, depthIn, count) {
    var radius = diameterIn / 2;
    return Math.PI * radius * radius * depthIn * count / IN3_PER_FT3;
  }

  function calculate() {
    var mode = projectType.value;
    var shape;
    var summary;

    if (mode === 'post') {
      var diameter = readNumber('hole-diameter', 'Hole diameter', 3, 48);
      var depth = readNumber('hole-depth', 'Hole depth', 6, 120);
      var holes = Math.round(readNumber('hole-count', 'Number of holes', 1, 200));
      shape = cylinderVolumeFt3(diameter, depth, holes);
      summary = holes + (holes === 1 ? ' hole' : ' holes') + ', ' + diameter + ' in wide × ' + depth + ' in deep';
    } else {
      var length = readNumber('length', 'Length', 0.1, 500);
      var width = readNumber('width', 'Width', 0.1, 500);
      var depthIn = readNumber('thickness', 'Thickness', 1, 36);
      shape = length * width * (depthIn / 12);
      summary = length + ' × ' + width + ' ft pour, ' + depthIn + ' in thick';
    }

    var waste = readWaste();
    var price = readPrice();
    var size = bagSize.value;
    var volume = shape * (1 + waste / 100);

    return {
      mode: mode,
      summary: summary,
      shape: shape,
      waste: waste,
      volume: volume,
      size: size,
      price: price,
      bags: Math.ceil(volume / YIELDS[size] - 1e-9),
      bySize: BAG_SIZES.map(function (key) {
        return {
          size: key,
          bags: Math.ceil(volume / YIELDS[key] - 1e-9),
          yield: YIELDS[key],
          weight: Math.ceil(volume / YIELDS[key] - 1e-9) * Number(key)
        };
      })
    };
  }

  function render(result) {
    var weight = result.bags * Number(result.size);
    var quarts = weight * QUARTS_PER_LB;

    out.total.textContent = format(result.bags, 0);
    out.sub.textContent = 'for ' + result.summary + (result.waste > 0 ? ' (+' + result.waste + '% waste)' : '');
    out.volume.textContent = format(result.volume, 1) + ' cu ft';
    out.yards.textContent = format(result.volume / CU_FT_PER_CU_YD, 2) + ' cu yd';
    out.weight.textContent = format(weight, 0) + ' lb';
    out.water.textContent = quarts >= 4
      ? format(quarts / 4, 1) + ' gal'
      : format(quarts, 1) + ' qt';
    out.cost.textContent = '$' + format(result.bags * result.price, 2);
    out.metric.textContent = format(result.volume / CU_FT_PER_M3, 2) + ' m³';
    out.badge.textContent = result.size + ' lb mix';

    body.textContent = '';
    result.bySize.forEach(function (row) {
      var tr = document.createElement('tr');
      if (row.size === result.size) { tr.className = 'is-selected'; }
      var label = row.size + ' lb';
      var cells = [
        label,
        format(row.yield, 3) + ' cu ft',
        format(row.bags, 0),
        format(row.weight, 0) + ' lb'
      ];
      cells.forEach(function (text, index) {
        var cell = document.createElement('td');
        if (index === 0) { cell.setAttribute('scope', 'row'); }
        cell.textContent = text;
        tr.appendChild(cell);
      });
      body.appendChild(tr);
    });

    drawChart(result);
  }

  function drawChart(result) {
    var ratio = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 320;
    var cssHeight = 200;
    canvas.width = Math.round(cssWidth * ratio);
    canvas.height = Math.round(cssHeight * ratio);

    var ctx = canvas.getContext('2d');
    if (!ctx) { return; }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var padLeft = 52;
    var padRight = 46;
    var padTop = 14;
    var padBottom = 26;
    var plotWidth = Math.max(cssWidth - padLeft - padRight, 40);
    var barHeight = 22;
    var gap = (cssHeight - padTop - padBottom - barHeight * result.bySize.length) / (result.bySize.length - 1);
    var max = result.bySize.reduce(function (top, row) { return Math.max(top, row.bags); }, 1);

    ctx.font = '600 11px "Public Sans", system-ui, sans-serif';
    ctx.textBaseline = 'middle';

    ctx.strokeStyle = '#e4d9f0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop - 4);
    ctx.lineTo(padLeft, cssHeight - padBottom + 4);
    ctx.stroke();

    result.bySize.forEach(function (row, index) {
      var y = padTop + index * (barHeight + gap);
      var width = Math.max((row.bags / max) * plotWidth, 3);
      var selected = row.size === result.size;

      ctx.fillStyle = selected ? '#60089c' : '#c9a4e6';
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(padLeft + 1, y, width, barHeight, 6);
      } else {
        ctx.rect(padLeft + 1, y, width, barHeight);
      }
      ctx.fill();

      ctx.fillStyle = '#5c5367';
      ctx.textAlign = 'right';
      ctx.fillText(row.size + ' lb', padLeft - 8, y + barHeight / 2);

      ctx.fillStyle = selected ? '#2b0446' : '#5c5367';
      ctx.textAlign = 'left';
      ctx.fillText(String(row.bags), padLeft + width + 8, y + barHeight / 2);
    });

    ctx.fillStyle = '#5c5367';
    ctx.font = '400 10px "Public Sans", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Bags needed for ' + format(result.volume, 1) + ' cu ft of finished concrete', padLeft, cssHeight - 8);
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  function update() {
    clearError();
    var result;
    try {
      result = calculate();
    } catch (error) {
      showError(error.message);
      return;
    }
    lastResult = result;
    render(result);
  }

  function toggleShape() {
    var isPost = projectType.value === 'post';
    groupSlab.classList.toggle('is-hidden', isPost);
    groupPost.classList.toggle('is-hidden', !isPost);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    update();
  });

  projectType.addEventListener('change', function () {
    toggleShape();
    update();
  });

  bagSize.addEventListener('change', update);

  form.addEventListener('input', function (event) {
    if (event.target !== projectType && event.target !== bagSize) {
      clearError();
    }
  });

  form.addEventListener('reset', function () {
    clearError();
    window.setTimeout(function () {
      toggleShape();
      update();
    }, 0);
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (lastResult) { drawChart(lastResult); }
    }, 120);
  });

  toggleShape();
  update();
})();
