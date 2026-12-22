(function () {
  'use strict';

  var AUDIENCES = {
    beginners: { label: 'complete beginners', short: 'beginners' },
    hobbyists: { label: 'hobbyists going deeper', short: 'hobbyists' },
    professionals: { label: 'working professionals', short: 'professionals' },
    owners: { label: 'small business owners', short: 'owners' },
    parents: { label: 'parents and families', short: 'parents' },
    students: { label: 'students', short: 'students' }
  };

  var FALLBACK_SUBJECTS = [
    'content marketing', 'small business growth', 'personal finance',
    'productivity habits', 'freelance work', 'home cooking'
  ];

  var TEMPLATES = [
    // Foundations
    { angle: 'Foundations', intents: ['informational'], formats: ['howto', 'listicle', 'opinion'], title: '{Topic} for {audience}: what actually matters first', keyword: 'what is {topic}' },
    { angle: 'Foundations', intents: ['informational'], formats: ['howto', 'listicle'], title: 'The {topic} terms {audience} keep hearing (and what they mean)', keyword: '{topic} glossary for beginners' },
    { angle: 'Foundations', intents: ['informational'], formats: ['howto', 'comparison'], title: 'How {topic} works, explained without the jargon', keyword: 'how does {topic} work' },
    { angle: 'Foundations', intents: ['informational'], formats: ['listicle', 'opinion'], title: 'Five things nobody tells {audience} about {topic}', keyword: '{topic} mistakes beginners make' },

    // Walkthrough
    { angle: 'Walkthrough', intents: ['informational', 'transactional'], formats: ['howto'], title: 'How to start with {topic} in one afternoon', keyword: 'how to start {topic}' },
    { angle: 'Walkthrough', intents: ['informational', 'transactional'], formats: ['howto', 'listicle'], title: '{Topic} step by step: a walkthrough {audienceShort} can follow', keyword: '{topic} step by step guide' },
    { angle: 'Walkthrough', intents: ['transactional'], formats: ['howto'], title: 'A repeatable {topic} routine you can run every week', keyword: '{topic} routine' },
    { angle: 'Walkthrough', intents: ['informational'], formats: ['howto'], title: 'Fixing the three most common {topic} problems', keyword: '{topic} troubleshooting' },
    { angle: 'Walkthrough', intents: ['informational', 'transactional'], formats: ['howto', 'listicle'], title: 'What a realistic {topic} budget looks like', keyword: '{topic} cost breakdown' },

    // Comparison
    { angle: 'Comparison', intents: ['commercial'], formats: ['comparison'], title: '{Topic} options compared: which one fits {audience}?', keyword: 'best {topic} for beginners' },
    { angle: 'Comparison', intents: ['commercial'], formats: ['comparison', 'listicle'], title: 'Cheap versus premium {topic}: where the money actually goes', keyword: '{topic} cheap vs expensive' },
    { angle: 'Comparison', intents: ['commercial'], formats: ['comparison'], title: 'The {topic} checklist to use before you spend anything', keyword: '{topic} buying guide' },
    { angle: 'Comparison', intents: ['commercial', 'informational'], formats: ['comparison', 'listicle'], title: 'Two popular {topic} approaches, tested side by side', keyword: '{topic} comparison' },

    // Proof
    { angle: 'Proof', intents: ['informational'], formats: ['case', 'any'], title: 'What changed after 90 days of {topic}: a real log', keyword: '{topic} results after 90 days' },
    { angle: 'Proof', intents: ['informational'], formats: ['case'], title: 'A {topic} case study: the plan, the cost, the outcome', keyword: '{topic} case study' },
    { angle: 'Proof', intents: ['informational'], formats: ['case', 'listicle'], title: 'Before and after: {topic} lessons from one project', keyword: '{topic} before and after' },
    { angle: 'Proof', intents: ['informational'], formats: ['case', 'opinion'], title: 'What I got wrong about {topic} (and what I do now)', keyword: '{topic} lessons learned' },

    // Opinion
    { angle: 'Opinion', intents: ['informational'], formats: ['opinion'], title: 'The {topic} advice that sounds smart but is not', keyword: '{topic} myths' },
    { angle: 'Opinion', intents: ['informational'], formats: ['opinion', 'listicle'], title: 'Why {audienceShort} should ignore most {topic} advice', keyword: '{topic} advice for beginners' },
    { angle: 'Opinion', intents: ['informational'], formats: ['opinion'], title: 'Is {topic} still worth it in 2026?', keyword: 'is {topic} worth it' },
    { angle: 'Opinion', intents: ['informational', 'commercial'], formats: ['opinion', 'comparison'], title: 'The hidden cost of doing {topic} the lazy way', keyword: '{topic} hidden costs' },

    // Tools
    { angle: 'Tools', intents: ['navigational', 'transactional'], formats: ['howto', 'listicle'], title: 'The {topic} tools {audienceShort} can set up today', keyword: '{topic} tools' },
    { angle: 'Tools', intents: ['navigational'], formats: ['listicle', 'comparison'], title: 'A free {topic} toolkit: templates, calculators and checklists', keyword: 'free {topic} templates' },
    { angle: 'Tools', intents: ['transactional', 'navigational'], formats: ['howto', 'any'], title: 'Build a one-page {topic} plan in ten minutes', keyword: '{topic} template' }
  ];

  var el = {
    form: document.getElementById('topic-form'),
    niche: document.getElementById('niche'),
    audience: document.getElementById('audience'),
    format: document.getElementById('format'),
    goal: document.getElementById('goal'),
    count: document.getElementById('count'),
    error: document.getElementById('form-error'),
    status: document.getElementById('status'),
    list: document.getElementById('idea-list'),
    chart: document.getElementById('angle-chart'),
    copy: document.getElementById('copy-all'),
    csv: document.getElementById('download-csv')
  };

  var currentIdeas = [];

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function fill(template, subject, audienceLabel, audienceShort) {
    return template
      .replace(/\{Topic\}/g, capitalize(subject))
      .replace(/\{topic\}/g, subject)
      .replace(/\{audienceShort\}/g, audienceShort)
      .replace(/\{audience\}/g, audienceLabel);
  }

  function pickCount(raw) {
    var value = parseInt(raw, 10);
    if (isNaN(value)) {
      return { count: 6, message: 'That idea count was not a number, so we used 6.' };
    }
    if (value < 1) {
      return { count: 1, message: 'Idea count raised to the minimum of 1.' };
    }
    if (value > 12) {
      return { count: 12, message: 'Idea count capped at the maximum of 12.' };
    }
    return { count: value, message: '' };
  }

  function buildPool(format, goal) {
    var exact = [];
    var sameFormat = [];
    var sameGoal = [];
    var rest = [];

    TEMPLATES.forEach(function (t) {
      var formatOk = format === 'any' || t.formats.indexOf(format) !== -1 || t.formats.indexOf('any') !== -1;
      var goalOk = goal === 'any' || t.intents.indexOf(goal) !== -1;
      if (formatOk && goalOk) { exact.push(t); }
      else if (formatOk) { sameFormat.push(t); }
      else if (goalOk) { sameGoal.push(t); }
      else { rest.push(t); }
    });

    return [shuffle(exact), shuffle(sameFormat), shuffle(sameGoal), shuffle(rest)];
  }

  function generate(options) {
    var tiers = buildPool(options.format, options.goal);
    var chosen = [];
    var used = {};

    tiers.forEach(function (tier) {
      tier.forEach(function (t) {
        if (chosen.length >= options.count) { return; }
        if (used[t.title]) { return; }
        used[t.title] = true;
        chosen.push(t);
      });
    });

    return chosen.map(function (t) {
      return {
        angle: t.angle,
        headline: fill(t.title, options.subject, options.audienceLabel, options.audienceShort),
        keyword: fill(t.keyword, options.subject, options.audienceShort, options.audienceShort),
        audience: options.audienceLabel
      };
    });
  }

  function renderIdeas(ideas) {
    el.list.innerHTML = '';
    if (!ideas.length) {
      var empty = document.createElement('li');
      empty.className = 'bt-empty';
      empty.textContent = 'No ideas yet. Choose your options and press Generate topic ideas.';
      el.list.appendChild(empty);
      return;
    }

    ideas.forEach(function (idea) {
      var li = document.createElement('li');
      li.className = 'bt-idea';

      var headline = document.createElement('p');
      headline.className = 'bt-idea-headline';
      headline.textContent = idea.headline;

      var meta = document.createElement('p');
      meta.className = 'bt-idea-meta';
      var tag = document.createElement('span');
      tag.className = 'bt-tag';
      tag.textContent = idea.angle;
      meta.appendChild(tag);
      meta.appendChild(document.createTextNode('keyword: ' + idea.keyword + ' · for ' + idea.audience));

      li.appendChild(headline);
      li.appendChild(meta);
      el.list.appendChild(li);
    });
  }

  function drawChart(ideas) {
    var canvas = el.chart;
    var ctx = canvas.getContext('2d');
    var ratio = window.devicePixelRatio || 1;
    var width = canvas.clientWidth || canvas.parentNode.clientWidth || 480;
    var height = 150;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    if (!ideas.length) {
      ctx.fillStyle = '#6b6478';
      ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
      ctx.fillText('Generate a batch to see the angle mix.', 4, height / 2);
      return;
    }

    var counts = {};
    ideas.forEach(function (idea) {
      counts[idea.angle] = (counts[idea.angle] || 0) + 1;
    });

    var labels = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    var max = Math.max.apply(null, labels.map(function (l) { return counts[l]; }));
    var colors = ['#60089c', '#7c2fb8', '#9852cf', '#b47be0', '#d0a8ee', '#e7d3f8'];
    var rowHeight = height / labels.length;
    var labelWidth = Math.min(110, width * 0.34);
    var barSpace = width - labelWidth - 34;

    ctx.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';
    ctx.textBaseline = 'middle';

    labels.forEach(function (label, i) {
      var y = i * rowHeight + rowHeight / 2;
      var barWidth = Math.max(6, (counts[label] / max) * barSpace);

      ctx.fillStyle = '#4a4256';
      ctx.fillText(label, 0, y);

      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(labelWidth, y - rowHeight * 0.28, barWidth, rowHeight * 0.56);

      ctx.fillStyle = '#241a2e';
      ctx.fillText(String(counts[label]), labelWidth + barWidth + 8, y);
    });

    canvas.setAttribute('aria-label', 'Bar chart of angle mix: ' + labels.map(function (l) {
      return l + ' ' + counts[l];
    }).join(', '));
  }

  function ideaAsText(idea, index) {
    return (index + 1) + '. ' + idea.headline + '\n   Angle: ' + idea.angle +
      '\n   Keyword: ' + idea.keyword + '\n   Audience: ' + idea.audience;
  }

  function setStatus(message) {
    el.status.textContent = message;
  }

  function copyText(text, button) {
    var done = function (ok) {
      var original = button.textContent;
      button.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      window.setTimeout(function () { button.textContent = original; }, 1800);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
      return;
    }
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.left = '-9999px';
    document.body.appendChild(area);
    area.select();
    try { done(document.execCommand('copy')); } catch (err) { done(false); }
    document.body.removeChild(area);
  }

  function csvEscape(value) {
    return '"' + String(value).replace(/"/g, '""') + '"';
  }

  function downloadCsv() {
    if (!currentIdeas.length) {
      setStatus('Generate a batch first, then download it as CSV.');
      return;
    }
    var rows = [['Headline', 'Angle', 'Keyword', 'Audience'].map(csvEscape).join(',')];
    currentIdeas.forEach(function (idea) {
      rows.push([idea.headline, idea.angle, idea.keyword, idea.audience].map(csvEscape).join(','));
    });

    var blob = new Blob([rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'blog-topic-ideas.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () { URL.revokeObjectURL(link.href); }, 2000);
  }

  el.form.addEventListener('submit', function (event) {
    event.preventDefault();

    var audienceKey = AUDIENCES[el.audience.value] ? el.audience.value : 'beginners';
    var countResult = pickCount(el.count.value);
    var niche = el.niche.value.trim().replace(/\s+/g, ' ');
    var usedFallback = false;

    if (niche.length > 60) {
      niche = niche.slice(0, 60).trim();
      el.niche.value = niche;
    }
    if (!niche) {
      niche = FALLBACK_SUBJECTS[Math.floor(Math.random() * FALLBACK_SUBJECTS.length)];
      usedFallback = true;
    }

    el.count.value = countResult.count;
    el.error.textContent = countResult.message;

    var options = {
      subject: niche,
      audienceLabel: AUDIENCES[audienceKey].label,
      audienceShort: AUDIENCES[audienceKey].short,
      format: el.format.value,
      goal: el.goal.value,
      count: countResult.count
    };

    currentIdeas = generate(options);
    renderIdeas(currentIdeas);
    drawChart(currentIdeas);

    var message = currentIdeas.length + (currentIdeas.length === 1 ? ' idea' : ' ideas') +
      ' for ' + options.audienceLabel + ' in ' + niche + '.';
    if (usedFallback) {
      message += ' No niche entered, so a broad subject was used.';
    }
    setStatus(message);
  });

  el.copy.addEventListener('click', function () {
    if (!currentIdeas.length) {
      setStatus('Generate a batch first, then copy it.');
      return;
    }
    var text = currentIdeas.map(ideaAsText).join('\n\n');
    copyText(text, el.copy);
    setStatus('Copied ' + currentIdeas.length + ' ideas to your clipboard.');
  });

  el.csv.addEventListener('click', downloadCsv);

  window.addEventListener('resize', function () {
    drawChart(currentIdeas);
  });

  renderIdeas([]);
  drawChart([]);
})();
