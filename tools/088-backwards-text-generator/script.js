(function () {
  'use strict';

  var MAX_LEN = 600;

  // Glyphs that have a recognisable mirror twin. Characters without a twin are left alone.
  var MIRROR = {
    'a': 'ɒ', 'b': 'd', 'c': 'ɔ', 'd': 'b', 'e': 'ɘ', 'f': 'ꟻ', 'g': 'ǫ',
    'h': 'ʜ', 'i': 'i', 'j': 'ꞁ', 'k': 'ʞ', 'l': 'l', 'm': 'm', 'n': 'n',
    'o': 'o', 'p': 'q', 'q': 'p', 'r': 'ɿ', 's': 'ꙅ', 't': 'ƚ', 'u': 'u',
    'v': 'v', 'w': 'w', 'x': 'x', 'y': 'y', 'z': 'ƹ',
    'A': 'A', 'B': 'ᙠ', 'C': 'Ɔ', 'D': 'ᗡ', 'E': 'Ǝ', 'F': 'ꟻ', 'G': 'Ә',
    'H': 'H', 'I': 'I', 'J': 'Ⴑ', 'K': 'ʞ', 'L': '⅃', 'M': 'M', 'N': 'И',
    'O': 'O', 'P': 'ꟼ', 'Q': 'Ọ', 'R': 'Я', 'S': 'Ƨ', 'T': 'T', 'U': 'U',
    'V': 'V', 'W': 'W', 'X': 'X', 'Y': 'Y', 'Z': 'Ƹ',
    '0': '0', '1': '1', '2': 'S', '3': 'Ɛ', '4': 'ᔭ', '5': '2', '6': '9',
    '7': 'ㄥ', '8': '8', '9': '6'
  };

  var el = {
    input: document.getElementById('sourceText'),
    result: document.getElementById('resultText'),
    copyBtn: document.getElementById('copyBtn'),
    copyStatus: document.getElementById('copyStatus'),
    alert: document.getElementById('alert'),
    keepPunct: document.getElementById('keepPunct'),
    chars: document.getElementById('statChars'),
    words: document.getElementById('statWords'),
    changed: document.getElementById('statChanged'),
    palindrome: document.getElementById('statPalindrome'),
    canvas: document.getElementById('coverageChart')
  };

  function currentMode() {
    var picked = document.querySelector('input[name="mode"]:checked');
    return picked ? picked.value : 'reverse';
  }

  function chars(text) {
    return Array.from(text);
  }

  function reverseChars(text) {
    return chars(text).reverse().join('');
  }

  function mirrorLine(text) {
    var mapped = chars(text).map(function (ch) {
      return Object.prototype.hasOwnProperty.call(MIRROR, ch) ? MIRROR[ch] : ch;
    }).join('');
    return reverseChars(mapped);
  }

  // Splits on whitespace but keeps the separators so spacing survives a reorder.
  function tokenize(text) {
    return text.split(/(\s+)/).filter(function (part) { return part.length > 0; });
  }

  function reverseWordOrder(text, keepPunct) {
    var tokens = tokenize(text);
    var words = [];
    var seps = [];
    tokens.forEach(function (tok) {
      if (/^\s+$/.test(tok)) { seps.push(tok); return; }
      var m = tok.match(/^([\s\S]*?)([.,!?;:…"'\u2019\u201d)\]]*)$/);
      words.push(m ? { core: m[1], tail: m[2] } : { core: tok, tail: '' });
    });
    if (!words.length) { return text; }

    // With keepPunct each word carries its own punctuation through the reversal; without it
    // the punctuation stays in the slot where it was typed.
    var reversed = words.slice().reverse();
    var out = words.map(function (slot, i) {
      return keepPunct ? reversed[i].core + reversed[i].tail : reversed[i].core + slot.tail;
    });

    var result = '';
    out.forEach(function (word, i) {
      result += word + (i < seps.length ? seps[i] : (i < out.length - 1 ? ' ' : ''));
    });
    return result;
  }

  function flipEachWord(text) {
    return text.split(/(\s+)/).map(function (part) {
      return /^\s+$/.test(part) ? part : reverseChars(part);
    }).join('');
  }

  function transform(text, mode, keepPunct) {
    switch (mode) {
      case 'mirror': return mirrorLine(text);
      case 'words': return reverseWordOrder(text, keepPunct);
      case 'eachword': return flipEachWord(text);
      default: return reverseChars(text);
    }
  }

  function glyphSwapCount(text) {
    return chars(text).reduce(function (n, ch) {
      return n + (Object.prototype.hasOwnProperty.call(MIRROR, ch) ? 1 : 0);
    }, 0);
  }

  function isPalindrome(text) {
    var clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length < 2) { return null; }
    return clean === reverseChars(clean);
  }

  function setAlert(message) {
    if (!message) {
      el.alert.classList.add('d-none');
      el.alert.textContent = '';
      return;
    }
    el.alert.textContent = message;
    el.alert.classList.remove('d-none');
  }

  function render() {
    var raw = el.input.value;
    if (raw.length > MAX_LEN) {
      el.input.value = raw.slice(0, MAX_LEN);
      raw = el.input.value;
      setAlert('Trimmed to ' + MAX_LEN + ' characters so the preview stays responsive.');
    } else {
      setAlert('');
    }

    var text = raw;
    var trimmed = text.trim();

    if (trimmed.length === 0) {
      el.result.textContent = 'Type something above to see it reversed.';
      el.chars.textContent = '0';
      el.words.textContent = '0';
      el.changed.textContent = '0';
      el.palindrome.textContent = '—';
      drawChart(0, 0, 0);
      return;
    }

    var out = transform(text, currentMode(), el.keepPunct.checked);
    el.result.textContent = out;

    el.chars.textContent = String(chars(trimmed).length);
    el.words.textContent = String(trimmed.split(/\s+/).filter(Boolean).length);

    var swapped = glyphSwapCount(text);
    el.changed.textContent = swapped + ' / ' + chars(text).length;

    var pal = isPalindrome(trimmed);
    el.palindrome.textContent = pal === null ? '—' : (pal ? 'Yes' : 'No');

    drawChart(100, Math.round((swapped / chars(text).length) * 100), wordShare(text));
  }

  // Share of word positions that move when the word order is reversed.
  function wordShare(text) {
    var words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length < 2) { return 0; }
    var moved = 0;
    for (var i = 0; i < words.length; i++) {
      if (words[i] !== words[words.length - 1 - i]) { moved++; }
    }
    return Math.round((moved / words.length) * 100);
  }

  function drawChart(reversePct, mirrorPct, wordPct) {
    var canvas = el.canvas;
    var ctx = canvas.getContext('2d');
    if (!ctx) { return; }

    var dpr = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 640;
    var cssHeight = 200;
    if (canvas.width !== Math.round(cssWidth * dpr)) {
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var rows = [
      { label: 'Backwards', value: reversePct, color: '#60089c' },
      { label: 'Mirrored letters', value: mirrorPct, color: '#8a3fc4' },
      { label: 'Word order', value: wordPct, color: '#12a5a5' }
    ];

    var leftPad = 118;
    var rightPad = 46;
    var topPad = 14;
    var barH = 20;
    var gap = 22;
    var usable = Math.max(60, cssWidth - leftPad - rightPad);

    // Baseline grid
    ctx.strokeStyle = '#ece1f7';
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var gx = leftPad + (usable / 4) * g;
      ctx.beginPath();
      ctx.moveTo(gx, topPad - 6);
      ctx.lineTo(gx, topPad + rows.length * (barH + gap) - gap + 6);
      ctx.stroke();
    }

    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textBaseline = 'middle';

    rows.forEach(function (row, i) {
      var y = topPad + i * (barH + gap);
      var w = Math.max(2, (usable * Math.min(100, row.value)) / 100);

      ctx.fillStyle = '#5d5470';
      ctx.textAlign = 'right';
      ctx.fillText(row.label, leftPad - 12, y + barH / 2);

      ctx.fillStyle = row.color;
      roundRect(ctx, leftPad, y, w, barH, 6);
      ctx.fill();

      ctx.fillStyle = '#3f0569';
      ctx.textAlign = 'left';
      ctx.fillText(row.value + '%', leftPad + w + 8, y + barH / 2);
    });
  }

  function roundRect(ctx, x, y, w, h, r) {
    var radius = Math.min(r, h / 2, w / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(area);
    return ok;
  }

  function copyResult() {
    var text = el.result.textContent || '';
    if (!text.trim() || el.input.value.trim().length === 0) {
      el.copyStatus.textContent = 'Nothing to copy yet — type some text first.';
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        el.copyStatus.textContent = 'Copied to clipboard.';
      }).catch(function () {
        el.copyStatus.textContent = fallbackCopy(text) ? 'Copied to clipboard.' : 'Copy failed — select the text and copy manually.';
      });
    } else {
      el.copyStatus.textContent = fallbackCopy(text) ? 'Copied to clipboard.' : 'Copy failed — select the text and copy manually.';
    }
  }

  el.input.addEventListener('input', render);
  el.copyBtn.addEventListener('click', copyResult);
  el.keepPunct.addEventListener('change', render);
  Array.prototype.forEach.call(document.querySelectorAll('input[name="mode"]'), function (radio) {
    radio.addEventListener('change', render);
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(render, 120);
  });

  render();
})();
