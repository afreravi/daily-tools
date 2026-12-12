(function () {
  'use strict';

  var MAX_CHARS = 5000;

  var EMOJI_MAP = {
    hello: '👋', hi: '👋', hey: '👋', bye: '👋', goodbye: '👋', thanks: '🙏', thank: '🙏',
    please: '🙏', sorry: '😔', yes: '✅', no: '❌', ok: '👌', okay: '👌', welcome: '🤝',
    love: '❤️', heart: '❤️', happy: '😄', sad: '😢', angry: '😠', excited: '🤩', tired: '😴',
    sleepy: '😴', confused: '😕', surprised: '😮', scared: '😱', laugh: '😂', laughing: '😂',
    smile: '😊', crying: '😭', cool: '😎', sick: '🤒', hungry: '🍽️', thirsty: '🥤',
    bored: '🥱', nervous: '😬', proud: '😌', lucky: '🍀', hope: '🌟', dream: '💭',
    idea: '💡', think: '🤔', friend: '👫', friends: '👫', family: '👨‍👩‍👧‍👦', baby: '👶',
    boy: '👦', girl: '👧', man: '👨', woman: '👩', king: '👑', queen: '👑', teacher: '🧑‍🏫',
    doctor: '🧑‍⚕️', chef: '👨‍🍳', police: '👮', astronaut: '👨‍🚀', scientist: '🧑‍🔬',
    artist: '🎨', student: '🎓', team: '👥', boss: '🧑‍💼', work: '💼',
    pizza: '🍕', burger: '🍔', coffee: '☕', tea: '🍵', beer: '🍺', wine: '🍷', water: '💧',
    milk: '🥛', bread: '🍞', cake: '🍰', cookie: '🍪', chocolate: '🍫', apple: '🍎',
    banana: '🍌', orange: '🍊', grapes: '🍇', strawberry: '🍓', watermelon: '🍉', egg: '🥚',
    cheese: '🧀', sushi: '🍣', taco: '🌮', pasta: '🍝', rice: '🍚', ice: '🧊',
    icecream: '🍨', candy: '🍬', popcorn: '🍿', breakfast: '🍳', lunch: '🥪', dinner: '🍽️',
    dog: '🐶', cat: '🐱', bird: '🐦', fish: '🐟', horse: '🐴', cow: '🐮', pig: '🐷',
    sheep: '🐑', chicken: '🐔', duck: '🦆', lion: '🦁', tiger: '🐯', bear: '🐻', wolf: '🐺',
    fox: '🦊', monkey: '🐵', elephant: '🐘', mouse: '🐭', rabbit: '🐰', frog: '🐸',
    snake: '🐍', turtle: '🐢', whale: '🐳', dolphin: '🐬', shark: '🦈', butterfly: '🦋',
    bee: '🐝', spider: '🕷️', penguin: '🐧', owl: '🦉', dragon: '🐉',
    sun: '☀️', sunny: '☀️', moon: '🌙', star: '⭐', stars: '⭐', sky: '🌌', cloud: '☁️',
    cloudy: '☁️', rain: '🌧️', rainy: '🌧️', snow: '❄️', snowy: '🌨️', storm: '⛈️',
    wind: '💨', windy: '🌬️', fire: '🔥', tree: '🌳', flower: '🌸', rose: '🌹', leaf: '🍃',
    mountain: '⛰️', beach: '🏖️', ocean: '🌊', sea: '🌊', river: '🏞️', desert: '🏜️',
    forest: '🌲', garden: '🌷', earth: '🌍', world: '🌍', rainbow: '🌈', night: '🌃',
    day: '🌞', morning: '🌅', evening: '🌆', winter: '⛄', summer: '🏖️', spring: '🌱',
    autumn: '🍂', hot: '🥵', cold: '🥶',
    car: '🚗', bus: '🚌', train: '🚆', plane: '✈️', flight: '✈️', bike: '🚲', boat: '⛵',
    ship: '🚢', rocket: '🚀', taxi: '🚕', walk: '🚶', run: '🏃', travel: '🌍', map: '🗺️',
    home: '🏠', house: '🏠', school: '🏫', hospital: '🏥', office: '🏢', city: '🏙️',
    castle: '🏰', hotel: '🏨', store: '🏪', airport: '🛫', station: '🚉',
    phone: '📱', computer: '💻', laptop: '💻', keyboard: '⌨️', camera: '📷', video: '🎥',
    movie: '🎬', music: '🎵', song: '🎶', guitar: '🎸', book: '📚', books: '📚', pen: '✏️',
    write: '✍️', email: '📧', mail: '📬', letter: '💌', package: '📦', gift: '🎁',
    money: '💰', cash: '💵', card: '💳', bank: '🏦', clock: '🕒', time: '⏰', key: '🔑',
    lock: '🔒', light: '💡', battery: '🔋', plug: '🔌', tool: '🔧', gear: '⚙️', chart: '📊',
    data: '📈', code: '💻', bug: '🐛', fix: '🛠️', test: '🧪', science: '🔬', magic: '✨',
    trophy: '🏆', medal: '🏅', target: '🎯', goal: '🎯', win: '🏆', game: '🎮', dice: '🎲',
    puzzle: '🧩', ball: '⚽', basketball: '🏀', football: '🏈', soccer: '⚽', tennis: '🎾',
    golf: '⛳', swim: '🏊', gym: '🏋️', yoga: '🧘', dance: '💃', sing: '🎤', party: '🎉',
    birthday: '🎂', wedding: '💒', holiday: '🎄', christmas: '🎄', halloween: '🎃',
    fast: '⚡', slow: '🐢', up: '⬆️', down: '⬇️', left: '⬅️', right: '➡️', check: '✔️',
    warning: '⚠️', question: '❓', answer: '💬', talk: '💬', speak: '🗣️', listen: '👂',
    see: '👀', look: '👀', read: '📖', learn: '🎓', teach: '🧑‍🏫', grow: '🌱', start: '🚀',
    stop: '🛑', go: '🚦', wait: '⏳', done: '✅', new: '✨', best: '🥇', winner: '🏆'
  };

  var REVERSE = {};
  Object.keys(EMOJI_MAP).forEach(function (word) {
    var symbol = EMOJI_MAP[word];
    if (!REVERSE[symbol] || word.length < REVERSE[symbol].length) {
      REVERSE[symbol] = word;
    }
  });
  Object.keys(REVERSE).forEach(function (symbol) {
    var bare = symbol.replace(/\uFE0F/g, '');
    if (bare !== symbol && !REVERSE[bare]) REVERSE[bare] = REVERSE[symbol];
  });

  var SAMPLES = {
    text: 'Good morning! I love pizza with my friends on a sunny beach day. We will travel by train, drink coffee and take a photo of the ocean before the rain comes.',
    emoji: '🍕 ❤️ ☀️ 🏖️ 🚆 ☕ 📷 🌊'
  };

  var state = { mode: 'text', lastResult: '' };

  var el = {
    source: document.getElementById('sourceText'),
    sourceLabel: document.getElementById('sourceLabel'),
    help: document.getElementById('sourceHelp'),
    modeText: document.getElementById('modeText'),
    modeEmoji: document.getElementById('modeEmoji'),
    density: document.getElementById('density'),
    keepWords: document.getElementById('keepWords'),
    emojiOptions: document.getElementById('emojiOptions'),
    optionsNote: document.getElementById('optionsNote'),
    result: document.getElementById('resultText'),
    status: document.getElementById('statusLine'),
    copy: document.getElementById('copyBtn'),
    sample: document.getElementById('sampleBtn'),
    clear: document.getElementById('clearBtn'),
    statWords: document.getElementById('statWords'),
    statEmoji: document.getElementById('statEmoji'),
    statCoverage: document.getElementById('statCoverage'),
    statLabel1: document.getElementById('statLabel1'),
    statLabel2: document.getElementById('statLabel2'),
    chart: document.getElementById('chart'),
    chartEmpty: document.getElementById('chartEmpty'),
    chartHint: document.getElementById('chartHint')
  };

  function hashValue(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function lookup(word) {
    var key = word.toLowerCase();
    if (EMOJI_MAP[key]) return EMOJI_MAP[key];
    if (key.length > 3 && key.slice(-1) === 's' && EMOJI_MAP[key.slice(0, -1)]) {
      return EMOJI_MAP[key.slice(0, -1)];
    }
    return null;
  }

  function selected(seed, density) {
    if (density === 'heavy') return true;
    var bucket = hashValue(seed) % 100;
    return density === 'light' ? bucket < 34 : bucket < 72;
  }

  function translateToEmoji(text, density, keepWords) {
    var words = text.match(/[A-Za-z']+/g) || [];
    var emojiCount = 0;
    var output = text.replace(/[A-Za-z']+/g, function (word, offset) {
      var symbol = lookup(word);
      if (!symbol) return word;
      if (!selected(word + ':' + offset + ':' + word.length, density)) return word;
      emojiCount += 1;
      return keepWords ? word + ' ' + symbol : symbol;
    });
    return { text: output, emojiCount: emojiCount, wordCount: words.length, recognised: emojiCount };
  }

  function translateToText(text) {
    var keys = Object.keys(REVERSE).sort(function (a, b) { return b.length - a.length; });
    var pattern = new RegExp('(' + keys.map(function (k) {
      return k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }).join('|') + ')', 'gu');
    var recognised = 0;
    var totalEmoji = countEmoji(text);
    var lines = text.split('\n').map(function (line) {
      var replaced = line.replace(pattern, function (symbol) {
        recognised += 1;
        return ' ' + REVERSE[symbol] + ' ';
      });
      return replaced.replace(/[ \t]{2,}/g, ' ').trim();
    });
    var joined = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return { text: joined, emojiCount: totalEmoji, wordCount: 0, recognised: recognised };
  }

  function countEmoji(text) {
    var matches = text.match(/\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*/gu);
    return matches ? matches.length : 0;
  }

  function lineCoverage(source, mode, density, keepWords) {
    var lines = source.split('\n').filter(function (line) { return line.trim() !== ''; });
    return lines.map(function (line) {
      if (mode === 'emoji') {
        var total = countEmoji(line);
        var keys = Object.keys(REVERSE);
        var hit = 0;
        keys.forEach(function (symbol) {
          var parts = line.split(symbol).length - 1;
          if (parts > 0) hit += parts;
        });
        return total === 0 ? 0 : Math.min(100, Math.round((hit / total) * 100));
      }
      var words = line.match(/[A-Za-z']+/g) || [];
      if (words.length === 0) return 0;
      var matched = 0;
      words.forEach(function (word, i) {
        if (lookup(word) && selected(word + ':' + i + ':' + word.length, density)) matched += 1;
      });
      return Math.round((matched / words.length) * 100);
    });
  }

  function renderChart(source, mode) {
    var values = source.trim() === '' ? [] : lineCoverage(source, mode, el.density.value, el.keepWords.checked);
    el.chart.innerHTML = '';
    if (values.length === 0) {
      el.chartEmpty.hidden = false;
      el.chart.setAttribute('aria-label', 'No data to chart yet');
      return;
    }
    el.chartEmpty.hidden = true;
    var summary = [];
    values.slice(0, 12).forEach(function (value, index) {
      var row = document.createElement('div');
      row.className = 'chart-row';

      var label = document.createElement('span');
      label.className = 'chart-index';
      label.textContent = 'L' + (index + 1);

      var track = document.createElement('span');
      track.className = 'chart-track';
      var fill = document.createElement('span');
      fill.className = 'chart-fill' + (value < 25 ? ' is-low' : '');
      fill.style.width = value + '%';
      track.appendChild(fill);

      var amount = document.createElement('span');
      amount.className = 'chart-value';
      amount.textContent = value + '%';

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(amount);
      el.chart.appendChild(row);
      summary.push('line ' + (index + 1) + ': ' + value + ' percent');
    });
    el.chart.setAttribute('aria-label', 'Emoji coverage by line — ' + summary.join(', '));
  }

  function setStatus(message, isError) {
    el.status.textContent = message || '';
    el.status.classList.toggle('is-error', Boolean(isError));
  }

  function setStats(first, second, coverage) {
    el.statWords.textContent = String(first);
    el.statEmoji.textContent = String(second);
    el.statCoverage.textContent = Math.min(100, coverage || 0) + '%';
  }

  function run() {
    var source = el.source.value;
    var mode = state.mode;
    renderChart(source, mode);

    if (source.trim() === '') {
      state.lastResult = '';
      el.result.textContent = 'Your translation will appear here.';
      setStats(0, 0, 0);
      setStatus('Type or paste some text to begin.');
      return;
    }

    if (source.length > MAX_CHARS) {
      state.lastResult = '';
      el.result.textContent = 'Text is too long to translate.';
      setStats(0, 0, 0);
      setStatus('That is ' + source.length.toLocaleString() + ' characters. The limit is ' +
        MAX_CHARS.toLocaleString() + ' — trim it and try again.', true);
      return;
    }

    var out;
    if (mode === 'text') {
      out = translateToEmoji(source, el.density.value, el.keepWords.checked);
      el.result.textContent = out.text;
      setStats(out.wordCount, out.emojiCount,
        out.wordCount ? Math.round((out.emojiCount / out.wordCount) * 100) : 0);
      if (out.emojiCount === 0) {
        setStatus('No dictionary words found. Try everyday nouns such as pizza, rain, dog or rocket.');
      } else {
        setStatus('Matched ' + out.emojiCount + ' of ' + out.wordCount + ' words.');
      }
    } else {
      out = translateToText(source);
      el.result.textContent = out.text || 'Nothing to decode yet.';
      setStats(out.emojiCount, (out.text.match(/[A-Za-z']+/g) || []).length,
        out.emojiCount ? Math.round((out.recognised / out.emojiCount) * 100) : 0);
      if (out.recognised === 0) {
        setStatus('No known emoji found in that text. Paste a message made of emoji and try again.');
      } else {
        setStatus('Decoded ' + out.recognised + ' of ' + out.emojiCount + ' emoji.');
      }
    }
    state.lastResult = el.result.textContent;
  }

  function setMode(mode) {
    state.mode = mode;
    var isText = mode === 'text';
    el.modeText.classList.toggle('active', isText);
    el.modeEmoji.classList.toggle('active', !isText);
    el.modeText.setAttribute('aria-pressed', String(isText));
    el.modeEmoji.setAttribute('aria-pressed', String(!isText));
    el.emojiOptions.hidden = !isText;
    el.sourceLabel.textContent = isText ? 'Your text' : 'Emoji message';
    el.source.placeholder = isText
      ? 'I love pizza with friends on a sunny beach day'
      : '🍕 ❤️ ☀️ 🏖️';
    el.help.textContent = isText
      ? 'Up to 5,000 characters. Common words are matched, punctuation is kept as typed.'
      : 'Paste emoji and get the words they stand for. Unknown symbols are left in place.';
    el.statLabel1.textContent = isText ? 'Words in' : 'Emoji in';
    el.statLabel2.textContent = isText ? 'Emoji out' : 'Words out';
    el.chartHint.textContent = isText
      ? 'Share of words in each line that became emoji'
      : 'Share of emoji in each line that were recognised';
    run();
  }

  function copyResult() {
    if (!state.lastResult) {
      setStatus('Nothing to copy yet.', true);
      return;
    }
    var done = function () {
      setStatus('Copied to clipboard.');
      window.setTimeout(function () { setStatus(''); }, 2000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(state.lastResult).then(done, fallbackCopy);
    } else {
      fallbackCopy();
    }
    function fallbackCopy() {
      var area = document.createElement('textarea');
      area.value = state.lastResult;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.left = '-9999px';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        done();
      } catch (err) {
        setStatus('Copy failed — select the result text and copy it manually.', true);
      }
      document.body.removeChild(area);
    }
  }

  el.source.addEventListener('input', run);
  el.density.addEventListener('change', run);
  el.keepWords.addEventListener('change', run);
  el.modeText.addEventListener('click', function () { setMode('text'); });
  el.modeEmoji.addEventListener('click', function () { setMode('emoji'); });
  el.copy.addEventListener('click', copyResult);
  el.sample.addEventListener('click', function () {
    el.source.value = SAMPLES[state.mode];
    run();
    el.source.focus();
  });
  el.clear.addEventListener('click', function () {
    el.source.value = '';
    run();
    el.source.focus();
  });

  setMode('text');
}());
