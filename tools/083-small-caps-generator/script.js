(function () {
  'use strict';

  var SMALL_CAPS = {
    a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ',
    j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ',
    s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ'
  };

  var LETTER = /[a-z]/i;
  var UPPER = /[A-Z]/;
  var LOWER = /[a-z]/;
  var THIN_SPACE = '\u2009';

  var el = {
    input: document.getElementById('sourceText'),
    style: document.getElementById('styleSelect'),
    size: document.getElementById('sizeRange'),
    layout: document.getElementById('keepLayout'),
    output: document.getElementById('outputText'),
    note: document.getElementById('outputNote'),
    copy: document.getElementById('copyBtn'),
    clear: document.getElementById('clearBtn'),
    status: document.getElementById('copyStatus'),
    bar: document.getElementById('coverageBar'),
    value: document.getElementById('coverageValue'),
    covNote: document.getElementById('coverageNote')
  };

  function smallCap(ch) {
    return SMALL_CAPS[ch.toLowerCase()] || ch;
  }

  function convert(text, style) {
    var chars = Array.from(text);

    if (style === 'wide') {
      return chars.map(function (c) {
        return c === ' ' ? ' ' : smallCap(c);
      }).join(THIN_SPACE);
    }

    if (style === 'all') {
      return chars.map(function (c) {
        return LETTER.test(c) ? smallCap(c) : c;
      }).join('');
    }

    if (style === 'title') {
      var freshWord = true;
      return chars.map(function (c) {
        if (/\s/.test(c)) {
          freshWord = true;
          return c;
        }
        if (!LETTER.test(c)) return c;
        if (freshWord) {
          freshWord = false;
          return c.toUpperCase();
        }
        return smallCap(c);
      }).join('');
    }

    return chars.map(function (c) {
      if (UPPER.test(c)) return c;
      if (LOWER.test(c)) return smallCap(c);
      return c;
    }).join('');
  }

  function render() {
    var raw = el.input.value;
    if (!el.layout.checked) raw = raw.replace(/\s+/g, ' ').trim();
    var text = raw.slice(0, 500);

    var output = convert(text, el.style.value);
    var empty = output.trim().length === 0;

    el.output.textContent = empty ? 'Your converted text appears here' : output;
    el.output.classList.toggle('is-empty', empty);
    el.copy.disabled = empty;

    var words = empty ? 0 : text.trim().split(/\s+/).filter(function (w) { return /[a-z0-9]/i.test(w); }).length;
    el.note.textContent = words + (words === 1 ? ' word' : ' words') + ' · ' +
      Array.from(text).length + (Array.from(text).length === 1 ? ' character' : ' characters');

    updateCoverage(text);
  }

  function updateCoverage(text) {
    var chars = Array.from(text).filter(function (c) { return !/\s/.test(c); });
    if (!chars.length) {
      el.bar.style.width = '0%';
      el.value.textContent = '0% mapped';
      el.covNote.textContent = 'Type something to see how many characters have a small-capital form.';
      return;
    }

    var mapped = chars.filter(function (c) { return LETTER.test(c); }).length;
    var pct = Math.round((mapped / chars.length) * 100);
    el.bar.style.width = pct + '%';
    el.value.textContent = pct + '% mapped';

    if (pct === 100) {
      el.covNote.textContent = 'Every character in your text has a small-capital counterpart. Spaces are ignored.';
    } else {
      var left = chars.length - mapped;
      el.covNote.textContent = mapped + ' letter' + (mapped === 1 ? '' : 's') + ' converted and ' +
        left + ' other character' + (left === 1 ? '' : 's') +
        ' (digits, punctuation or symbols) passed through unchanged.';
    }
  }

  function setStatus(message) {
    el.status.textContent = message;
    window.clearTimeout(setStatus.timer);
    setStatus.timer = window.setTimeout(function () {
      el.status.textContent = '';
    }, 2400);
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

  function copyOutput() {
    var text = el.output.textContent;
    if (el.output.classList.contains('is-empty')) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setStatus('Copied to clipboard');
      }).catch(function () {
        setStatus(fallbackCopy(text) ? 'Copied to clipboard' : 'Copy failed — select the text manually');
      });
      return;
    }
    setStatus(fallbackCopy(text) ? 'Copied to clipboard' : 'Copy failed — select the text manually');
  }

  el.input.addEventListener('input', render);
  el.style.addEventListener('change', render);
  el.layout.addEventListener('change', render);
  el.copy.addEventListener('click', copyOutput);

  el.clear.addEventListener('click', function () {
    el.input.value = '';
    el.input.focus();
    setStatus('');
    render();
  });

  el.size.addEventListener('input', function () {
    el.output.style.fontSize = el.size.value + 'px';
  });

  render();
})();
