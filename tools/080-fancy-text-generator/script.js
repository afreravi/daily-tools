(function () {
  'use strict';

  var MAX_LEN = 280;

  function buildMap(upperBase, lowerBase, digitBase, upperHoles, lowerHoles) {
    var map = {};
    var i, code;
    for (i = 0; i < 26; i++) {
      code = upperHoles && upperHoles[i] ? upperHoles[i] : (upperBase ? upperBase + i : null);
      if (code) map[String.fromCharCode(65 + i)] = String.fromCodePoint(code);
      code = lowerHoles && lowerHoles[i] ? lowerHoles[i] : (lowerBase ? lowerBase + i : null);
      if (code) map[String.fromCharCode(97 + i)] = String.fromCodePoint(code);
    }
    if (digitBase) {
      for (i = 0; i < 10; i++) map[String(i)] = String.fromCodePoint(digitBase + i);
    }
    return map;
  }

  function manualMap(pairs) {
    var map = {};
    for (var k in pairs) {
      if (Object.prototype.hasOwnProperty.call(pairs, k)) map[k] = pairs[k];
    }
    return map;
  }

  var SMALL_CAPS = (function () {
    var lower = {
      a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ',
      k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ',
      u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
    };
    var map = manualMap(lower);
    for (var k in lower) {
      if (Object.prototype.hasOwnProperty.call(lower, k)) map[k.toUpperCase()] = lower[k];
    }
    return map;
  })();

  var CIRCLED = (function () {
    var map = {};
    for (var i = 0; i < 26; i++) {
      map[String.fromCharCode(65 + i)] = String.fromCodePoint(0x24b6 + i);
      map[String.fromCharCode(97 + i)] = String.fromCodePoint(0x24d0 + i);
    }
    map['0'] = '\u24EA';
    for (var d = 1; d <= 9; d++) map[String(d)] = String.fromCodePoint(0x2460 + d - 1);
    return map;
  })();

  var SQUARED = (function () {
    var map = {};
    for (var i = 0; i < 26; i++) {
      map[String.fromCharCode(65 + i)] = String.fromCodePoint(0x1f130 + i);
      map[String.fromCharCode(97 + i)] = String.fromCodePoint(0x1f130 + i);
    }
    return map;
  })();

  var FULLWIDTH = (function () {
    var map = {};
    for (var i = 0; i < 26; i++) {
      map[String.fromCharCode(65 + i)] = String.fromCodePoint(0xff21 + i);
      map[String.fromCharCode(97 + i)] = String.fromCodePoint(0xff41 + i);
    }
    for (var d = 0; d < 10; d++) map[String(d)] = String.fromCodePoint(0xff10 + d);
    return map;
  })();

  var STYLES = [
    { name: 'Bold', map: buildMap(0x1d400, 0x1d41a, 0x1d7ce) },
    { name: 'Italic', map: buildMap(0x1d434, 0x1d44e, null) },
    { name: 'Bold italic', map: buildMap(0x1d468, 0x1d482, null) },
    { name: 'Sans bold', map: buildMap(0x1d5d4, 0x1d5ee, 0x1d7ec) },
    { name: 'Script', map: buildMap(0x1d49c, 0x1d4b6, null,
      { 1: 0x212c, 4: 0x2130, 5: 0x2131, 7: 0x210b, 8: 0x2110, 11: 0x2112, 12: 0x2133, 17: 0x211b },
      { 4: 0x212f, 6: 0x210a, 14: 0x2134 }) },
    { name: 'Bold script', map: buildMap(0x1d4d0, 0x1d4ea, null) },
    { name: 'Fraktur', map: buildMap(0x1d504, 0x1d51e, null,
      { 2: 0x212d, 7: 0x210c, 8: 0x2111, 17: 0x211c, 25: 0x2128 }) },
    { name: 'Bold fraktur', map: buildMap(0x1d56c, 0x1d586, null) },
    { name: 'Double-struck', map: buildMap(0x1d538, 0x1d552, 0x1d7d8,
      { 2: 0x2102, 7: 0x210d, 13: 0x2115, 15: 0x2119, 16: 0x211a, 17: 0x211d, 25: 0x2124 }) },
    { name: 'Monospace', map: buildMap(0x1d670, 0x1d68a, 0x1d7f6) },
    { name: 'Circled', map: CIRCLED },
    { name: 'Squared', map: SQUARED },
    { name: 'Small caps', map: SMALL_CAPS },
    { name: 'Fullwidth', map: FULLWIDTH }
  ];

  var input = document.getElementById('plainText');
  var preview = document.getElementById('preview');
  var statusEl = document.getElementById('status');
  var errorBox = document.getElementById('errorBox');
  var picker = document.getElementById('stylePicker');
  var stylesBody = document.getElementById('stylesBody');
  var chart = document.getElementById('coverageChart');
  var chartSummary = document.getElementById('chartSummary');
  var copyBtn = document.getElementById('copyBtn');
  var resetBtn = document.getElementById('resetBtn');
  var active = 0;

  function convert(text, map) {
    var out = '';
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      out += Object.prototype.hasOwnProperty.call(map, ch) ? map[ch] : ch;
    }
    return out;
  }

  function coverage(text, map) {
    var total = 0;
    var hit = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (/[A-Za-z0-9]/.test(ch)) {
        total++;
        if (Object.prototype.hasOwnProperty.call(map, ch)) hit++;
      }
    }
    return total === 0 ? 0 : Math.round((hit / total) * 100);
  }

  function say(message, isError) {
    statusEl.textContent = message;
    statusEl.className = 'small font-weight-bold ' + (isError ? 'text-danger' : 'text-success');
  }

  function copyText(value, label) {
    function done() { say('Copied ' + (label || 'text') + ' to clipboard.'); }
    function fallback() {
      var area = document.createElement('textarea');
      area.value = value;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      if (ok) { done(); } else { say('Copy failed — select the text and press Ctrl/Cmd + C.', true); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(done, fallback);
    } else {
      fallback();
    }
  }

  function buildPicker() {
    STYLES.forEach(function (style, index) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn' + (index === 0 ? ' active' : '');
      btn.textContent = style.name;
      btn.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
      btn.addEventListener('click', function () {
        active = index;
        Array.prototype.forEach.call(picker.children, function (child) {
          child.classList.remove('active');
          child.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        render();
      });
      picker.appendChild(btn);
    });
  }

  function buildTable(text) {
    stylesBody.innerHTML = '';
    STYLES.forEach(function (style) {
      var row = document.createElement('tr');

      var nameCell = document.createElement('th');
      nameCell.scope = 'row';
      nameCell.className = 'style-name';
      nameCell.textContent = style.name;

      var outCell = document.createElement('td');
      outCell.className = 'style-output';
      outCell.textContent = convert(text, style.map);

      var btnCell = document.createElement('td');
      btnCell.className = 'text-right';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-copy';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy ' + style.name + ' text');
      btn.addEventListener('click', function () {
        copyText(convert(input.value, style.map), style.name + ' text');
      });
      btnCell.appendChild(btn);

      row.appendChild(nameCell);
      row.appendChild(outCell);
      row.appendChild(btnCell);
      stylesBody.appendChild(row);
    });
  }

  function drawChart(text) {
    var ctx = chart.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = chart.parentNode.clientWidth || 900;
    var cssHeight = 340;
    chart.width = cssWidth * dpr;
    chart.height = cssHeight * dpr;
    chart.style.height = cssHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var values = STYLES.map(function (style) { return coverage(text, style.map); });
    var labelWidth = Math.min(140, cssWidth * 0.28);
    var barArea = cssWidth - labelWidth - 52;
    var rowHeight = cssHeight / STYLES.length;
    var barHeight = Math.max(6, rowHeight - 10);
    var average = values.reduce(function (a, b) { return a + b; }, 0) / values.length;

    ctx.font = '12px -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textBaseline = 'middle';

    STYLES.forEach(function (style, i) {
      var y = i * rowHeight + rowHeight / 2;
      var pct = values[i];
      var width = Math.max(2, (pct / 100) * barArea);

      ctx.fillStyle = '#6b6279';
      ctx.textAlign = 'right';
      ctx.fillText(style.name, labelWidth - 10, y);

      ctx.fillStyle = '#efe7f7';
      ctx.fillRect(labelWidth, y - barHeight / 2, barArea, barHeight);

      ctx.fillStyle = pct === 100 ? '#60089c' : (pct >= 60 ? '#7c2ab8' : '#b98ce0');
      ctx.fillRect(labelWidth, y - barHeight / 2, width, barHeight);

      ctx.fillStyle = '#46006f';
      ctx.textAlign = 'left';
      ctx.fillText(pct + '%', labelWidth + barArea + 8, y);
    });

    if (!text.trim()) {
      chartSummary.textContent = 'Type some text to see live coverage for each style.';
    } else {
      chartSummary.textContent = 'Average coverage across all 14 styles: ' +
        Math.round(average) + '%. Styles below 100% leave unsupported characters (punctuation, emoji, accented letters) unchanged.';
    }
  }

  function render() {
    var text = input.value;
    var trimmed = text.trim();

    if (text.length > MAX_LEN) {
      input.value = text.slice(0, MAX_LEN);
      text = input.value;
      trimmed = text.trim();
    }

    if (!trimmed) {
      preview.textContent = 'Your fancy text will appear here';
      preview.style.opacity = '0.55';
      errorBox.classList.add('d-none');
      buildTable('Your text here');
      drawChart('');
      return;
    }

    preview.style.opacity = '1';
    var output = convert(text, STYLES[active].map);
    preview.textContent = output;

    var pct = coverage(text, STYLES[active].map);
    if (pct === 0) {
      errorBox.textContent = 'No letters or digits found — this style only converts A–Z and 0–9, so the text is unchanged.';
      errorBox.classList.remove('d-none');
    } else if (pct < 100) {
      errorBox.textContent = STYLES[active].name + ' covers ' + pct + '% of the letters and digits in your text. Unsupported characters stay plain.';
      errorBox.classList.remove('d-none');
    } else {
      errorBox.classList.add('d-none');
    }

    buildTable(text);
    drawChart(text);
  }

  var timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(render, 80);
  });

  copyBtn.addEventListener('click', function () {
    if (!input.value.trim()) {
      say('Add some text first.', true);
      return;
    }
    copyText(convert(input.value, STYLES[active].map), STYLES[active].name + ' text');
  });

  resetBtn.addEventListener('click', function () {
    input.value = '';
    active = 0;
    Array.prototype.forEach.call(picker.children, function (child, index) {
      child.classList.toggle('active', index === 0);
      child.setAttribute('aria-pressed', index === 0 ? 'true' : 'false');
    });
    say('');
    render();
    input.focus();
  });

  window.addEventListener('resize', function () {
    drawChart(input.value);
  });

  buildPicker();
  render();
})();
