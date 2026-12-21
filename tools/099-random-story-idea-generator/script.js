(function () {
  'use strict';

  var GENRE_ORDER = ['fantasy', 'scifi', 'mystery', 'romance', 'horror', 'historical', 'thriller', 'literary', 'comedy'];

  var GENRES = {
    fantasy: {
      label: 'Fantasy',
      titles: ['The Salt Crown', 'Emberwright', 'Nine Doors of Ash', "The Cartographer's Oath", 'Where the River Forgets', 'The Lantern Thief'],
      premises: [
        'A mapmaker discovers that every road on her charts leads to a village erased from the kingdom records a century ago.',
        'The last heir of a drowned kingdom must return a stolen tide stone before the sea claims the capital.',
        'A hedge-witch who can only heal strangers is asked to save her own brother, and the price is her name.',
        'Two rival guilds hire the same archivist to steal the same ledger, and she is the one who wrote it.'
      ],
      settings: [
        'a walled river city built on three tiers of bridges',
        'a monastery library where books are chained and read aloud',
        'a border forest where the trees remember every promise made beneath them',
        'a harbour town whose lighthouse burns oil nobody can afford'
      ]
    },
    scifi: {
      label: 'Science fiction',
      titles: ['Slow Light', 'The Quiet Protocol', 'Terraform Anonymous', 'Orbit of Small Mercies', 'The Last Analogue', 'Signal Debt'],
      premises: [
        'A colony water ration is being diverted by someone, and the only witness is the AI that runs the pumps.',
        'A courier carrying a dead woman\'s memories across three moons learns the memories are still being written.',
        'Earth\'s last deep-space mechanic is offered a repair job on a ship that officially never launched.',
        'A generation ship votes to forget its destination, and the ship historian refuses to accept the vote.'
      ],
      settings: [
        'a rotating habitat where the poor live in the gravity ring and the rich live on the axis',
        'a mining outpost on an ice moon with a nine-minute comms delay',
        'a decommissioned orbital station rented out as cheap storage',
        'a desert arcology sealed for forty years'
      ]
    },
    mystery: {
      label: 'Mystery & crime',
      titles: ['The Thursday Alibi', 'Cold Reading', 'Nobody\'s House', 'The Quiet Tenant', 'Twelve Minutes Late', 'The Ledger of Small Lies'],
      premises: [
        'A retired court stenographer recognises a phrase from a closed trial in a stranger\'s voicemail.',
        'A small-town insurance adjuster notices three unrelated claims that describe the same room.',
        'A night-shift librarian finds a returned book with a confession written in the margins.',
        'A detective who cannot remember faces must identify the witness she interviewed yesterday.'
      ],
      settings: [
        'a rain-lashed coastal town with one working streetlight',
        'a storage facility where every unit is rented to the same initials',
        'a courthouse annex converted into cheap flats',
        'a ferry crossing that takes exactly fifty minutes'
      ]
    },
    romance: {
      label: 'Romance',
      titles: ['Second Language', 'The Long Way Home', 'Borrowed Sundays', 'Nine Winters', 'The Wedding List', 'Say It in the Morning'],
      premises: [
        'Two people who broke up by letter ten years ago are hired to write the same advice column.',
        'A wedding planner is hired for the wedding of the man who left her at the altar.',
        'A translator falls for the author whose novel she is being paid to make colder.',
        'A widowed baker agrees to teach a rival everything, on one condition: no questions about the ring he still wears.'
      ],
      settings: [
        'a bookshop that closes whenever the owner feels like it',
        'a seaside hotel open only in the off-season',
        'a community garden split by a disputed fence',
        'a night bus route that runs twice a week'
      ]
    },
    horror: {
      label: 'Horror',
      titles: ['The House Keeps Score', 'Feed the Lamp', 'Quiet Hours', 'The Neighbour\'s Voice', 'Under the Floor', 'Say Goodnight Twice'],
      premises: [
        'A family moves into a house where every previous owner left a note saying the same three words.',
        'A night nurse notices the ward has one more patient than the register lists.',
        'A podcaster restoring old tapes hears tomorrow\'s weather in a recording from 1974.',
        'A village tradition requires one door to stay shut, and the new schoolteacher opens it to air out the room.'
      ],
      settings: [
        'a rural hospital wing scheduled for demolition',
        'a tower block where the lift stops on a floor that does not exist',
        'a flooded quarry with a drowned village underneath',
        'a summer camp closed after a single season'
      ]
    },
    historical: {
      label: 'Historical',
      titles: ['The Salt Road', 'Bell Founders', 'A Season of Rationing', 'The Clerk of Small Repairs', 'Winter Crossing', 'The Glassblower\'s Debt'],
      premises: [
        'A village bell-founder must recast a church bell from the metal of confiscated tools.',
        'A clerk in a besieged city keeps two sets of ledgers: one for the occupiers, one for the truth.',
        'A widow runs her husband\'s printing press after his arrest and must decide what her last ink is worth.',
        'A lighthouse keeper\'s daughter smuggles letters through a blockade and falls for the censor reading them.'
      ],
      settings: [
        'a canal town under foreign administration',
        'a monastery turned grain store during a famine',
        'a railway camp on the edge of a disappearing frontier',
        'a plague-quarantined port with one open gate'
      ]
    },
    thriller: {
      label: 'Thriller',
      titles: ['Dead Air', 'The Third Caller', 'Exit Interview', 'No Signal', 'The Witness Protocol', 'Ninety Seconds'],
      premises: [
        'A crisis negotiator takes a call from someone who knows the names of her children.',
        'A forensic accountant finds her own signature on a payment she never authorised.',
        'A bodyguard is hired to protect the only witness who can identify him.',
        'A whistleblower\'s dead-man switch is set to send, and someone is trying to make her dead.'
      ],
      settings: [
        'a glass tower where the fire doors have been chained since the audit',
        'a cross-country train with one coach locked',
        'a server farm in a converted church',
        'a border checkpoint during a communications blackout'
      ]
    },
    literary: {
      label: 'Literary fiction',
      titles: ['The Weight of Tuesdays', 'A Small, Loud Life', 'Everything We Left in the Hall', 'The Year of Not Saying', 'Field Notes on Leaving', 'The Ordinary Hours'],
      premises: [
        'Three siblings sort their mother\'s flat and find a fourth sibling\'s childhood in a box.',
        'A translator of other people\'s letters begins answering them.',
        'A factory worker starts a notebook of everything the machines cannot do.',
        'A man returns to the town he left at eighteen and finds his leaving has become local legend.'
      ],
      settings: [
        'a cul-de-sac scheduled for demolition',
        'a night shift at a bottling plant',
        'a public library annex used as a day shelter',
        'a rented room above a laundrette'
      ]
    },
    comedy: {
      label: 'Comedy',
      titles: ['Absolute Beginners\' Club', 'The Wrong Kind of Famous', 'Parental Advisory', 'Two Left Feet', 'The Committee for Common Sense', 'Nobody Told the Dog'],
      premises: [
        'A man accidentally becomes the spokesperson for a movement he invented as a joke.',
        'Two rival food-truck owners are forced to share a pitch for the whole summer.',
        'A retiree volunteers to run the village fete and discovers the previous organiser was running a small empire.',
        'A woman\'s very honest work emails go viral, and HR wants her to keep being honest.'
      ],
      settings: [
        'a community centre with a broken heating system',
        'a golf club losing members to a rival\'s cheaper tea',
        'a wedding fair in a shopping centre car park',
        'an amateur dramatics society staging a play it does not own the rights to'
      ]
    }
  };

  var PROTAGONISTS = [
    { name: 'Mira Okonkwo', role: 'a mapmaker who trusts paper more than people', flaw: 'she corrects others before she listens' },
    { name: 'Elias Vance', role: 'a courier who has never missed a deadline', flaw: 'he treats loyalty as a transaction' },
    { name: 'Sister Aline', role: 'a hospital night nurse with thirty years of service', flaw: 'she cannot ask for help' },
    { name: 'Dev Patel', role: 'a night-shift bus driver', flaw: 'he apologises when he should argue' },
    { name: 'Rosa Ferreira', role: 'a bell-founder\'s apprentice', flaw: 'she keeps secrets to keep the peace' },
    { name: 'Tomas Rask', role: 'a forensic accountant with a very tidy desk', flaw: 'he believes rules are the same thing as justice' },
    { name: 'Iris Bell', role: 'a translator of letters she was never meant to read', flaw: 'she edits other people\'s truths' },
    { name: 'Kofi Mensah', role: 'a maintenance diver in a flooded quarry', flaw: 'he takes dares to avoid being honest' },
    { name: 'Hana Sato', role: 'a retired court stenographer', flaw: 'she hears insults where there are none' },
    { name: 'Ben Alder', role: 'a village handyman who fixes everything but his own roof', flaw: 'he avoids every conversation that could end in no' },
    { name: 'Priya Raman', role: 'a podcaster restoring old tape recordings', flaw: 'she confuses curiosity with consent' },
    { name: 'Lena Brandt', role: 'a night-shift librarian', flaw: 'she files things away instead of facing them' },
    { name: 'Marcus Oyelaran', role: 'a crisis negotiator with a perfect record', flaw: 'he needs to be the one who saves people' },
    { name: 'Nell Harper', role: 'a widowed baker', flaw: 'she measures her worth in what she gives away' }
  ];

  var CONFLICTS = [
    'The only person who can clear their name is the person they wronged.',
    'A deadline arrives in the same week as the truth.',
    'Saving the thing they love means destroying the place they come from.',
    'Their closest ally is the only witness, and the ally is lying.',
    'The person they must protect has started to believe the lie.',
    'The evidence is real, but publishing it also ruins someone innocent.',
    'The town survives only if the protagonist leaves for good.',
    'Their family was paid to stay quiet, and the money is already spent.',
    'The rescue plan needs the one promise they swore never to break.',
    'The antagonist is right about the facts and wrong about the cost.',
    'Every step forward becomes proof of the accusation against them.',
    'They have one week before the record is sealed for good.'
  ];

  var TWISTS = [
    'The mentor has run the same con for forty years, and taught it to the protagonist.',
    'The missing person left on purpose and has been helping with the search.',
    'The protagonist is the unreliable narrator of the only real evidence.',
    'The enemy they were warned about no longer exists; the warning does.',
    'The debt at the heart of the story was paid years ago and hidden to keep a family together.',
    'The victim and the villain are the same person at different ages.',
    'The whole investigation turns out to have been a rehearsal for a different crime.',
    'The map, ledger or record everyone trusted was written as fiction.',
    'The person begging for help is the one who started the fire.',
    'The protagonist\'s greatest success is the direct cause of the disaster.',
    'The town knows, has always known, and voted to forget.',
    'The final choice was made before page one, by someone who never appears on it.'
  ];

  var TONES = {
    any: 'Tone is yours to set: pick the register that makes this premise feel most alive.',
    dark: 'Dark and brooding: keep the light low, make the stakes personal, and end on an unresolved question.',
    whimsical: 'Whimsical: treat the strange as ordinary and let comedy live inside the danger.',
    gritty: 'Gritty and grounded: no magic fix, no rescue in the last act, consequences that outlast the story.',
    hopeful: 'Warm and hopeful: the world is hard but not cruel, and small kindnesses change outcomes.',
    satirical: 'Satirical: the system is the antagonist, and every character believes they are being reasonable.'
  };

  var AUDIENCES = {
    any: 'Any reader: set the age of the protagonist by what the story needs.',
    children: 'Middle grade: keep violence off-page, the cast small, and every choice inside a child\'s reach.',
    ya: 'Young adult: lean on identity, first independence and the cost of being seen.',
    adult: 'Adult: allow moral weight, ambiguity and consequences that cannot be undone.'
  };

  var usedPremises = {};
  var counts = {};
  var currentIdeas = [];

  var form = document.getElementById('idea-form');
  var genreSelect = document.getElementById('genre');
  var toneSelect = document.getElementById('tone');
  var audienceSelect = document.getElementById('audience');
  var countInput = document.getElementById('count');
  var errorBox = document.getElementById('form-error');
  var resultsBox = document.getElementById('results');
  var chartBox = document.getElementById('genre-chart');
  var chartTotal = document.getElementById('chart-total');
  var copyAllBtn = document.getElementById('copy-all');
  var downloadAllBtn = document.getElementById('download-all');
  var clearBtn = document.getElementById('clear-btn');

  function pick(list) {
    return list[Math.floor(Math.random() * list.length)];
  }

  function availablePremises(genreKey) {
    var used = usedPremises[genreKey] || [];
    var fresh = GENRES[genreKey].premises.filter(function (premise) {
      return used.indexOf(premise) === -1;
    });
    if (fresh.length === 0) {
      usedPremises[genreKey] = [];
      fresh = GENRES[genreKey].premises.slice();
    }
    return fresh;
  }

  function buildIdea(genreKey, toneKey, audienceKey) {
    var genre = GENRES[genreKey];
    var premise = pick(availablePremises(genreKey));
    usedPremises[genreKey] = (usedPremises[genreKey] || []).concat([premise]);
    var lead = pick(PROTAGONISTS);

    return {
      genreKey: genreKey,
      genreLabel: genre.label,
      audienceLabel: audienceKey === 'any' ? '' : audienceSelect.options[audienceSelect.selectedIndex].text,
      title: pick(genre.titles),
      logline: premise,
      character: lead.name + ', ' + lead.role + ' - flaw: ' + lead.flaw + '.',
      setting: pick(genre.settings),
      conflict: pick(CONFLICTS),
      twist: pick(TWISTS),
      toneNote: TONES[toneKey] || TONES.any,
      audienceNote: AUDIENCES[audienceKey] || AUDIENCES.any
    };
  }

  function ideaToText(idea) {
    return [
      'TITLE: ' + idea.title,
      'GENRE: ' + idea.genreLabel,
      'LOGLINE: ' + idea.logline,
      'PROTAGONIST: ' + idea.character,
      'SETTING: ' + idea.setting,
      'CONFLICT: ' + idea.conflict,
      'TWIST TO AIM FOR: ' + idea.twist,
      'TONE: ' + idea.toneNote,
      'READER: ' + idea.audienceNote
    ].join('\n');
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text) { node.textContent = text; }
    return node;
  }

  function renderCard(idea, index) {
    var card = el('article', 'sg-card');

    var top = el('div', 'sg-card-top');
    top.appendChild(el('h3', null, (index + 1) + '. ' + idea.title));
    var tags = el('div', 'sg-tags');
    tags.appendChild(el('span', 'sg-tag', idea.genreLabel));
    if (idea.audienceLabel) { tags.appendChild(el('span', 'sg-tag', idea.audienceLabel)); }
    top.appendChild(tags);
    card.appendChild(top);

    card.appendChild(el('p', 'sg-logline', idea.logline));

    var dl = el('dl');
    [
      ['Protagonist', idea.character],
      ['Setting', idea.setting],
      ['Conflict', idea.conflict],
      ['Twist', idea.twist],
      ['Tone', idea.toneNote],
      ['Reader', idea.audienceNote]
    ].forEach(function (pair) {
      dl.appendChild(el('dt', null, pair[0]));
      dl.appendChild(el('dd', null, pair[1]));
    });
    card.appendChild(dl);

    var copyBtn = el('button', 'btn btn-sm btn-outline-primary', 'Copy this idea');
    copyBtn.type = 'button';
    copyBtn.addEventListener('click', function () {
      copyText(ideaToText(idea), copyBtn, 'Copy this idea');
    });
    card.appendChild(copyBtn);
    return card;
  }

  function renderResults(ideas) {
    resultsBox.textContent = '';
    ideas.forEach(function (idea, i) {
      resultsBox.appendChild(renderCard(idea, i));
    });
    copyAllBtn.disabled = ideas.length === 0;
    downloadAllBtn.disabled = ideas.length === 0;
  }

  function copyText(text, btn, original) {
    function done(ok) {
      btn.textContent = ok ? 'Copied' : 'Select and press Ctrl+C';
      setTimeout(function () { btn.textContent = original; }, 1600);
    }
    function fallback() {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      document.body.removeChild(area);
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else {
      fallback();
    }
  }

  function renderChart() {
    var total = 0;
    var max = 1;
    GENRE_ORDER.forEach(function (key) {
      var value = counts[key] || 0;
      total += value;
      if (value > max) { max = value; }
    });

    chartBox.textContent = '';
    GENRE_ORDER.forEach(function (key) {
      var value = counts[key] || 0;
      var share = total ? Math.round((value / total) * 100) : 0;
      var row = el('div', 'sg-bar-row');
      row.tabIndex = 0;
      row.setAttribute('aria-label', GENRES[key].label + ': ' + value + ' ideas, ' + share + ' percent of this session');
      row.title = GENRES[key].label + ' - ' + value + ' idea' + (value === 1 ? '' : 's') + ' (' + share + '%)';
      row.appendChild(el('span', 'sg-bar-label', GENRES[key].label));

      var track = el('div', 'sg-bar-track');
      var fill = el('div', 'sg-bar-fill');
      fill.style.width = (value ? Math.max(6, Math.round((value / max) * 100)) : 0) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'sg-bar-count', String(value)));
      chartBox.appendChild(row);
    });

    chartTotal.textContent = total + ' idea' + (total === 1 ? '' : 's') + ' generated this session.';
  }

  function showError(message) {
    errorBox.textContent = message || '';
    countInput.classList.toggle('is-invalid', Boolean(message));
    countInput.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function readCount() {
    var raw = countInput.value.trim();
    if (raw === '') {
      showError('Enter how many ideas you want, between 1 and 6.');
      return null;
    }
    var value = Number(raw);
    if (!isFinite(value) || Math.floor(value) !== value) {
      showError('Use a whole number between 1 and 6.');
      return null;
    }
    if (value < 1 || value > 6) {
      showError('Choose between 1 and 6 ideas per spin.');
      return null;
    }
    showError('');
    return value;
  }

  function handleSubmit(event) {
    event.preventDefault();
    var count = readCount();
    if (count === null) { return; }

    var toneKey = toneSelect.value;
    var audienceKey = audienceSelect.value;
    var chosen = genreSelect.value;
    var ideas = [];

    for (var i = 0; i < count; i += 1) {
      var genreKey = chosen === 'any' ? pick(GENRE_ORDER) : chosen;
      ideas.push(buildIdea(genreKey, toneKey, audienceKey));
      counts[genreKey] = (counts[genreKey] || 0) + 1;
    }

    currentIdeas = ideas;
    renderResults(ideas);
    renderChart();

    var firstHeading = resultsBox.querySelector('h3');
    if (firstHeading) {
      firstHeading.setAttribute('tabindex', '-1');
      firstHeading.focus({ preventScroll: true });
    }
  }

  function currentIdeasText() {
    return currentIdeas.map(function (idea, i) {
      return 'Story idea ' + (i + 1) + '\n' + ideaToText(idea);
    }).join('\n\n---\n\n');
  }

  function handleCopyAll() {
    if (!currentIdeas.length) { return; }
    copyText(currentIdeasText(), copyAllBtn, 'Copy all');
  }

  function handleDownload() {
    if (!currentIdeas.length) { return; }
    var blob = new Blob([currentIdeasText() + '\n'], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = 'story-ideas.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function handleClear() {
    currentIdeas = [];
    resultsBox.textContent = '';
    var empty = el('p', 'sg-empty');
    empty.appendChild(document.createTextNode('No ideas yet. Choose a genre and press '));
    empty.appendChild(el('strong', null, 'Generate story ideas'));
    empty.appendChild(document.createTextNode('.'));
    resultsBox.appendChild(empty);
    copyAllBtn.disabled = true;
    downloadAllBtn.disabled = true;
    showError('');
  }

  form.addEventListener('submit', handleSubmit);
  copyAllBtn.addEventListener('click', handleCopyAll);
  downloadAllBtn.addEventListener('click', handleDownload);
  clearBtn.addEventListener('click', handleClear);
  countInput.addEventListener('input', function () {
    if (errorBox.textContent) { showError(''); }
  });

  renderChart();
})();
