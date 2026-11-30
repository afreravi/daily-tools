(function () {
  "use strict";

  var MAX_CHARS = 300;

  var MARKS = {
    single: "\u0332",
    double: "\u0333",
    wavy: "\u0330",
    dotted: "\u0323",
    strike: "\u0336"
  };

  var BOLD_UPPER = 0x1d400;
  var BOLD_LOWER = 0x1d41a;
  var BOLD_DIGIT = 0x1d7ce;
  var ITALIC_UPPER = 0x1d434;
  var ITALIC_LOWER = 0x1d44e;

  var source = document.getElementById("sourceText");
  var results = document.getElementById("results");
  var emptyState = document.getElementById("emptyState");
  var charCount = document.getElementById("charCount");
  var copyAllBtn = document.getElementById("copyAllBtn");

  function shift(ch, upper, lower, digit) {
    var code = ch.codePointAt(0);
    if (code >= 65 && code <= 90 && upper) return String.fromCodePoint(upper + code - 65);
    if (code >= 97 && code <= 122 && lower) {
      // U+1D455 (italic h) is unassigned; the standard substitute is U+210E.
      if (lower === ITALIC_LOWER && ch === "h") return "\u210e";
      return String.fromCodePoint(lower + code - 97);
    }
    if (code >= 48 && code <= 57 && digit) return String.fromCodePoint(digit + code - 48);
    return ch;
  }

  function bold(text) {
    return Array.from(text).map(function (ch) {
      return shift(ch, BOLD_UPPER, BOLD_LOWER, BOLD_DIGIT);
    }).join("");
  }

  function italic(text) {
    return Array.from(text).map(function (ch) {
      return shift(ch, ITALIC_UPPER, ITALIC_LOWER, null);
    }).join("");
  }

  function underline(text, mark) {
    var out = "";
    Array.from(text).forEach(function (ch) {
      if (ch === "\n") {
        out += ch;
        return;
      }
      out += ch + mark;
    });
    return out;
  }

  var STYLES = [
    { key: "single", name: "Single underline", build: function (t) { return underline(t, MARKS.single); } },
    { key: "double", name: "Double underline", build: function (t) { return underline(t, MARKS.double); } },
    { key: "wavy", name: "Wavy underline", build: function (t) { return underline(t, MARKS.wavy); } },
    { key: "dotted", name: "Dotted underline", build: function (t) { return underline(t, MARKS.dotted); } },
    { key: "bold", name: "Bold + underline", build: function (t) { return underline(bold(t), MARKS.single); } },
    { key: "italic", name: "Italic + underline", build: function (t) { return underline(italic(t), MARKS.single); } },
    { key: "strike", name: "Strike + underline", build: function (t) { return underline(t, MARKS.strike + MARKS.single); } },
    { key: "html", name: "HTML snippet", build: function (t) { return "<u>" + escapeHtml(t) + "</u>"; } }
  ];

  function escapeHtml(text) {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function copyText(text, button) {
    var done = function () {
      var original = button.textContent;
      button.textContent = "Copied";
      button.classList.add("copied");
      window.setTimeout(function () {
        button.textContent = original;
        button.classList.remove("copied");
      }, 1400);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        legacyCopy(text, done);
      });
    } else {
      legacyCopy(text, done);
    }
  }

  function legacyCopy(text, done) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "-1000px";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (err) {
      window.alert("Copying failed. Select the text and press Ctrl+C (or Cmd+C).");
    }
    document.body.removeChild(area);
  }

  function buildRow(style, value) {
    var row = document.createElement("div");
    row.className = "result-row";

    var head = document.createElement("div");
    head.className = "result-head";

    var name = document.createElement("span");
    name.className = "result-name";
    name.textContent = style.name;

    var button = document.createElement("button");
    button.type = "button";
    button.className = "btn-copy";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy " + style.name + " text");
    button.addEventListener("click", function () {
      copyText(value, button);
    });

    head.appendChild(name);
    head.appendChild(button);

    var body = document.createElement("p");
    body.className = "result-text";
    body.textContent = value;

    row.appendChild(head);
    row.appendChild(body);
    return row;
  }

  function setBar(id, countId, count, total) {
    var bar = document.getElementById(id);
    var label = document.getElementById(countId);
    var pct = total > 0 ? (count / total) * 100 : 0;
    bar.style.width = pct + "%";
    label.textContent = String(count);
  }

  function renderChart(text) {
    var chars = Array.from(text);
    var letters = 0;
    var spaces = 0;
    var other = 0;

    chars.forEach(function (ch) {
      if (/\s/.test(ch)) spaces += 1;
      else if (/[\p{L}\p{N}]/u.test(ch)) letters += 1;
      else other += 1;
    });

    var total = chars.length;
    setBar("barLetters", "countLetters", letters, total);
    setBar("barSpaces", "countSpaces", spaces, total);
    setBar("barOther", "countOther", other, total);

    var coverage = total > 0 ? Math.round((letters / total) * 100) : 0;
    document.getElementById("coveragePct").textContent = coverage + "%";
  }

  function render() {
    var raw = source.value.replace(/\s+$/, "");
    var text = Array.from(raw).slice(0, MAX_CHARS).join("");

    charCount.textContent = Array.from(text).length + " / " + MAX_CHARS + " characters";
    renderChart(raw);
    results.innerHTML = "";

    if (text.trim() === "") {
      emptyState.hidden = false;
      copyAllBtn.disabled = true;
      return;
    }

    emptyState.hidden = true;
    copyAllBtn.disabled = false;

    STYLES.forEach(function (style) {
      results.appendChild(buildRow(style, style.build(text)));
    });
  }

  function copyAll() {
    var raw = source.value.replace(/\s+$/, "");
    var text = Array.from(raw).slice(0, MAX_CHARS).join("");
    if (text.trim() === "") return;

    var payload = STYLES.map(function (style) {
      return style.name + ": " + style.build(text);
    }).join("\n");

    var button = copyAllBtn;
    copyText(payload, button);
  }

  source.addEventListener("input", render);
  copyAllBtn.addEventListener("click", copyAll);

  document.getElementById("sampleBtn").addEventListener("click", function () {
    source.value = "Final notice before Friday";
    render();
    source.focus();
  });

  document.getElementById("clearBtn").addEventListener("click", function () {
    source.value = "";
    render();
    source.focus();
  });

  render();
})();
