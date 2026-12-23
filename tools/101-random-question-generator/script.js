(function () {
  'use strict';

  var POOLS = {
    icebreaker: {
      label: 'Icebreaker',
      color: '#60089c',
      questions: [
        'What is the last thing that made you laugh out loud?',
        'What is a small skill you picked up in the last year?',
        'Coffee, tea, or something else entirely?',
        'Which app on your phone do you open first in the morning?',
        'What is one place you keep meaning to visit?',
        'What would you order if you could only eat one cuisine forever?',
        'What is the best thing you have bought for under ten dollars?',
        'If your week had a soundtrack, what song would play first?',
        'What is a hobby you have quietly abandoned and would like to restart?',
        'What is something you are weirdly good at?',
        'Which three people, living or dead, would you invite to dinner?',
        'What is the nicest thing a stranger has done for you recently?',
        'What do you do to switch off after a long day?',
        'What is your go-to weekend breakfast?',
        'Name one thing on your desk right now and why it is there.',
        'What is a film you would happily watch again tonight?'
      ]
    },
    deep: {
      label: 'Deep conversation',
      color: '#8a2fc4',
      questions: [
        'When do you feel most like yourself?',
        'What advice do you keep giving other people but rarely follow?',
        'Which belief have you changed your mind about in the last five years?',
        'What does a good day look like for you, hour by hour?',
        'What are you afraid of losing that you rarely say out loud?',
        'When did you last feel genuinely proud of someone else?',
        'What would you attempt if you knew nobody would judge the result?',
        'Which part of your life would you protect first if everything else changed?',
        'What does loyalty mean to you in practice, not in theory?',
        'Where do you still need to prove something, and to whom?',
        'What is a kindness you have never properly thanked anyone for?',
        'Which version of your future self do you want to meet?',
        'How do you tell the difference between fear and good judgement?',
        'What have you learned to forgive, in yourself or in someone else?',
        'If a friend described you honestly, what would they notice first?',
        'What is the hardest thing you have ever chosen on purpose?'
      ]
    },
    rather: {
      label: 'Would you rather',
      color: '#a768d6',
      questions: [
        'Would you rather always be ten minutes early or ten minutes late?',
        'Would you rather lose your phone for a week or your wallet for a month?',
        'Would you rather have a job you love with a long commute or a dull job next door?',
        'Would you rather never use social media again or never watch another film?',
        'Would you rather always know the ending or never read the last chapter?',
        'Would you rather be able to speak every language or play every instrument?',
        'Would you rather live somewhere warm and quiet or cold and lively?',
        'Would you rather only eat home cooking or only eat in restaurants?',
        'Would you rather have unlimited free flights or unlimited free books?',
        'Would you rather redo your first year of work or skip your last year of school?',
        'Would you rather have an extra hour every morning or every evening?',
        'Would you rather be remembered for one great thing or loved by many people?',
        'Would you rather work four long days or five shorter ones?',
        'Would you rather never have to queue again or never lose your temper again?',
        'Would you rather be the funniest person in the room or the most trusted?',
        'Would you rather start every meal with dessert or end every workout early?'
      ]
    },
    journal: {
      label: 'Journal prompt',
      color: '#7b1fa2',
      questions: [
        'What went better today than you expected?',
        'Which decision from this week would you make differently?',
        'What are you carrying that you could put down?',
        'Who did you notice helping you recently?',
        'What did you avoid today, and what was the real reason?',
        'Describe a moment this week when you felt calm.',
        'What would tomorrow look like at its best?',
        'Which worry about the future is actually a question in disguise?',
        'What is one boundary you want to keep this month?',
        'What did you learn about yourself on the hardest day?',
        'What are you looking forward to that you have not told anyone?',
        'Where did you spend energy that gave nothing back?',
        'What small thing did you do well that nobody praised?',
        'Which habit is quietly shaping your mornings?',
        'What would you tell yourself this time last year?',
        'What deserves more attention than it got today?'
      ]
    },
    interview: {
      label: 'Interview question',
      color: '#4b0776',
      questions: [
        'Tell me about a project you took from idea to finished result.',
        'When did you last change a plan because new information arrived?',
        'Describe a time you disagreed with a decision you had to deliver anyway.',
        'What do you do when a deadline is clearly going to slip?',
        'How do you decide what to do when everything feels urgent?',
        'Give an example of feedback that changed how you work.',
        'When have you had to learn something quickly to stay useful?',
        'How do you check that work is really finished?',
        'Tell me about a mistake you caught before it reached a customer.',
        'What does a good manager do that a bad one forgets?',
        'How do you hand over work so someone else can pick it up?',
        'Which part of this job would you need help with first?',
        'Describe a time you made a decision without enough data.',
        'How do you keep quality steady when the pace increases?',
        'What kind of work makes you lose track of time?',
        'What questions do you want us to answer before you accept an offer?'
      ]
    },
    fun: {
      label: 'Fun quiz',
      color: '#b47ae0',
      questions: [
        'What is the tallest mountain in the world, and how high is it?',
        'Which planet has the shortest day?',
        'How many keys does a standard piano have?',
        'What is the only mammal that can truly fly?',
        'Which ocean is the deepest, and what is the deepest point called?',
        'What is the currency of Japan?',
        'How many states make up the United States?',
        'Which gas do plants absorb during photosynthesis?',
        'What is the longest river in South America?',
        'Which year did the first human land on the Moon?',
        'How many bones are in the adult human body?',
        'What does the "www" in a web address stand for?',
        'Which element has the chemical symbol Fe?',
        'How many sides does a heptagon have?',
        'What is the fastest land animal over a short sprint?',
        'Which month has the fewest days in a leap year?'
      ]
    }
  };

  var CATEGORY_KEYS = Object.keys(POOLS);
  var MAX_COUNT = 20;
  var SHORT_LIMIT = 60;

  var form = document.getElementById('question-form');
  var categorySelect = document.getElementById('category');
  var countInput = document.getElementById('count');
  var lengthSelect = document.getElementById('length');
  var errorBox = document.getElementById('form-error');
  var listEl = document.getElementById('question-list');
  var emptyEl = document.getElementById('empty-state');
  var statusEl = document.getElementById('results-status');
  var copyAllBtn = document.getElementById('copy-all');
  var downloadBtn = document.getElementById('download-btn');
  var resetBtn = document.getElementById('reset-btn');
  var chartWrap = document.getElementById('chart-wrap');
  var chartCanvas = document.getElementById('mix-chart');
  var legendEl = document.getElementById('chart-legend');
  var toastEl = document.getElementById('toast');

  var current = [];
  var toastTimer = null;

  function shuffle(items) {
    var arr = items.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function matchesStyle(text, style) {
    if (style === 'short') return text.length <= SHORT_LIMIT;
    if (style === 'open') return text.length > SHORT_LIMIT;
    return true;
  }

  function poolFor(key, style) {
    return POOLS[key].questions.filter(function (q) {
      return matchesStyle(q, style);
    });
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  function availableCount(category, style) {
    if (category === 'all') {
      return CATEGORY_KEYS.reduce(function (sum, key) {
        return sum + poolFor(key, style).length;
      }, 0);
    }
    return poolFor(category, style).length;
  }

  function readCount() {
    var raw = String(countInput.value).trim();
    if (raw === '') {
      showError('Enter how many questions you want, between 1 and ' + MAX_COUNT + '.');
      return null;
    }
    var value = Number(raw);
    if (!isFinite(value) || Math.floor(value) !== value) {
      showError('Use a whole number between 1 and ' + MAX_COUNT + '.');
      return null;
    }
    if (value < 1) {
      showError('Please choose at least one question.');
      return null;
    }
    if (value > MAX_COUNT) {
      countInput.value = String(MAX_COUNT);
      showError('The limit is ' + MAX_COUNT + ' questions per draw, so we set it to ' + MAX_COUNT + '.');
      return MAX_COUNT;
    }
    return value;
  }

  function drawQuestions(category, style, count) {
    var picked = [];
    var used = {};

    if (category === 'all') {
      var queues = CATEGORY_KEYS.map(function (key) {
        return { key: key, items: shuffle(poolFor(key, style)) };
      });
      var progress = true;
      while (picked.length < count && progress) {
        progress = false;
        for (var i = 0; i < queues.length && picked.length < count; i++) {
          var queue = queues[i];
          if (queue.items.length) {
            picked.push({ text: queue.items.shift(), category: queue.key });
            progress = true;
          }
        }
      }
    } else {
      var pool = shuffle(poolFor(category, style));
      for (var p = 0; p < pool.length && picked.length < count; p++) {
        if (!used[pool[p]]) {
          used[pool[p]] = true;
          picked.push({ text: pool[p], category: category });
        }
      }
    }

    return picked;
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
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error('copy failed'));
    });
  }

  function toast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 1900);
  }

  function renderList(items) {
    listEl.innerHTML = '';
    items.forEach(function (item, index) {
      var li = document.createElement('li');
      li.className = 'rq-item';

      var body = document.createElement('div');
      body.className = 'rq-item-body';

      var text = document.createElement('p');
      text.className = 'rq-item-text';
      text.textContent = item.text;

      var tag = document.createElement('span');
      tag.className = 'rq-tag';
      tag.textContent = POOLS[item.category].label;

      body.appendChild(text);
      body.appendChild(tag);

      var copy = document.createElement('button');
      copy.type = 'button';
      copy.className = 'rq-copy-one';
      copy.textContent = 'Copy';
      copy.setAttribute('aria-label', 'Copy question ' + (index + 1));
      copy.addEventListener('click', function () {
        copyText(item.text).then(function () {
          toast('Question copied');
        }).catch(function () {
          toast('Copy failed — select the text manually');
        });
      });

      li.appendChild(body);
      li.appendChild(copy);
      listEl.appendChild(li);
    });
  }

  function drawChart(items) {
    var counts = CATEGORY_KEYS.map(function (key) { return 0; });
    items.forEach(function (item) {
      counts[CATEGORY_KEYS.indexOf(item.category)] += 1;
    });

    var dpr = window.devicePixelRatio || 1;
    var cssWidth = chartCanvas.clientWidth || 640;
    var cssHeight = 240;
    chartCanvas.width = Math.round(cssWidth * dpr);
    chartCanvas.height = Math.round(cssHeight * dpr);

    var ctx = chartCanvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var paddingLeft = 34;
    var paddingRight = 10;
    var paddingTop = 18;
    var paddingBottom = 44;
    var plotW = cssWidth - paddingLeft - paddingRight;
    var plotH = cssHeight - paddingTop - paddingBottom;
    var maxCount = Math.max.apply(null, counts.concat([1]));

    ctx.strokeStyle = '#e7ddf1';
    ctx.fillStyle = '#6a6275';
    ctx.font = '11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.lineWidth = 1;

    var steps = Math.min(maxCount, 4);
    for (var s = 0; s <= steps; s++) {
      var value = Math.round((maxCount / steps) * s);
      var y = paddingTop + plotH - (plotH * (value / maxCount));
      ctx.beginPath();
      ctx.moveTo(paddingLeft, y + 0.5);
      ctx.lineTo(paddingLeft + plotW, y + 0.5);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(String(value), paddingLeft - 7, y + 4);
    }

    var slot = plotW / CATEGORY_KEYS.length;
    var barW = Math.min(46, slot * 0.56);

    CATEGORY_KEYS.forEach(function (key, i) {
      var value = counts[i];
      var barH = maxCount ? (plotH * (value / maxCount)) : 0;
      var x = paddingLeft + slot * i + (slot - barW) / 2;
      var y = paddingTop + plotH - barH;

      ctx.fillStyle = POOLS[key].color;
      if (barH > 0) {
        var radius = Math.min(4, barH / 2);
        ctx.beginPath();
        ctx.moveTo(x, y + barH);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.lineTo(x + barW - radius, y);
        ctx.quadraticCurveTo(x + barW, y, x + barW, y + radius);
        ctx.lineTo(x + barW, y + barH);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = '#332a3d';
      ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      if (value > 0) ctx.fillText(String(value), x + barW / 2, y - 6);

      ctx.fillStyle = '#6a6275';
      ctx.font = '10px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      var shortLabel = POOLS[key].label.replace('Would you rather', 'Rather').replace('Interview question', 'Interview').replace('Journal prompt', 'Journal').replace('Fun quiz', 'Fun quiz');
      ctx.fillText(shortLabel, x + barW / 2, paddingTop + plotH + 16);
    });

    legendEl.innerHTML = '';
    CATEGORY_KEYS.forEach(function (key, i) {
      var li = document.createElement('li');
      var swatch = document.createElement('span');
      swatch.className = 'rq-swatch';
      swatch.style.background = POOLS[key].color;
      li.appendChild(swatch);
      li.appendChild(document.createTextNode(POOLS[key].label + ' (' + counts[i] + ')'));
      legendEl.appendChild(li);
    });
  }

  function setButtonsEnabled(enabled) {
    copyAllBtn.disabled = !enabled;
    downloadBtn.disabled = !enabled;
  }

  function generate(event) {
    if (event) event.preventDefault();
    clearError();

    var category = categorySelect.value;
    var style = lengthSelect.value;
    var count = readCount();
    if (count === null) {
      return;
    }

    var available = availableCount(category, style);
    if (available === 0) {
      showError('No questions match that style in this category. Try "No preference".');
      return;
    }
    if (count > available) {
      var scope = category === 'all' ? 'all pools' : POOLS[category].label.toLowerCase() + ' questions';
      showError('Only ' + available + ' ' + scope + ' match that style. Reduce the count to ' + available + ' or fewer, or set the style to "No preference".');
      return;
    }

    var items = drawQuestions(category, style, count);
    current = items;
    renderList(items);

    emptyEl.hidden = true;
    chartWrap.hidden = false;
    setButtonsEnabled(true);

    var label = category === 'all' ? 'mixed categories' : POOLS[category].label.toLowerCase();
    statusEl.textContent = items.length + (items.length === 1 ? ' question' : ' questions') + ' drawn from ' + label + '.';

    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () { drawChart(items); });
    } else {
      drawChart(items);
    }
  }

  function resetTool() {
    form.reset();
    countInput.value = '6';
    current = [];
    listEl.innerHTML = '';
    emptyEl.hidden = false;
    chartWrap.hidden = true;
    legendEl.innerHTML = '';
    setButtonsEnabled(false);
    clearError();
    statusEl.textContent = 'Nothing drawn yet — choose a category and press Draw questions.';
    categorySelect.focus();
  }

  form.addEventListener('submit', generate);
  resetBtn.addEventListener('click', resetTool);

  countInput.addEventListener('input', function () {
    clearError();
  });

  copyAllBtn.addEventListener('click', function () {
    if (!current.length) return;
    var text = current.map(function (item, i) {
      return (i + 1) + '. ' + item.text;
    }).join('\n');
    copyText(text).then(function () {
      toast('All ' + current.length + ' questions copied');
    }).catch(function () {
      toast('Copy failed — try the download instead');
    });
  });

  downloadBtn.addEventListener('click', function () {
    if (!current.length) return;
    var lines = ['Random Question Generator — ' + new Date().toLocaleDateString(), ''];
    current.forEach(function (item, i) {
      lines.push((i + 1) + '. ' + item.text + '  [' + POOLS[item.category].label + ']');
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'random-questions.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('Download ready');
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (!current.length || chartWrap.hidden) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.requestAnimationFrame) {
        window.requestAnimationFrame(function () { drawChart(current); });
      } else {
        drawChart(current);
      }
    }, 150);
  });
})();
