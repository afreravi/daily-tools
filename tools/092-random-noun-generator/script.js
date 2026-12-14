(function () {
  "use strict";

  var NOUNS = {
    nature: ["river", "mountain", "forest", "meadow", "glacier", "thunder", "blossom", "canyon", "tide", "ember", "prairie", "summit", "monsoon", "orchid", "moss", "boulder", "mist", "grove"],
    animals: ["otter", "falcon", "badger", "heron", "gecko", "bison", "moth", "beaver", "lynx", "puffin", "walrus", "sparrow", "beetle", "osprey", "marmot", "stork", "cricket", "newt"],
    food: ["bagel", "saffron", "dumpling", "risotto", "pretzel", "granola", "turnip", "brisket", "lemonade", "waffle", "pesto", "tahini", "cobbler", "radish", "chutney", "sourdough", "syrup", "biscuit"],
    tech: ["algorithm", "server", "keyboard", "browser", "protocol", "database", "sensor", "firewall", "pixel", "compiler", "router", "widget", "latency", "bandwidth", "repository", "cursor", "cluster", "cache"],
    business: ["invoice", "ledger", "merger", "forecast", "stakeholder", "budget", "margin", "startup", "contract", "audit", "quarter", "pipeline", "rebrand", "dividend", "memo", "payroll", "supplier", "retainer"],
    abstract: ["courage", "patience", "hindsight", "serendipity", "ambiguity", "momentum", "nostalgia", "resolve", "kinship", "gratitude", "friction", "clarity", "drift", "solace", "inertia", "whimsy", "candor", "tempo"],
    everyday: ["kettle", "ladder", "curtain", "envelope", "lantern", "cushion", "basket", "thimble", "doorknob", "suitcase", "umbrella", "mirror", "pencil", "blanket", "bucket", "saucer", "hanger", "teapot"],
    places: ["harbor", "alley", "atrium", "plaza", "quarry", "lighthouse", "crossroads", "balcony", "terrace", "tunnel", "depot", "orchard", "jetty", "pier", "marketplace", "courtyard", "observatory", "canal"],
    roles: ["architect", "barista", "cartographer", "curator", "engineer", "florist", "glazier", "historian", "journalist", "locksmith", "mechanic", "novelist", "pilot", "surveyor", "welder", "translator", "auditor", "botanist"],
    school: ["notebook", "lecture", "semester", "syllabus", "thesis", "tutorial", "quiz", "library", "diagram", "footnote", "seminar", "chalkboard", "atlas", "glossary", "campus", "workbook", "rubric", "catalogue"]
  };

  var LABELS = {
    nature: "Nature",
    animals: "Animals",
    food: "Food",
    tech: "Tech",
    business: "Business",
    abstract: "Abstract",
    everyday: "Objects",
    places: "Places",
    roles: "Roles",
    school: "Study"
  };

  var form = document.getElementById("noun-form");
  var countInput = document.getElementById("count");
  var categorySelect = document.getElementById("category");
  var lengthSelect = document.getElementById("length");
  var letterSelect = document.getElementById("letter");
  var listEl = document.getElementById("noun-list");
  var messageEl = document.getElementById("form-message");
  var categoryChart = document.getElementById("category-chart");
  var lengthChart = document.getElementById("length-chart");
  var chartSummary = document.getElementById("chart-summary");
  var copyAllBtn = document.getElementById("copy-all");
  var downloadBtn = document.getElementById("download");
  var resetBtn = document.getElementById("reset");

  var currentWords = [];

  function buildPool() {
    var pool = [];
    Object.keys(NOUNS).forEach(function (category) {
      NOUNS[category].forEach(function (word) {
        pool.push({ word: word, category: category });
      });
    });
    return pool;
  }

  var POOL = buildPool();

  function fillLetters() {
    var letters = {};
    POOL.forEach(function (item) {
      letters[item.word.charAt(0).toUpperCase()] = true;
    });
    Object.keys(letters).sort().forEach(function (letter) {
      var option = document.createElement("option");
      option.value = letter.toLowerCase();
      option.textContent = letter;
      letterSelect.appendChild(option);
    });
  }

  function lengthBucket(word) {
    if (word.length <= 5) { return "short"; }
    if (word.length <= 8) { return "medium"; }
    return "long";
  }

  function matchesFilters(item) {
    var category = categorySelect.value;
    var length = lengthSelect.value;
    var letter = letterSelect.value;

    if (category !== "any" && item.category !== category) { return false; }
    if (length !== "any" && lengthBucket(item.word) !== length) { return false; }
    if (letter !== "any" && item.word.charAt(0) !== letter) { return false; }
    return true;
  }

  function readCount() {
    var raw = countInput.value.trim();
    var value = Number(raw);
    if (raw === "" || !isFinite(value) || Math.floor(value) !== value) {
      return { error: "Enter a whole number between 1 and 20." };
    }
    if (value < 1) {
      return { error: "The count must be at least 1." };
    }
    if (value > 20) {
      countInput.value = "20";
      return { value: 20, notice: "Capped at 20 nouns per draw." };
    }
    return { value: value };
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function setMessage(text, isError) {
    messageEl.textContent = text || "";
    messageEl.classList.toggle("is-error", Boolean(isError));
  }

  function renderWords(items, emptyText) {
    listEl.innerHTML = "";
    if (!items.length) {
      var note = document.createElement("li");
      note.className = "empty-note";
      note.textContent = emptyText || "No nouns match these filters. Try another category, length or letter.";
      listEl.appendChild(note);
      return;
    }
    items.forEach(function (item) {
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "noun-chip";
      button.setAttribute("aria-label", "Copy the noun " + item.word);
      button.textContent = item.word;

      var meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = LABELS[item.category];
      button.appendChild(meta);

      button.addEventListener("click", function () {
        copyText(item.word, "Copied \u201c" + item.word + "\u201d.");
      });

      li.appendChild(button);
      listEl.appendChild(li);
    });
  }

  function barChart(container, entries, total) {
    container.innerHTML = "";
    entries.forEach(function (entry) {
      var row = document.createElement("div");
      row.className = "bar-row";

      var label = document.createElement("span");
      label.textContent = entry.label;

      var track = document.createElement("span");
      track.className = "bar-track";
      var fill = document.createElement("span");
      fill.className = "bar-fill";
      var pct = total ? Math.round((entry.count / total) * 100) : 0;
      fill.style.width = pct + "%";
      track.appendChild(fill);

      var value = document.createElement("span");
      value.className = "bar-value";
      value.textContent = String(entry.count);

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(value);
      container.appendChild(row);
    });
  }

  function renderCharts(items) {
    if (!items.length) {
      categoryChart.innerHTML = "<p class=\"empty-note mb-0\">Nothing to chart yet.</p>";
      lengthChart.innerHTML = "";
      chartSummary.textContent = "Generate a few nouns to see the category and length charts.";
      return;
    }

    var categoryCounts = {};
    var lengthCounts = { short: 0, medium: 0, long: 0 };

    items.forEach(function (item) {
      categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
      lengthCounts[lengthBucket(item.word)] += 1;
    });

    var categoryEntries = Object.keys(categoryCounts)
      .map(function (key) { return { label: LABELS[key], count: categoryCounts[key] }; })
      .sort(function (a, b) { return b.count - a.count; });

    barChart(categoryChart, categoryEntries, items.length);
    barChart(lengthChart, [
      { label: "Short (\u22645)", count: lengthCounts.short },
      { label: "Medium (6\u20138)", count: lengthCounts.medium },
      { label: "Long (9+)", count: lengthCounts.long }
    ], items.length);

    var average = items.reduce(function (sum, item) { return sum + item.word.length; }, 0) / items.length;
    chartSummary.textContent =
      items.length + " noun" + (items.length === 1 ? "" : "s") + " drawn from " +
      categoryEntries.length + " categor" + (categoryEntries.length === 1 ? "y" : "ies") +
      ", average length " + average.toFixed(1) + " letters.";
  }

  function copyText(text, successMessage) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        setMessage(successMessage, false);
      }).catch(function () {
        setMessage("Copy failed. Select the words and copy them manually.", true);
      });
    } else {
      setMessage("Clipboard access is unavailable here. Select the words and copy them manually.", true);
    }
  }

  function generate() {
    var count = readCount();
    if (count.error) {
      setMessage(count.error, true);
      currentWords = [];
      renderWords([], "Fix the number above to draw nouns.");
      renderCharts([]);
      return;
    }

    var pool = POOL.filter(matchesFilters);
    if (!pool.length) {
      setMessage("No nouns match these filters. Try another category, length or letter.", true);
      currentWords = [];
      renderWords([], "No nouns match these filters. Widen the category, length or letter.");
      renderCharts([]);
      return;
    }

    currentWords = shuffle(pool).slice(0, count.value);
    renderWords(currentWords);
    renderCharts(currentWords);

    if (currentWords.length < count.value) {
      setMessage("Only " + currentWords.length + " noun" + (currentWords.length === 1 ? "" : "s") +
        " match these filters, so all of them are shown.", false);
    } else if (count.notice) {
      setMessage(count.notice, false);
    } else {
      setMessage("Drew " + currentWords.length + " noun" + (currentWords.length === 1 ? "" : "s") + ".", false);
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    generate();
  });

  copyAllBtn.addEventListener("click", function () {
    if (!currentWords.length) {
      setMessage("Generate a list first, then copy it.", true);
      return;
    }
    var text = currentWords.map(function (item) { return item.word; }).join("\n");
    copyText(text, "Copied " + currentWords.length + " nouns to the clipboard.");
  });

  downloadBtn.addEventListener("click", function () {
    if (!currentWords.length) {
      setMessage("Generate a list first, then download it.", true);
      return;
    }
    var lines = currentWords.map(function (item) { return item.word + " (" + LABELS[item.category].toLowerCase() + ")"; });
    var blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "random-nouns.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setMessage("Downloaded random-nouns.txt.", false);
  });

  resetBtn.addEventListener("click", function () {
    countInput.value = "5";
    categorySelect.value = "any";
    lengthSelect.value = "any";
    letterSelect.value = "any";
    currentWords = [];
    renderWords([]);
    renderCharts([]);
    setMessage("Filters reset. Press Generate nouns to draw again.", false);
  });

  fillLetters();
  generate();
}());
