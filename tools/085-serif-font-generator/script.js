(function () {
  "use strict";

  var STYLES = [
    {
      id: "serif-bold",
      name: "Bold serif",
      upper: 0x1d400,
      lower: 0x1d41a,
      digit: 0x1d7ce,
      holes: null
    },
    {
      id: "serif-italic",
      name: "Italic serif",
      upper: 0x1d434,
      lower: 0x1d44e,
      digit: 0x1d7ce,
      holes: { 104: 0x210e }
    },
    {
      id: "serif-bold-italic",
      name: "Bold italic serif",
      upper: 0x1d468,
      lower: 0x1d482,
      digit: 0x1d7ce,
      holes: null
    },
    {
      id: "serif-double",
      name: "Double-struck serif",
      upper: 0x1d538,
      lower: 0x1d552,
      digit: 0x1d7d8,
      holes: {
        67: 0x2102,
        72: 0x210d,
        78: 0x2115,
        80: 0x2119,
        81: 0x211a,
        82: 0x211d,
        90: 0x2124
      }
    }
  ];

  var FACES = {
    georgia: { stack: "Georgia, 'Times New Roman', serif", label: "Georgia" },
    times: { stack: "'Times New Roman', Times, serif", label: "Times New Roman" },
    palatino: { stack: "'Palatino Linotype', 'Book Antiqua', Palatino, serif", label: "Palatino" },
    garamond: { stack: "Garamond, 'EB Garamond', 'Apple Garamond', serif", label: "Garamond" },
    baskerville: { stack: "Baskerville, 'Baskerville Old Face', 'Libre Baskerville', serif", label: "Baskerville" },
    playfair: { stack: "'Playfair Display', Georgia, serif", label: "Playfair Display" },
    lora: { stack: "Lora, Georgia, serif", label: "Lora" },
    ptserif: { stack: "'PT Serif', Georgia, serif", label: "PT Serif" },
    merriweather: { stack: "Merriweather, Georgia, serif", label: "Merriweather" }
  };

  var MAX_LEN = 140;
  var DEFAULT_TEXT = "The Quiet Hour";

  var el = {
    text: document.getElementById("sourceText"),
    count: document.getElementById("charCount"),
    face: document.getElementById("faceSelect"),
    weight: document.getElementById("weightSelect"),
    size: document.getElementById("sizeRange"),
    sizeValue: document.getElementById("sizeValue"),
    track: document.getElementById("trackRange"),
    trackValue: document.getElementById("trackValue"),
    preview: document.getElementById("preview"),
    styleList: document.getElementById("styleList"),
    chart: document.getElementById("coverageChart"),
    chartNote: document.getElementById("chartNote"),
    copyCss: document.getElementById("copyCss"),
    copyStatus: document.getElementById("copyStatus")
  };

  function fromCodePoint(code) {
    if (code <= 0xffff) {
      return String.fromCharCode(code);
    }
    code -= 0x10000;
    return String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff));
  }

  function convertChar(ch, style) {
    var code = ch.charCodeAt(0);

    if (code >= 65 && code <= 90) {
      if (style.holes && style.holes[code]) {
        return fromCodePoint(style.holes[code]);
      }
      return fromCodePoint(style.upper + (code - 65));
    }
    if (code >= 97 && code <= 122) {
      if (style.holes && style.holes[code]) {
        return fromCodePoint(style.holes[code]);
      }
      return fromCodePoint(style.lower + (code - 97));
    }
    if (code >= 48 && code <= 57) {
      return fromCodePoint(style.digit + (code - 48));
    }
    return ch;
  }

  function convert(text, style) {
    var out = "";
    var i;
    for (i = 0; i < text.length; i += 1) {
      out += convertChar(text.charAt(i), style);
    }
    return out;
  }

  function countable(text) {
    return (text.match(/[A-Za-z0-9]/g) || []).length;
  }

  function coverage(text, style) {
    var total = 0;
    var converted = 0;
    var i;
    for (i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (!/[A-Za-z0-9]/.test(ch)) {
        continue;
      }
      total += 1;
      if (convertChar(ch, style) !== ch) {
        converted += 1;
      }
    }
    if (total === 0) {
      return { percent: 0, total: 0 };
    }
    return { percent: Math.round((converted / total) * 100), total: total };
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise(function (resolve, reject) {
      var field = document.createElement("textarea");
      field.value = value;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.top = "-1000px";
      document.body.appendChild(field);
      field.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(field);
      if (ok) {
        resolve();
      } else {
        reject(new Error("copy-failed"));
      }
    });
  }

  function announce(message) {
    el.copyStatus.textContent = message;
  }

  function applyPreview(text) {
    var face = FACES[el.face.value] || FACES.georgia;
    var size = parseInt(el.size.value, 10) || 40;
    var track = parseFloat(el.track.value) || 0;
    el.preview.style.fontFamily = face.stack;
    el.preview.style.fontSize = size + "px";
    el.preview.style.fontWeight = el.weight.value;
    el.preview.style.letterSpacing = track + "px";
    el.preview.textContent = text || "Your text appears here";
    el.sizeValue.textContent = size + " px";
    el.trackValue.textContent = track + " px";
  }

  function buildRows() {
    el.styleList.innerHTML = "";
    STYLES.forEach(function (style) {
      var li = document.createElement("li");

      var meta = document.createElement("div");
      meta.className = "style-meta";

      var name = document.createElement("span");
      name.className = "style-name";
      name.textContent = style.name;

      var output = document.createElement("span");
      output.className = "style-output";
      output.id = "out-" + style.id;
      output.dataset.style = style.id;

      meta.appendChild(name);
      meta.appendChild(output);

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-copy";
      btn.textContent = "Copy";
      btn.dataset.style = style.id;
      btn.setAttribute("aria-label", "Copy " + style.name + " text");

      li.appendChild(meta);
      li.appendChild(btn);
      el.styleList.appendChild(li);
    });
  }

  function buildChart() {
    el.chart.innerHTML = "";
    STYLES.forEach(function (style) {
      var row = document.createElement("div");
      row.className = "chart-row";

      var label = document.createElement("span");
      label.className = "chart-label";
      label.textContent = style.name;

      var track = document.createElement("span");
      track.className = "chart-track";

      var bar = document.createElement("span");
      bar.className = "chart-bar";
      bar.id = "bar-" + style.id;
      track.appendChild(bar);

      var value = document.createElement("span");
      value.className = "chart-value";
      value.id = "val-" + style.id;
      value.textContent = "0%";

      row.appendChild(label);
      row.appendChild(track);
      row.appendChild(value);
      el.chart.appendChild(row);
    });
  }

  function render() {
    var text = el.text.value;
    if (text.length > MAX_LEN) {
      text = text.slice(0, MAX_LEN);
      el.text.value = text;
    }

    el.count.textContent = text.length + " / " + MAX_LEN;
    applyPreview(text);

    var active = text.trim().length > 0;
    var counted = countable(text);

    STYLES.forEach(function (style) {
      var output = document.getElementById("out-" + style.id);
      var bar = document.getElementById("bar-" + style.id);
      var val = document.getElementById("val-" + style.id);
      var result = active ? convert(text, style) : "";
      var cover = coverage(text, style);

      output.textContent = result || "Nothing to convert yet";
      output.classList.toggle("is-empty", !active);

      bar.style.width = (active ? cover.percent : 0) + "%";
      val.textContent = (active ? cover.percent : 0) + "%";
    });

    if (!active) {
      el.chartNote.textContent = "Type something to see the chart fill in.";
    } else if (counted === 0) {
      el.chartNote.textContent = "Only spaces so far — add letters or digits to convert.";
    } else {
      el.chartNote.textContent =
        "Coverage counts the " + counted + " letter" + (counted === 1 ? "" : "s") +
        " and digit" + (counted === 1 ? "" : "s") +
        " in your text. Punctuation and spaces always pass through unchanged.";
    }
  }

  el.styleList.addEventListener("click", function (event) {
    var btn = event.target.closest("button[data-style]");
    if (!btn) {
      return;
    }
    var text = el.text.value;
    if (!text.trim()) {
      announce("Add some text first, then copy.");
      return;
    }
    var style = STYLES.filter(function (item) {
      return item.id === btn.dataset.style;
    })[0];
    if (!style) {
      return;
    }
    copyText(convert(text, style))
      .then(function () {
        announce(style.name + " copied to your clipboard.");
      })
      .catch(function () {
        announce("Copy failed — select the text and press Ctrl+C or Cmd+C.");
      });
  });

  el.copyCss.addEventListener("click", function () {
    var face = FACES[el.face.value] || FACES.georgia;
    var size = parseInt(el.size.value, 10) || 40;
    var track = parseFloat(el.track.value) || 0;
    var snippet =
      "font-family: " + face.stack + ";\n" +
      "font-size: " + size + "px;\n" +
      "font-weight: " + el.weight.value + ";\n" +
      "letter-spacing: " + track + "px;";
    copyText(snippet)
      .then(function () {
        announce("CSS for " + face.label + " copied.");
      })
      .catch(function () {
        announce("Copy failed — your browser blocked clipboard access.");
      });
  });

  document.querySelectorAll(".btn-sample").forEach(function (btn) {
    btn.addEventListener("click", function () {
      el.text.value = btn.dataset.sample || "";
      render();
      el.text.focus();
    });
  });

  ["input", "change"].forEach(function (evt) {
    el.text.addEventListener(evt, render);
    el.face.addEventListener(evt, render);
    el.weight.addEventListener(evt, render);
    el.size.addEventListener(evt, render);
    el.track.addEventListener(evt, render);
  });

  buildRows();
  buildChart();
  if (!el.text.value) {
    el.text.value = DEFAULT_TEXT;
  }
  render();
})();
