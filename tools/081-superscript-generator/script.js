(function () {
  'use strict';

  var SUPERSCRIPT = {
    '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074',
    '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079',
    '+': '\u207a', '-': '\u207b', '=': '\u207c', '(': '\u207d', ')': '\u207e',
    'a': '\u1d43', 'b': '\u1d47', 'c': '\u1d9c', 'd': '\u1d48', 'e': '\u1d49',
    'f': '\u1da0', 'g': '\u1d4d', 'h': '\u02b0', 'i': '\u2071', 'j': '\u02b2',
    'k': '\u1d4f', 'l': '\u02e1', 'm': '\u1d50', 'n': '\u207f', 'o': '\u1d52',
    'p': '\u1d56', 'r': '\u02b3', 's': '\u02e2', 't': '\u1d57', 'u': '\u1d58',
    'v': '\u1d5b', 'w': '\u02b7', 'x': '\u02e3', 'y': '\u02b8', 'z': '\u1dbb',
    'A': '\u1d2c', 'B': '\u1d2e', 'D': '\u1d30', 'E': '\u1d31', 'G': '\u1d33',
    'H': '\u1d34', 'I': '\u1d35', 'J': '\u1d36', 'K': '\u1d37', 'L': '\u1d38',
    'M': '\u1d39', 'N': '\u1d3a', 'O': '\u1d3c', 'P': '\u1d3e', 'R': '\u1d3f',
    'T': '\u1d40', 'U': '\u1d41', 'V': '\u2c7d', 'W': '\u1d42'
  };

  var SUBSCRIPT = {
    '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084',
    '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089',
    '+': '\u208a', '-': '\u208b', '=': '\u208c', '(': '\u208d', ')': '\u208e',
    'a': '\u2090', 'e': '\u2091', 'h': '\u2095', 'i': '\u1d62', 'j': '\u2c7c',
    'k': '\u2096', 'l': '\u2097', 'm': '\u2098', 'n': '\u2099', 'o': '\u2092',
    'p': '\u209a', 'r': '\u1d63', 's': '\u209b', 't': '\u209c', 'u': '\u1d64',
    'v': '\u1d65', 'x': '\u2093'
  };

  var source = document.getElementById('sourceText');
  var result = document.getElementById('result');
  var copyBtn = document.getElementById('copyBtn');
  var plainBtn = document.getElementById('plainBtn');
  var clearBtn = document.getElementById('clearBtn');
  var status = document.getElementById('status');
  var errorBox = document.getElementById('errorBox');
  var lengthBadge = document.getElementById('lengthBadge');
  var chart = document.getElementById('coverageChart');
  var coverageNote = document.getElementById('coverageNote');
  var charsetBody = document.getElementById('charsetBody');
  var directionInputs = document.querySelectorAll('input[name="direction"]');

  var lastConverted = '';

  function currentMap() {
    for (var i = 0; i < directionInputs.length; i++) {
      if (directionInputs[i].checked) {
        return directionInputs[i].value === 'sub' ? SUBSCRIPT : SUPERSCRIPT;
      }
    }
    return SUPERSCRIPT;
  }

  function convert(text, map) {
    var out = '';
    var covered = 0;
    var missed = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (map[ch]) {
        out += map[ch];
        covered++;
      } else {
        out += ch;
        if (ch.trim() !== '') { missed++; }
      }
    }
    return { text: out, covered: covered, missed: missed };
  }

  function drawChart(covered, missed) {
    var total = covered + missed;
    chart.innerHTML = '';
    if (total === 0) {
      chart.innerHTML = '<span class="chart-seg chart-fallback" style="width:100%"></span>';
      chart.setAttribute('aria-label', 'No characters entered yet.');
      coverageNote.textContent = 'Start typing to see how many characters can be converted.';
      return;
    }
    var coveredPct = Math.round((covered / total) * 100);
    var missedPct = 100 - coveredPct;
    if (covered > 0) {
      var good = document.createElement('span');
      good.className = 'chart-seg chart-covered';
      good.style.width = coveredPct + '%';
      chart.appendChild(good);
    }
    if (missed > 0) {
      var bad = document.createElement('span');
      bad.className = 'chart-seg chart-fallback';
      bad.style.width = missedPct + '%';
      chart.appendChild(bad);
    }
    chart.setAttribute('aria-label',
      coveredPct + ' percent of your characters convert, ' + missedPct + ' percent stay as typed.');
    coverageNote.innerHTML =
      '<span class="legend"><span><span class="legend-swatch chart-covered"></span>' +
      covered + ' converted</span><span><span class="legend-swatch chart-fallback"></span>' +
      missed + ' left as typed</span></span>';
  }

  function update() {
    var modes = document.querySelectorAll('.btn-mode');
    for (var m = 0; m < modes.length && m < directionInputs.length; m++) {
      modes[m].classList.toggle('active', directionInputs[m].checked);
    }
    var raw = source.value;
    var map = currentMap();
    var res = convert(raw, map);

    lengthBadge.textContent = raw.length + ' character' + (raw.length === 1 ? '' : 's');
    lastConverted = res.text;

    if (raw.trim() === '') {
      result.textContent = 'Your converted text will appear here.';
      result.classList.add('text-muted');
      drawChart(0, 0);
      errorBox.classList.add('d-none');
      return;
    }

    result.classList.remove('text-muted');
    result.textContent = res.text;
    drawChart(res.covered, res.missed);

    if (res.covered === 0) {
      errorBox.textContent = 'None of these characters have a Unicode ' +
        (map === SUBSCRIPT ? 'subscript' : 'superscript') +
        ' form, so the text comes back unchanged. Try digits or lowercase letters.';
      errorBox.classList.remove('d-none');
    } else {
      errorBox.classList.add('d-none');
    }
  }

  function flash(message) {
    status.textContent = message;
    window.clearTimeout(flash.timer);
    flash.timer = window.setTimeout(function () { status.textContent = ''; }, 2200);
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise(function (resolve, reject) {
      var helper = document.createElement('textarea');
      helper.value = value;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        document.execCommand('copy') ? resolve() : reject(new Error('copy failed'));
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(helper);
    });
  }

  copyBtn.addEventListener('click', function () {
    if (!lastConverted.trim()) {
      flash('Nothing to copy yet.');
      return;
    }
    copyText(lastConverted)
      .then(function () { flash('Copied to clipboard.'); })
      .catch(function () { flash('Copy blocked — select the result and press Ctrl+C.'); });
  });

  plainBtn.addEventListener('click', function () {
    if (!source.value) { return; }
    result.classList.remove('text-muted');
    result.textContent = source.value;
    flash('Showing your original text.');
  });

  clearBtn.addEventListener('click', function () {
    source.value = '';
    update();
    source.focus();
  });

  source.addEventListener('input', update);
  for (var i = 0; i < directionInputs.length; i++) {
    directionInputs[i].addEventListener('change', function () {
      update();
      flash('Switched to ' + (currentMap() === SUBSCRIPT ? 'subscript' : 'superscript') + '.');
    });
  }

  var GROUPS = [
    { label: 'Digits', chars: '0123456789', map: SUPERSCRIPT, cls: '' },
    { label: 'Lowercase', chars: 'abcdefghijklmnopqrstuvwxyz', map: SUPERSCRIPT, cls: '' },
    { label: 'Uppercase', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', map: SUPERSCRIPT, cls: '' },
    { label: 'Symbols', chars: '+-=()', map: SUPERSCRIPT, cls: '' },
    { label: 'Subscript digits', chars: '0123456789', map: SUBSCRIPT, cls: '' },
    { label: 'Subscript letters', chars: 'abcdefghijklmnopqrstuvwxyz', map: SUBSCRIPT, cls: '' },
    { label: 'Subscript symbols', chars: '+-=()', map: SUBSCRIPT, cls: '' }
  ];

  function buildCharsetTable() {
    var fragment = document.createDocumentFragment();
    GROUPS.forEach(function (group) {
      var plain = '';
      var raised = '';
      for (var c = 0; c < group.chars.length; c++) {
        var ch = group.chars[c];
        if (group.map[ch]) {
          plain += ch;
          raised += group.map[ch];
        }
      }
      if (!raised) { return; }

      var tr = document.createElement('tr');

      var th = document.createElement('th');
      th.scope = 'row';
      th.className = 'small font-weight-bold';
      th.textContent = group.label;
      tr.appendChild(th);

      var plainCell = document.createElement('td');
      plainCell.className = 'text-monospace small text-muted';
      plainCell.textContent = plain;
      tr.appendChild(plainCell);

      var raisedCell = document.createElement('td');
      raisedCell.className = 'symbol-cell';
      raisedCell.textContent = raised;
      tr.appendChild(raisedCell);

      var actionCell = document.createElement('td');
      actionCell.className = 'text-right';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-copy';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy ' + group.label + ' as ' +
        (group.map === SUBSCRIPT ? 'subscript' : 'superscript'));
      btn.addEventListener('click', function () {
        copyText(raised)
          .then(function () { flash(group.label + ' copied.'); })
          .catch(function () { flash('Copy blocked by the browser.'); });
      });
      actionCell.appendChild(btn);
      tr.appendChild(actionCell);

      fragment.appendChild(tr);
    });
    charsetBody.appendChild(fragment);
  }

  buildCharsetTable();
  update();
})();
