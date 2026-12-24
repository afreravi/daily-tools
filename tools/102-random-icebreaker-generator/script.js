/* Random Icebreaker Generator - vanilla JS, no build step. */
(function () {
  'use strict';

  var PROMPTS = [
    /* ---------- light ---------- */
    { tone: 'light', settings: ['meeting', 'remote'], text: 'What is one thing on your desk right now that would surprise the rest of us?' },
    { tone: 'light', settings: ['meeting'], text: 'What is the last thing that made you laugh out loud at work?' },
    { tone: 'light', settings: ['remote', 'meeting'], text: 'If your camera could show one object behind you, what would you want it to be?' },
    { tone: 'light', settings: ['meeting'], text: 'Coffee, tea or something stranger? What is in your cup right now?' },
    { tone: 'light', settings: ['meeting', 'remote'], text: 'What is the smallest win you have had since the last time we met?' },
    { tone: 'light', settings: ['classroom', 'meeting'], text: 'If you could rename this week, what would you call it?' },
    { tone: 'light', settings: ['party', 'family'], text: 'What is the most useless skill you are secretly proud of?' },
    { tone: 'light', settings: ['party'], text: 'What song would play if you walked into a room?' },
    { tone: 'light', settings: ['party', 'family'], text: 'What is the strangest food combination you actually enjoy?' },
    { tone: 'light', settings: ['party', 'family'], text: 'Pineapple on pizza: genius, crime or just fine?' },
    { tone: 'light', settings: ['family', 'party'], text: 'What was your favourite cartoon as a kid, and would you still watch it?' },
    { tone: 'light', settings: ['networking', 'party'], text: 'What is the best snack you have ever been served at an event?' },
    { tone: 'light', settings: ['networking'], text: 'What is one app on your phone you would defend in court?' },
    { tone: 'light', settings: ['networking', 'party'], text: 'What is a tiny hill you are willing to die on?' },
    { tone: 'light', settings: ['classroom'], text: 'If our class had a mascot, what animal would it be and why?' },
    { tone: 'light', settings: ['classroom', 'meeting'], text: 'What is the best thing you have read, watched or played this month?' },
    { tone: 'light', settings: ['remote'], text: 'Show or describe the nearest window. What can you see?' },
    { tone: 'light', settings: ['remote', 'meeting'], text: 'What is your go-to background noise while working: music, silence or chaos?' },
    { tone: 'light', settings: ['meeting', 'classroom'], text: 'What is one emoji you overuse, and what does it really mean when you send it?' },
    { tone: 'light', settings: ['family', 'party'], text: 'What is a trend you never understood but quietly respect?' },
    { tone: 'light', settings: ['networking', 'classroom'], text: 'What is the best free thing you have discovered in the last year?' },
    { tone: 'light', settings: ['remote'], text: 'What is the first thing you do when a meeting ends early?' },

    /* ---------- warm ---------- */
    { tone: 'warm', settings: ['meeting', 'remote'], text: 'What is one thing that went better than you expected this week?' },
    { tone: 'warm', settings: ['meeting'], text: 'Who taught you the most in your first year of doing this kind of work?' },
    { tone: 'warm', settings: ['meeting', 'remote'], text: 'What part of your work do you wish more people asked you about?' },
    { tone: 'warm', settings: ['meeting'], text: 'What is a small habit that keeps your week from falling apart?' },
    { tone: 'warm', settings: ['meeting', 'classroom'], text: 'What is something you are learning right now, badly or otherwise?' },
    { tone: 'warm', settings: ['remote'], text: 'What is the best piece of advice you have been given about working from home?' },
    { tone: 'warm', settings: ['classroom'], text: 'What subject do you understand better than you did a year ago, and what changed?' },
    { tone: 'warm', settings: ['classroom', 'meeting'], text: 'Who is someone in this room you would like to learn a skill from?' },
    { tone: 'warm', settings: ['party', 'family'], text: 'What is a small tradition in your family that outsiders find odd?' },
    { tone: 'warm', settings: ['family'], text: 'What is the best meal you remember eating, and who was there?' },
    { tone: 'warm', settings: ['family', 'party'], text: 'What is something you borrowed years ago and never returned?' },
    { tone: 'warm', settings: ['party'], text: 'What is the nicest thing a stranger has done for you?' },
    { tone: 'warm', settings: ['networking'], text: 'What are you working on right now that you would happily talk about for ten minutes?' },
    { tone: 'warm', settings: ['networking'], text: 'What is a problem you would love help solving this year?' },
    { tone: 'warm', settings: ['networking', 'party'], text: 'Who in your life would you call first with good news?' },
    { tone: 'warm', settings: ['meeting', 'networking'], text: 'What is the last compliment you received that stuck with you?' },
    { tone: 'warm', settings: ['remote', 'meeting'], text: 'What is something small a colleague did recently that you appreciated?' },
    { tone: 'warm', settings: ['classroom'], text: 'What is a topic you could teach the group in two minutes?' },
    { tone: 'warm', settings: ['family', 'party'], text: 'What is a photo on your phone you would show anyone who asked?' },
    { tone: 'warm', settings: ['party', 'networking'], text: 'What is a hobby you picked up later than most people would expect?' },
    { tone: 'warm', settings: ['meeting', 'classroom'], text: 'When was the last time you changed your mind about something at work or school?' },
    { tone: 'warm', settings: ['remote', 'family'], text: 'What is one thing you are looking forward to in the next few weeks?' },

    /* ---------- deep ---------- */
    { tone: 'deep', settings: ['meeting', 'classroom'], text: 'What is a belief about your work that you have quietly stopped believing?' },
    { tone: 'deep', settings: ['meeting'], text: 'What would your team stop doing tomorrow if it cost nothing to stop?' },
    { tone: 'deep', settings: ['meeting', 'remote'], text: 'When do you do your best thinking, and does your calendar agree?' },
    { tone: 'deep', settings: ['meeting'], text: 'What is a mistake you made that turned out to be useful later?' },
    { tone: 'deep', settings: ['classroom', 'meeting'], text: 'What is something you know now that you wish you had known at the start?' },
    { tone: 'deep', settings: ['classroom'], text: 'What makes you trust someone\u2019s explanation of a hard idea?' },
    { tone: 'deep', settings: ['classroom', 'networking'], text: 'What question do you keep circling back to in your field?' },
    { tone: 'deep', settings: ['party', 'family'], text: 'What is a choice you made that shaped the last five years more than you expected?' },
    { tone: 'deep', settings: ['family'], text: 'What do you hope people remember about the way you treat them?' },
    { tone: 'deep', settings: ['family', 'party'], text: 'What is something you have changed your mind about since you were twenty?' },
    { tone: 'deep', settings: ['party'], text: 'What is a compliment you wish people gave you more often?' },
    { tone: 'deep', settings: ['networking'], text: 'What kind of work makes you lose track of time, and are you doing enough of it?' },
    { tone: 'deep', settings: ['networking', 'meeting'], text: 'What is one thing you would like to be known for by the end of this year?' },
    { tone: 'deep', settings: ['remote', 'meeting'], text: 'What is a boundary you have had to learn the hard way?' },
    { tone: 'deep', settings: ['meeting', 'remote'], text: 'What does a good week actually look like for you, not the version you post online?' },
    { tone: 'deep', settings: ['classroom', 'party'], text: 'What is something you are curious about but have never made time for?' },
    { tone: 'deep', settings: ['family', 'party'], text: 'What is a piece of advice you ignored and now repeat to other people?' },
    { tone: 'deep', settings: ['meeting', 'classroom'], text: 'How do you tell the difference between being stuck and being finished?' },
    { tone: 'deep', settings: ['networking', 'remote'], text: 'What is the hardest part of your job that outsiders never see?' },
    { tone: 'deep', settings: ['family'], text: 'What is a small thing someone did for you that you have never forgotten?' },
    { tone: 'deep', settings: ['party', 'networking'], text: 'What would you do differently if nobody would ever hear about it?' },
    { tone: 'deep', settings: ['classroom', 'remote'], text: 'What is one thing you would like this group to be braver about?' }
  ];

  var SETTING_LABELS = {
    any: 'Any setting',
    meeting: 'Team meeting',
    remote: 'Remote call',
    classroom: 'Classroom',
    party: 'Party',
    networking: 'Networking',
    family: 'Family'
  };

  var TONE_LABELS = { light: 'Light', warm: 'Warm', deep: 'Deep' };
  var TONE_COLORS = { light: '#b98be0', warm: '#8226c4', deep: '#43026e' };

  var form = document.getElementById('icebreaker-form');
  var settingEl = document.getElementById('setting');
  var toneEl = document.getElementById('tone');
  var countEl = document.getElementById('count');
  var avoidEl = document.getElementById('avoid-repeats');
  var resetBtn = document.getElementById('reset-btn');
  var errorEl = document.getElementById('form-error');
  var listEl = document.getElementById('result-list');
  var copyAllBtn = document.getElementById('copy-all');
  var downloadBtn = document.getElementById('download-all');
  var poolCountEl = document.getElementById('pool-count');
  var poolDrawnEl = document.getElementById('pool-drawn');
  var chartCaption = document.getElementById('chart-caption');
  var canvas = document.getElementById('depth-chart');

  var drawn = new Set();
  var currentSet = [];
  var statusTimer = null;

  function poolFor(setting, tone) {
    return PROMPTS.filter(function (p) {
      var settingOk = setting === 'any' || p.settings.indexOf(setting) !== -1;
      var toneOk = tone === 'any' || p.tone === tone;
      return settingOk && toneOk;
    });
  }

  function shuffle(arr) {
    var out = arr.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function showError(msg) {
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }

  function updatePoolNote() {
    var pool = poolFor(settingEl.value, toneEl.value);
    poolCountEl.textContent = pool.length;
    if (!currentSet.length) {
      poolDrawnEl.textContent = 'Nothing drawn yet in this session.';
      return;
    }
    var shown = Math.min(drawn.size, pool.length);
    poolDrawnEl.textContent = shown + ' of ' + pool.length + ' prompts from this pool already drawn.';
  }

  function renderCards(items) {
    listEl.innerHTML = '';
    if (!items.length) {
      var empty = document.createElement('li');
      empty.className = 'ib-empty';
      empty.textContent = 'No prompts match that combination yet. Try a different setting or tone.';
      listEl.appendChild(empty);
      return;
    }
    items.forEach(function (item) {
      var li = document.createElement('li');
      var card = document.createElement('div');
      card.className = 'ib-card tone-' + item.tone;

      var body = document.createElement('div');
      body.className = 'ib-card-body';

      var q = document.createElement('p');
      q.className = 'ib-card-q';
      q.textContent = item.text;

      var tags = document.createElement('p');
      tags.className = 'ib-tags mb-0';
      var settingName = item.settings.length > 2 ? 'Any setting' : item.settings.map(function (s) {
        return SETTING_LABELS[s] || s;
      }).join(' / ');
      tags.textContent = TONE_LABELS[item.tone] + ' tone \u00b7 ' + settingName;

      body.appendChild(q);
      body.appendChild(tags);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ib-copy';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy prompt: ' + item.text);
      btn.addEventListener('click', function () {
        copyText(item.text).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1400);
        });
      });

      card.appendChild(body);
      card.appendChild(btn);
      li.appendChild(card);
      listEl.appendChild(li);
    });
  }

  function countByTone(items) {
    var counts = { light: 0, warm: 0, deep: 0 };
    items.forEach(function (item) { counts[item.tone] += 1; });
    return counts;
  }

  function drawChart(items) {
    var ctx = canvas.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 640;
    var cssHeight = 200;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var counts = countByTone(items);
    var total = items.length;
    var padLeft = 40;
    var padBottom = 34;
    var padTop = 18;
    var plotW = cssWidth - padLeft - 16;
    var plotH = cssHeight - padBottom - padTop;
    var maxVal = Math.ceil(Math.max(3, counts.light, counts.warm, counts.deep) / 3) * 3;

    ctx.strokeStyle = '#e6dbf2';
    ctx.lineWidth = 1;
    for (var g = 0; g <= 3; g++) {
      var y = padTop + (plotH / 3) * g;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillStyle = '#8a8195';
      ctx.font = '11px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(Math.round(maxVal - (maxVal / 3) * g)), padLeft - 8, y + 4);
    }

    var keys = ['light', 'warm', 'deep'];
    var barW = Math.min(84, plotW / 4.6);
    var gap = plotW / 3;
    keys.forEach(function (key, i) {
      var value = counts[key];
      var h = total ? (value / maxVal) * plotH : 0;
      var x = padLeft + gap * i + (gap - barW) / 2;
      var y = padTop + plotH - h;

      if (h > 0) {
        ctx.fillStyle = TONE_COLORS[key];
        var radius = Math.min(6, h / 2);
        ctx.beginPath();
        ctx.moveTo(x, padTop + plotH);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.lineTo(x + barW - radius, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
        ctx.lineTo(x + barW, padTop + plotH);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#221a2b';
        ctx.font = 'bold 12px -apple-system, Segoe UI, Roboto, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(value), x + barW / 2, y - 6);
      }

      ctx.fillStyle = '#5a5266';
      ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(TONE_LABELS[key], x + barW / 2, padTop + plotH + 20);
    });

    chartCaption.textContent = total ? total + ' prompt' + (total === 1 ? '' : 's') + ' drawn' : 'Waiting for a draw';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
  }

  function setStatus(btn, message) {
    var original = btn.dataset.label || btn.textContent;
    btn.dataset.label = original;
    btn.textContent = message;
    window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(function () { btn.textContent = original; }, 1600);
  }

  function handleDraw(event) {
    if (event) { event.preventDefault(); }
    clearError();

    var raw = countEl.value.trim();
    var count = Number(raw);
    if (raw === '' || !isFinite(count) || Math.floor(count) !== count) {
      showError('Enter a whole number of prompts between 1 and 10.');
      countEl.focus();
      return;
    }
    if (count < 1 || count > 10) {
      showError('Choose between 1 and 10 prompts per draw.');
      countEl.focus();
      return;
    }

    var pool = poolFor(settingEl.value, toneEl.value);
    if (!pool.length) {
      showError('No prompts match that setting and tone yet. Try "Mix all tones" or another setting.');
      return;
    }

    var available = avoidEl.checked
      ? pool.filter(function (p) { return !drawn.has(p.text); })
      : pool;

    if (available.length < count) {
      if (avoidEl.checked) {
        drawn.clear();
        available = pool;
        poolDrawnEl.textContent = 'Pool refilled \u2014 every prompt for this filter has been drawn once.';
      }
      count = Math.min(count, available.length);
    }

    var picked = shuffle(available).slice(0, count);
    if (avoidEl.checked) {
      picked.forEach(function (p) { drawn.add(p.text); });
    }

    currentSet = picked;
    renderCards(picked);
    drawChart(picked);
    copyAllBtn.disabled = false;
    downloadBtn.disabled = false;
    updatePoolNote();
  }

  function resetPool() {
    drawn.clear();
    currentSet = [];
    clearError();
    listEl.innerHTML = '<li class="ib-empty" id="empty-state">Pool cleared. Press <strong>Draw icebreakers</strong> to start again.</li>';
    copyAllBtn.disabled = true;
    downloadBtn.disabled = true;
    drawChart([]);
    updatePoolNote();
  }

  form.addEventListener('submit', handleDraw);
  resetBtn.addEventListener('click', resetPool);

  settingEl.addEventListener('change', function () {
    drawn.clear();
    updatePoolNote();
  });
  toneEl.addEventListener('change', function () {
    drawn.clear();
    updatePoolNote();
  });

  copyAllBtn.addEventListener('click', function () {
    if (!currentSet.length) { return; }
    var text = currentSet.map(function (item, i) {
      return (i + 1) + '. ' + item.text;
    }).join('\n');
    copyText(text).then(function () { setStatus(copyAllBtn, 'Copied all'); });
  });

  downloadBtn.addEventListener('click', function () {
    if (!currentSet.length) { return; }
    var lines = ['Random icebreakers - ' + new Date().toLocaleDateString(), ''];
    currentSet.forEach(function (item, i) {
      lines.push((i + 1) + '. ' + item.text + '  [' + TONE_LABELS[item.tone] + ']');
    });
    lines.push('', 'Generated with afre.tools random icebreaker generator.');
    var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'icebreakers.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatus(downloadBtn, 'Saved');
  });

  window.addEventListener('resize', function () {
    drawChart(currentSet);
  });

  document.getElementById('year').textContent = new Date().getFullYear();
  updatePoolNote();
  drawChart([]);
})();
