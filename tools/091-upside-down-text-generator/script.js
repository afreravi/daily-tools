(function () {
  'use strict';

  var UPSIDE_DOWN = {
    a: '\u0250', b: 'q', c: '\u0254', d: 'p', e: '\u01DD', f: '\u025F',
    g: '\u0183', h: '\u0265', i: '\u1D09', j: '\u027E', k: '\u029E', l: 'l',
    m: '\u026F', n: 'u', o: 'o', p: 'd', q: 'b', r: '\u0279', s: 's',
    t: '\u0287', u: 'n', v: '\u028C', w: '\u028D', x: 'x', y: '\u028E',
    z: 'z',
    A: '\u2200', B: '\u15FA', C: '\u0186', D: '\u15E1', E: '\u018E', F: '\u2132',
    G: '\u2141', H: 'H', I: 'I', J: '\u017F', K: '\u029E', L: '\u02E5',
    M: 'W', N: 'N', O: 'O', P: '\u0500', Q: '\u00D2', R: '\u1D1A', S: 'S',
    T: '\u2534', U: '\u2229', V: '\u039B', W: 'M', X: 'X', Y: '\u2144', Z: 'Z',
    '0': '0', '1': '\u0196', '2': '\u1105', '3': '\u0190', '4': '\u3123',
    '5': '\u03DB', '6': '9', '7': '\u3125', '8': '8', '9': '6',
    '.': '\u02D9', ',': "'", '?': '\u00BF', '!': '\u00A1', '"': '\u201E',
    "'": ',', '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{',
    '<': '>', '>': '<', '&': '\u214B', '_': '\u203E', ';': '\u061B'
  };

  var MIRROR = {
    b: 'd', d: 'b', p: 'q', q: 'p',
    '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{',
    '<': '>', '>': '<', '/': '\\', '\\': '/',
    'C': '\u0186', 'D': '\u15E1', 'E': '\u018E', 'F': '\u2132', 'G': '\u2141',
    'J': '\u017F', 'L': '\u02E5', 'P': '\u0500', 'R': '\u1D1A', 'S': '\u01A7',
    'Z': '\u01B7', '&': '\u214B'
  };

  var MODE_LABELS = { flip: 'Upside down', mirror: 'Mirror', reverse: 'Reverse only' };
  var MAX_LENGTH = 5000;
  var SAMPLE = 'Good morning, world! Flip me 180 degrees.';

  var input = document.getElementById('input-text');
  var output = document.getElementById('output-text');
  var status = document.getElementById('status');
  var modeTag = document.getElementById('mode-tag');
  var charCount = document.getElementById('char-count');
  var copyBtn = document.getElementById('copy-btn');
  var downloadBtn = document.getElementById('download-btn');
  var clearBtn = document.getElementById('clear-btn');
  var exampleBtn = document.getElementById('example-btn');
  var statTotal = document.getElementById('stat-total');
  var statFlipped = document.getElementById('stat-flipped');
  var statKept = document.getElementById('stat-kept');
  var canvas = document.getElementById('coverage-chart');

  var currentMode = 'flip';
  var lastResult = '';

  function getMode() {
    var checked = document.querySelector('input[name="mode"]:checked');
    return checked ? checked.value : 'flip';
  }

  function transform(text, mode) {
    var chars = Array.from(text);
    var flipped = 0;
    var kept = 0;
    var out = [];

    for (var i = 0; i < chars.length; i += 1) {
      var ch = chars[i];
      var mapped = null;

      if (mode === 'reverse') {
        out.push(ch);
        if (/\s/.test(ch)) { kept += 1; } else { flipped += 1; }
        continue;
      }

      if (mode === 'flip') {
        if (Object.prototype.hasOwnProperty.call(UPSIDE_DOWN, ch)) {
          mapped = UPSIDE_DOWN[ch];
        }
      } else if (Object.prototype.hasOwnProperty.call(MIRROR, ch)) {
        mapped = MIRROR[ch];
      }

      if (mapped !== null) {
        out.push(mapped);
        flipped += 1;
      } else {
        out.push(ch);
        kept += 1;
      }
    }

    if (mode === 'flip' || mode === 'reverse') {
      out.reverse();
    }

    return { text: out.join(''), flipped: flipped, kept: kept, total: chars.length };
  }

  function setStatus(message, isError) {
    status.textContent = message || '';
    status.classList.toggle('is-error', Boolean(isError));
  }

  function drawChart(ratio) {
    if (!canvas || !canvas.getContext) { return; }
    var ctx = canvas.getContext('2d');
    var size = 180;
    var dpr = window.devicePixelRatio || 1;
    if (canvas.width !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;
    var radius = 66;
    var thickness = 22;
    var start = -Math.PI / 2;

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle = '#efe4fa';
    ctx.lineWidth = thickness;
    ctx.stroke();

    if (ratio > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, start, start + Math.PI * 2 * ratio);
      ctx.strokeStyle = '#60089c';
      ctx.lineWidth = thickness;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    ctx.fillStyle = '#2c0449';
    ctx.font = '600 26px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Math.round(ratio * 100) + '%', cx, cy - 6);
    ctx.fillStyle = '#5a4f66';
    ctx.font = '500 11px "Inter", sans-serif';
    ctx.fillText('converted', cx, cy + 16);
  }

  function render() {
    var raw = input.value;
    var text = raw.slice(0, MAX_LENGTH);
    if (raw.length > MAX_LENGTH) {
      input.value = text;
      setStatus('Text is capped at 5,000 characters — the rest was trimmed.', true);
    }

    charCount.textContent = String(text.length);
    modeTag.textContent = MODE_LABELS[currentMode];

    if (text.trim() === '') {
      lastResult = '';
      output.textContent = 'Your flipped text will appear here.';
      output.classList.add('is-placeholder');
      copyBtn.disabled = true;
      downloadBtn.disabled = true;
      statTotal.textContent = '0';
      statFlipped.textContent = '0';
      statKept.textContent = '0';
      drawChart(0);
      if (raw.length <= MAX_LENGTH) { setStatus('', false); }
      return;
    }

    var result = transform(text, currentMode);
    lastResult = result.text;
    output.textContent = result.text;
    output.classList.remove('is-placeholder');
    copyBtn.disabled = false;
    downloadBtn.disabled = false;

    statTotal.textContent = String(result.total);
    statFlipped.textContent = String(result.flipped);
    statKept.textContent = String(result.kept);
    var ratio = result.total ? result.flipped / result.total : 0;
    drawChart(ratio);
    if (raw.length <= MAX_LENGTH) { setStatus('', false); }
  }

  function copyResult() {
    if (!lastResult) { return; }
    var done = function () { setStatus('Copied to your clipboard.', false); };
    var fail = function () {
      setStatus('Copy failed — select the result and press Ctrl/Cmd + C.', true);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastResult).then(done, fail);
      return;
    }

    var helper = document.createElement('textarea');
    helper.value = lastResult;
    helper.setAttribute('readonly', 'readonly');
    helper.style.position = 'absolute';
    helper.style.left = '-9999px';
    document.body.appendChild(helper);
    helper.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(helper);
    if (ok) { done(); } else { fail(); }
  }

  function downloadResult() {
    if (!lastResult) { return; }
    var blob = new Blob([lastResult], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'upside-down-text.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus('Download started.', false);
  }

  input.addEventListener('input', render);

  Array.prototype.forEach.call(document.querySelectorAll('input[name="mode"]'), function (radio) {
    radio.addEventListener('change', function () {
      currentMode = getMode();
      render();
    });
  });

  copyBtn.addEventListener('click', copyResult);
  downloadBtn.addEventListener('click', downloadResult);
  clearBtn.addEventListener('click', function () {
    input.value = '';
    render();
    input.focus();
  });
  exampleBtn.addEventListener('click', function () {
    input.value = SAMPLE;
    render();
    input.focus();
  });

  window.addEventListener('resize', function () {
    var text = input.value;
    if (text.trim() === '') { return; }
    var result = transform(text, currentMode);
    drawChart(result.total ? result.flipped / result.total : 0);
  });

  render();
})();
