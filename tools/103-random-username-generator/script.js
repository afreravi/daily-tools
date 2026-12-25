(function () {
  'use strict';

  var STYLES = {
    gamer: {
      label: 'gamer tag',
      separator: '',
      casing: 'title',
      first: ['Shadow', 'Neon', 'Frost', 'Turbo', 'Glitch', 'Rogue', 'Pixel', 'Venom', 'Cosmic', 'Blaze', 'Void', 'Iron', 'Toxic', 'Hyper', 'Crimson', 'Storm', 'Lunar', 'Sly'],
      second: ['Slayer', 'Wolf', 'Sniper', 'Ninja', 'Raptor', 'Reaper', 'Ranger', 'Phantom', 'Bolt', 'Strike', 'Hunter', 'Wizard', 'Squad', 'Fang', 'Drift', 'Claw']
    },
    professional: {
      label: 'professional handle',
      separator: '.',
      casing: 'lower',
      first: ['Jordan', 'Avery', 'Morgan', 'Riley', 'Casey', 'Quinn', 'Rowan', 'Skyler', 'Emerson', 'Harper', 'Elliot', 'Sage', 'Noor', 'Devin'],
      second: ['Reed', 'Foster', 'Mercer', 'Lang', 'Vance', 'Hollis', 'Barrett', 'Keene', 'Nolan', 'Pace', 'Shaw', 'Wells', 'Hart', 'Ellery']
    },
    aesthetic: {
      label: 'aesthetic name',
      separator: '_',
      casing: 'lower',
      first: ['velvet', 'moon', 'satin', 'peach', 'lilac', 'misty', 'dawn', 'glow', 'aqua', 'silk', 'amber', 'opal', 'dusk', 'fern'],
      second: ['haze', 'petals', 'dream', 'cloud', 'echo', 'drift', 'lure', 'wave', 'grace', 'whisper', 'tone', 'tide']
    },
    cute: {
      label: 'cute name',
      separator: '',
      casing: 'lower',
      first: ['little', 'sleepy', 'fluffy', 'cozy', 'bubble', 'honey', 'sunny', 'cuddle', 'tiny', 'peachy', 'wobbly', 'marsh'],
      second: ['bear', 'bunny', 'bean', 'cloud', 'sprout', 'puff', 'button', 'muffin', 'peach', 'star', 'dove', 'pea']
    },
    fantasy: {
      label: 'fantasy name',
      separator: '',
      casing: 'title',
      first: ['Elara', 'Thorne', 'Ash', 'Sylvan', 'Nyx', 'Arden', 'Fable', 'Grimm', 'Ember', 'Isolde', 'Corvin', 'Mire'],
      second: ['Wanderer', 'Whisper', 'Thorn', 'Song', 'Vale', 'Rune', 'Hollow', 'Keeper', 'Dawn', 'Shard', 'Glade', 'Omen']
    },
    tech: {
      label: 'techy name',
      separator: '-',
      casing: 'lower',
      first: ['byte', 'cyber', 'data', 'core', 'sync', 'stack', 'loop', 'node', 'kernel', 'vector', 'proto', 'cache'],
      second: ['hive', 'lab', 'forge', 'grid', 'ops', 'signal', 'shift', 'relay', 'patch', 'bridge']
    }
  };

  var state = {
    names: [],
    limit: 20,
    recent: []
  };

  var form = document.getElementById('username-form');
  var errorBox = document.getElementById('form-error');
  var list = document.getElementById('result-list');
  var meta = document.getElementById('result-meta');
  var chartWrap = document.getElementById('chart-wrap');

  function randomInt(max) {
    return Math.floor(Math.random() * max);
  }

  function pick(arr) {
    return arr[randomInt(arr.length)];
  }

  function shuffle(arr) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = randomInt(i + 1);
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function applyCase(word, casing) {
    if (!word) return '';
    if (casing === 'upper') return word.toUpperCase();
    if (casing === 'lower') return word.toLowerCase();
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  }

  function joinParts(parts, sep, casing) {
    return parts
      .filter(function (part) { return part && part.length; })
      .map(function (part) { return applyCase(part, casing); })
      .join(sep);
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.textContent = '';
    errorBox.hidden = true;
  }

  function numberSuffix() {
    var width = randomInt(2) === 0 ? 2 : 3;
    var min = Math.pow(10, width - 1);
    return String(randomInt(Math.pow(10, width) - min) + min);
  }

  function buildName(config, used) {
    var firstPool = shuffle(config.styleData.first);
    var secondPool = shuffle(config.styleData.second);
    var base = config.keyword || null;

    for (var attempt = 0; attempt < 60; attempt++) {
      var head = base || pick(firstPool);
      for (var i = 0; i < secondPool.length; i++) {
        var plain = joinParts([head, secondPool[i]], config.separator, config.casing);
        var options = config.withNumbers ? [plain + numberSuffix(), plain] : [plain];
        for (var k = 0; k < options.length; k++) {
          var candidate = options[k];
          if (candidate.length <= config.limit && used.indexOf(candidate) === -1 && state.recent.indexOf(candidate) === -1) {
            return candidate;
          }
        }
      }
    }

    for (var fallback = 0; fallback < 120; fallback++) {
      var word = applyCase(base || pick(firstPool), config.casing);
      var solo = config.withNumbers ? word + numberSuffix() : word;
      if (solo.length <= config.limit && used.indexOf(solo) === -1 && state.recent.indexOf(solo) === -1) {
        return solo;
      }
    }
    return null;
  }

  function readConfig() {
    var countRaw = document.getElementById('count').value.trim();
    var count = Number(countRaw);
    if (!countRaw.length || !isFinite(count) || Math.floor(count) !== count || count < 1 || count > 20) {
      showError('Enter a whole number of usernames between 1 and 20.');
      document.getElementById('count').focus();
      return null;
    }

    var keywordRaw = document.getElementById('keyword').value.trim();
    var keyword = '';
    if (keywordRaw.length) {
      keyword = keywordRaw.replace(/[^A-Za-z0-9]/g, '');
      if (!keyword.length) {
        showError('Your own word must contain at least one letter or number.');
        document.getElementById('keyword').focus();
        return null;
      }
    }

    var limit = parseInt(document.getElementById('platform').value, 10);
    if (keyword.length && keyword.length > limit) {
      showError('Your own word is ' + keyword.length + ' characters, longer than the ' + limit + '-character limit. Shorten it or pick a platform with a higher limit.');
      return null;
    }

    var styleKey = document.getElementById('style').value;
    var styleData = STYLES[styleKey] || STYLES.gamer;
    var separatorChoice = document.getElementById('separator').value;
    var casingChoice = document.getElementById('casing').value;

    return {
      count: count,
      keyword: keyword,
      limit: limit,
      styleKey: styleKey,
      styleData: styleData,
      separator: separatorChoice === 'auto' ? styleData.separator : (separatorChoice === 'none' ? '' : (separatorChoice === 'underscore' ? '_' : (separatorChoice === 'dot' ? '.' : '-'))),
      casing: casingChoice === 'auto' ? styleData.casing : casingChoice,
      withNumbers: document.getElementById('numbers').checked
    };
  }

  function generate() {
    clearError();
    var config = readConfig();
    if (!config) return;

    var used = [];
    for (var i = 0; i < config.count; i++) {
      var name = buildName(config, used);
      if (!name) break;
      used.push(name);
    }

    if (!used.length) {
      showError('No name fits that limit. Raise the platform limit or remove your own word.');
      return;
    }

    state.names = used;
    state.limit = config.limit;
    state.recent = state.recent.concat(used).slice(-240);

    renderList(config);
    renderChart();
  }

  function renderList(config) {
    list.innerHTML = '';
    state.names.forEach(function (name, index) {
      var li = document.createElement('li');
      li.className = 'un-item';

      var label = document.createElement('span');
      label.className = 'un-name';
      label.textContent = name;

      var right = document.createElement('span');
      right.className = 'd-flex align-items-center';

      var len = document.createElement('span');
      len.className = 'un-len mr-2';
      len.textContent = name.length + '/' + config.limit;

      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'un-copy';
      button.textContent = 'Copy';
      button.setAttribute('aria-label', 'Copy username ' + name);
      button.addEventListener('click', function () {
        copyText(name, button);
      });

      right.appendChild(len);
      right.appendChild(button);
      li.appendChild(label);
      li.appendChild(right);
      list.appendChild(li);
    });

    var shortfall = config.count - state.names.length;
    var metaText = state.names.length + (state.names.length === 1 ? ' username' : ' usernames') +
      ' · ' + config.styleData.label + ' · limit ' + config.limit + ' characters';
    if (shortfall > 0) {
      metaText += ' · ' + shortfall + ' fewer than requested — the word bank ran dry at this length';
    }
    meta.innerHTML = '';
    meta.appendChild(document.createTextNode(metaText));
  }

  function renderChart() {
    chartWrap.innerHTML = '';
    if (!state.names.length) {
      chartWrap.innerHTML = '<p class="un-chart-empty small mb-0">Generate a batch to see how each handle measures against the limit.</p>';
      return;
    }

    var ns = 'http://www.w3.org/2000/svg';
    var rowHeight = 24;
    var labelWidth = 42;
    var chartWidth = 100;
    var barSpace = chartWidth - labelWidth - 8;
    var scaleMax = Math.max(state.limit, Math.max.apply(null, state.names.map(function (n) { return n.length; }))) * 1.08;
    var height = state.names.length * rowHeight + 26;

    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + chartWidth + ' ' + height);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Bar chart of username lengths against the ' + state.limit + ' character limit');

    state.names.forEach(function (name, i) {
      var y = i * rowHeight + 6;
      var text = document.createElementNS(ns, 'text');
      text.setAttribute('x', '0');
      text.setAttribute('y', y + 8);
      text.setAttribute('class', 'un-axis-label');
      text.textContent = name.length > 14 ? name.slice(0, 13) + '…' : name;
      svg.appendChild(text);

      var width = Math.max(0.8, (name.length / scaleMax) * barSpace);
      var rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', labelWidth);
      rect.setAttribute('y', y);
      rect.setAttribute('width', width);
      rect.setAttribute('height', 12);
      rect.setAttribute('rx', '3');
      rect.setAttribute('fill', '#9a55c9');
      rect.setAttribute('class', 'un-bar');
      rect.setAttribute('tabindex', '0');
      rect.setAttribute('role', 'button');
      rect.setAttribute('aria-label', name + ', ' + name.length + ' of ' + state.limit + ' characters. Activate to copy.');
      var title = document.createElementNS(ns, 'title');
      title.textContent = name + ' — ' + name.length + '/' + state.limit + ' characters (click to copy)';
      rect.appendChild(title);
      rect.addEventListener('click', function () { copyText(name, null); });
      rect.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          copyText(name, null);
        }
      });
      svg.appendChild(rect);
    });

    var limitX = labelWidth + (state.limit / scaleMax) * barSpace;
    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', limitX);
    line.setAttribute('y1', '0');
    line.setAttribute('x2', limitX);
    line.setAttribute('y2', String(state.names.length * rowHeight + 2));
    line.setAttribute('stroke', '#46066f');
    line.setAttribute('stroke-width', '0.5');
    line.setAttribute('stroke-dasharray', '2 2');
    svg.appendChild(line);

    var limitLabel = document.createElementNS(ns, 'text');
    limitLabel.setAttribute('x', Math.min(limitX + 1, chartWidth - 12));
    limitLabel.setAttribute('y', String(state.names.length * rowHeight + 18));
    limitLabel.setAttribute('class', 'un-axis-label');
    limitLabel.textContent = 'limit ' + state.limit;
    svg.appendChild(limitLabel);

    chartWrap.appendChild(svg);
  }

  function copyText(text, button) {
    function done() {
      if (!button) return;
      var original = 'Copy';
      button.textContent = 'Copied';
      button.classList.add('is-done');
      window.setTimeout(function () {
        button.textContent = original;
        button.classList.remove('is-done');
      }, 1200);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      showError('Copying is blocked in this browser. Select the username and copy it manually.');
    }
    document.body.removeChild(area);
  }

  document.getElementById('copy-all').addEventListener('click', function () {
    if (!state.names.length) {
      showError('Generate a batch first, then copy all of it.');
      return;
    }
    clearError();
    copyText(state.names.join('\n'), null);
    this.textContent = 'Copied all';
    var self = this;
    window.setTimeout(function () { self.textContent = 'Copy all'; }, 1400);
  });

  document.getElementById('download').addEventListener('click', function () {
    if (!state.names.length) {
      showError('Generate a batch first, then download it.');
      return;
    }
    clearError();
    var blob = new Blob([state.names.join('\n') + '\n'], { type: 'text/plain' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'usernames.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    generate();
  });

  document.getElementById('style').addEventListener('change', function () {
    clearError();
    if (state.names.length) generate();
  });

  document.getElementById('platform').addEventListener('change', function () {
    clearError();
    if (state.names.length) generate();
  });

  generate();
})();
