(function () {
  'use strict';

  var MAX_LENGTH = 500;
  var SAMPLE = 'This is fine, everything is fine';

  var els = {
    input: document.getElementById('sourceText'),
    result: document.getElementById('result'),
    style: document.getElementById('styleSelect'),
    start: document.getElementById('startSelect'),
    lengthBadge: document.getElementById('lengthBadge'),
    status: document.getElementById('status'),
    errorBox: document.getElementById('errorBox'),
    copy: document.getElementById('copyBtn'),
    reroll: document.getElementById('rerollBtn'),
    plain: document.getElementById('plainBtn'),
    clear: document.getElementById('clearBtn'),
    rhythm: document.getElementById('rhythmStrip'),
    meterUp: document.getElementById('meterUp'),
    meterLow: document.getElementById('meterLow'),
    meter: document.getElementById('meter'),
    meterNote: document.getElementById('meterNote'),
    modesBody: document.getElementById('modesBody')
  };

  var state = {
    output: '',
    statusTimer: null
  };

  var MODES = [
    { key: 'classic', label: 'Classic' },
    { key: 'random', label: 'Chaotic' },
    { key: 'heavy', label: 'Loud' },
    { key: 'paired', label: 'Paired' }
  ];

  function isLetter(ch) {
    return /[a-zA-Z]/.test(ch);
  }

  // Returns an array of booleans (uppercase?) for each letter in the text.
  function planCase(letters, style, startUpper) {
    var plan = [];
    var i;

    if (style === 'random') {
      for (i = 0; i < letters; i++) {
        plan.push(Math.random() < 0.5);
      }
      return plan;
    }

    if (style === 'heavy') {
      for (i = 0; i < letters; i++) {
        plan.push(Math.random() < 0.75);
      }
      return plan;
    }

    if (style === 'paired') {
      var group = startUpper;
      for (i = 0; i < letters; i++) {
        plan.push(group);
        if (i % 2 === 1) group = !group;
      }
      return plan;
    }

    // classic: strict alternation
    var flip = !!startUpper;
    for (i = 0; i < letters; i++) {
      plan.push(flip);
      flip = !flip;
    }
    return plan;
  }

  function mock(text, style, startUpper) {
    var letterCount = 0;
    var i;
    for (i = 0; i < text.length; i++) {
      if (isLetter(text.charAt(i))) letterCount++;
    }

    var plan = planCase(letterCount, style, startUpper);
    var out = '';
    var idx = 0;

    for (i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (!isLetter(ch)) {
        out += ch;
        continue;
      }
      out += plan[idx] ? ch.toUpperCase() : ch.toLowerCase();
      idx++;
    }
    return out;
  }

  function countCase(text) {
    var up = 0;
    var low = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch >= 'A' && ch <= 'Z') up++;
      else if (ch >= 'a' && ch <= 'z') low++;
    }
    return { up: up, low: low, total: up + low };
  }

  function renderRhythm(text) {
    els.rhythm.innerHTML = '';
    var limit = Math.min(text.length, 120);
    var frag = document.createDocumentFragment();

    for (var i = 0; i < limit; i++) {
      var ch = text.charAt(i);
      var bar = document.createElement('span');
      bar.className = 'rhythm-bar';
      if (ch === ' ') {
        bar.className += ' is-gap';
        bar.style.height = '6px';
        bar.title = 'space';
      } else if (ch >= 'A' && ch <= 'Z') {
        bar.className += ' is-up';
        bar.style.height = '86px';
        bar.title = ch + ' (uppercase)';
      } else if (ch >= 'a' && ch <= 'z') {
        bar.style.height = '46px';
        bar.title = ch + ' (lowercase)';
      } else {
        bar.className += ' is-gap';
        bar.style.height = '20px';
        bar.title = ch;
      }
      frag.appendChild(bar);
    }

    if (text.length > limit) {
      var more = document.createElement('span');
      more.className = 'small text-muted align-self-end ml-2';
      more.textContent = '+' + (text.length - limit) + ' more';
      frag.appendChild(more);
    }

    els.rhythm.appendChild(frag);
  }

  function renderMeter(text) {
    var stats = countCase(text);
    var pct = stats.total ? Math.round((stats.up / stats.total) * 100) : 0;
    els.meterUp.style.width = pct + '%';
    els.meter.setAttribute('aria-label', pct + ' percent of letters are uppercase');
    els.meterNote.textContent = stats.total
      ? stats.up + ' of ' + stats.total + ' letters uppercase (' + pct + '%).'
      : 'No letters to measure yet.';

    if (!stats.total) {
      els.meterNote.textContent = 'No letters to measure yet.';
    } else if (pct >= 95) {
      els.meterNote.textContent += ' That is close to plain shouting.';
    } else if (pct >= 60) {
      els.meterNote.textContent += ' A loud, unhinged mock.';
    } else if (pct >= 40) {
      els.meterNote.textContent += ' A balanced, classic mock.';
    } else {
      els.meterNote.textContent += ' A quiet mock — mostly lowercase.';
    }
  }

  function renderModes() {
    els.modesBody.innerHTML = '';
    var base = (els.input.value || SAMPLE).slice(0, 60);

    MODES.forEach(function (mode) {
      var out = mock(base, mode.key, true);
      var stats = countCase(out);
      var pct = stats.total ? Math.round((stats.up / stats.total) * 100) : 0;

      var tr = document.createElement('tr');

      var tdName = document.createElement('td');
      tdName.innerHTML = '<strong>' + mode.label + '</strong>';
      tr.appendChild(tdName);

      var tdOut = document.createElement('td');
      tdOut.className = 'mode-out';
      tdOut.textContent = out;
      tr.appendChild(tdOut);

      var tdPct = document.createElement('td');
      tdPct.className = 'text-right small text-muted';
      tdPct.textContent = pct + '%';
      tr.appendChild(tdPct);

      els.modesBody.appendChild(tr);
    });
  }

  function setStatus(message) {
    els.status.textContent = message;
    if (state.statusTimer) clearTimeout(state.statusTimer);
    state.statusTimer = setTimeout(function () {
      els.status.textContent = '';
    }, 2600);
  }

  function showError(message) {
    if (!message) {
      els.errorBox.classList.add('d-none');
      els.errorBox.textContent = '';
      return;
    }
    els.errorBox.textContent = message;
    els.errorBox.classList.remove('d-none');
  }

  function update(options) {
    var opts = options || {};
    var raw = els.input.value;

    if (raw.length > MAX_LENGTH) {
      els.input.value = raw.slice(0, MAX_LENGTH);
      raw = els.input.value;
      showError('Trimmed to ' + MAX_LENGTH + ' characters to keep the tool responsive.');
    } else if (!opts.keepError) {
      showError('');
    }

    if (!raw.trim()) {
      state.output = '';
      els.result.textContent = 'Your mocked text will appear here.';
      els.lengthBadge.textContent = '0 characters';
      renderRhythm('');
      renderMeter('');
      return;
    }

    state.output = mock(raw, els.style.value, els.start.value === 'upper');
    els.result.textContent = state.output;
    els.lengthBadge.textContent = state.output.length + ' characters';
    renderRhythm(state.output);
    renderMeter(state.output);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  els.input.addEventListener('input', function () {
    update();
    renderModes();
  });

  els.style.addEventListener('change', function () {
    update();
    renderModes();
  });

  els.start.addEventListener('change', function () {
    update();
  });

  els.reroll.addEventListener('click', function () {
    if (!els.input.value.trim()) {
      showError('Add some text first, then roll the pattern again.');
      els.input.focus();
      return;
    }
    update();
    setStatus('Pattern rolled again');
  });

  els.plain.addEventListener('click', function () {
    if (!state.output) {
      showError('There is nothing to flatten yet — type a sentence first.');
      els.input.focus();
      return;
    }
    state.output = state.output.toLowerCase();
    els.result.textContent = state.output;
    els.lengthBadge.textContent = state.output.length + ' characters';
    renderRhythm(state.output);
    renderMeter(state.output);
    setStatus('Flattened to lowercase');
  });

  els.copy.addEventListener('click', function () {
    if (!state.output) {
      showError('Type or paste a sentence first, then copy the mocked result.');
      els.input.focus();
      return;
    }
    copyText(state.output)
      .then(function () {
        setStatus('Copied to clipboard');
        showError('');
      })
      .catch(function () {
        showError('Copy did not work in this browser. Select the output text and copy it manually.');
      });
  });

  els.clear.addEventListener('click', function () {
    els.input.value = '';
    state.output = '';
    els.result.textContent = 'Your mocked text will appear here.';
    els.lengthBadge.textContent = '0 characters';
    renderRhythm('');
    renderMeter('');
    showError('');
    renderModes();
    els.input.focus();
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-example]'), function (btn) {
    btn.addEventListener('click', function () {
      els.input.value = btn.getAttribute('data-example');
      update();
      renderModes();
      els.input.focus();
    });
  });

  update();
  renderModes();
})();
