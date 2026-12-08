(function () {
  "use strict";

  var FACES = [
    { name: "Inter", css: "Inter", fallback: "system-ui, -apple-system, 'Segoe UI', sans-serif", tag: "Neo-grotesque · UI workhorse" },
    { name: "Roboto", css: "Roboto", fallback: "Arial, Helvetica, sans-serif", tag: "Neo-grotesque · Android default" },
    { name: "Montserrat", css: "Montserrat", fallback: "'Helvetica Neue', Arial, sans-serif", tag: "Geometric · confident headlines" },
    { name: "Poppins", css: "Poppins", fallback: "'Century Gothic', Arial, sans-serif", tag: "Geometric · friendly and round" },
    { name: "Lato", css: "Lato", fallback: "'Trebuchet MS', Arial, sans-serif", tag: "Humanist · warm body text" },
    { name: "Nunito Sans", css: "'Nunito Sans'", fallback: "'Segoe UI', Verdana, sans-serif", tag: "Humanist · soft and approachable" },
    { name: "Work Sans", css: "'Work Sans'", fallback: "'Helvetica Neue', Arial, sans-serif", tag: "Grotesque · optimised for screens" },
    { name: "DM Sans", css: "'DM Sans'", fallback: "Verdana, Geneva, sans-serif", tag: "Low-contrast geometric" },
    { name: "Space Grotesk", css: "'Space Grotesk'", fallback: "'Courier New', monospace", tag: "Techy · distinctive headlines" },
    { name: "Barlow", css: "Barlow", fallback: "Tahoma, Geneva, sans-serif", tag: "Slightly condensed · dense UI" }
  ];

  var el = {
    text: document.getElementById("text-input"),
    size: document.getElementById("size-range"),
    weight: document.getElementById("weight-select"),
    letterCase: document.getElementById("case-select"),
    tracking: document.getElementById("tracking-range"),
    leading: document.getElementById("leading-range"),
    sizeValue: document.getElementById("size-value"),
    trackingValue: document.getElementById("tracking-value"),
    leadingValue: document.getElementById("leading-value"),
    preview: document.getElementById("preview"),
    previewLabel: document.getElementById("preview-label"),
    previewMeta: document.getElementById("preview-meta"),
    chart: document.getElementById("width-chart"),
    chartNote: document.getElementById("chart-note"),
    grid: document.getElementById("face-grid"),
    copyBtn: document.getElementById("copy-css"),
    resetBtn: document.getElementById("reset-btn"),
    copyStatus: document.getElementById("copy-status")
  };

  var state = {
    face: 0,
    size: 40,
    weight: 400,
    letterCase: "none",
    tracking: 0,
    leading: 1.3
  };

  var DEFAULTS = {
    text: "Clean type, clear message.",
    size: 40,
    weight: 400,
    letterCase: "none",
    tracking: 0,
    leading: 1.3,
    face: 0
  };

  var measureCanvas = document.createElement("canvas");
  var measureCtx = measureCanvas.getContext("2d");

  function displayText() {
    var raw = el.text.value.replace(/\s+/g, " ").trim();
    if (!raw) {
      return { text: "", empty: true };
    }
    if (state.letterCase === "uppercase") return { text: raw.toUpperCase(), empty: false };
    if (state.letterCase === "lowercase") return { text: raw.toLowerCase(), empty: false };
    if (state.letterCase === "capitalize") {
      return {
        text: raw.replace(/\S+/g, function (word) {
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        }),
        empty: false
      };
    }
    return { text: raw, empty: false };
  }

  function measureWidth(face, text, px) {
    if (!text) return 0;
    measureCtx.font = state.weight + " " + px + "px " + face.css + ", " + face.fallback;
    return measureCtx.measureText(text).width;
  }

  function buildGrid() {
    FACES.forEach(function (face, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "face-tile";
      tile.setAttribute("role", "radio");
      tile.setAttribute("aria-checked", index === state.face ? "true" : "false");
      tile.dataset.index = String(index);

      var sample = document.createElement("span");
      sample.className = "face-sample";
      sample.style.fontFamily = face.css + ", " + face.fallback;
      sample.textContent = "Aa";

      var name = document.createElement("span");
      name.className = "face-name";
      name.textContent = face.name;

      var tag = document.createElement("span");
      tag.className = "face-tag";
      tag.textContent = face.tag;

      tile.appendChild(sample);
      tile.appendChild(name);
      tile.appendChild(tag);
      el.grid.appendChild(tile);
    });

    el.grid.addEventListener("click", function (event) {
      var tile = event.target.closest(".face-tile");
      if (!tile) return;
      selectFace(parseInt(tile.dataset.index, 10));
    });
  }

  function selectFace(index) {
    if (isNaN(index) || index < 0 || index >= FACES.length) return;
    state.face = index;
    Array.prototype.forEach.call(el.grid.children, function (tile, i) {
      tile.setAttribute("aria-checked", i === index ? "true" : "false");
    });
    render();
  }

  function buildChart() {
    el.chart.innerHTML = "";
    FACES.forEach(function (face, index) {
      var row = document.createElement("button");
      row.type = "button";
      row.className = "bar-row";
      row.dataset.index = String(index);
      row.setAttribute("aria-label", "Select " + face.name);

      var name = document.createElement("span");
      name.className = "bar-name";
      name.textContent = face.name;

      var track = document.createElement("span");
      track.className = "bar-track";
      var fill = document.createElement("span");
      fill.className = "bar-fill";
      fill.style.width = "0%";
      track.appendChild(fill);

      var value = document.createElement("span");
      value.className = "bar-value";
      value.textContent = "—";

      row.appendChild(name);
      row.appendChild(track);
      row.appendChild(value);
      el.chart.appendChild(row);
    });

    el.chart.addEventListener("click", function (event) {
      var row = event.target.closest(".bar-row");
      if (!row) return;
      selectFace(parseInt(row.dataset.index, 10));
    });
  }

  function updateChart(text) {
    var rows = el.chart.querySelectorAll(".bar-row");
    if (!text) {
      Array.prototype.forEach.call(rows, function (row) {
        row.querySelector(".bar-fill").style.width = "0%";
        row.querySelector(".bar-value").textContent = "—";
      });
      el.chartNote.textContent = "Enter some text to measure how wide it renders in each face.";
      return;
    }

    var widths = FACES.map(function (face) {
      return measureWidth(face, text, state.size);
    });
    var max = Math.max.apply(null, widths) || 1;

    Array.prototype.forEach.call(rows, function (row, i) {
      var percent = Math.max(4, (widths[i] / max) * 100);
      row.querySelector(".bar-fill").style.width = percent.toFixed(1) + "%";
      row.querySelector(".bar-value").textContent = Math.round(widths[i]) + "px";
      row.classList.toggle("is-active", i === state.face);
    });

    var narrowest = widths.indexOf(Math.min.apply(null, widths));
    var widest = widths.indexOf(max);
    el.chartNote.textContent =
      "Narrowest: " + FACES[narrowest].name + " (" + Math.round(widths[narrowest]) + "px). " +
      "Widest: " + FACES[widest].name + " (" + Math.round(widths[widest]) + "px). " +
      "A " + Math.round(((widths[widest] - widths[narrowest]) / widths[narrowest]) * 100) +
      "% difference in line length at the same size.";
  }

  function render() {
    var current = FACES[state.face];
    var out = displayText();

    el.sizeValue.textContent = state.size + "px";
    el.trackingValue.textContent = state.tracking + "px";
    el.leadingValue.textContent = state.leading.toFixed(2).replace(/0$/, "");

    el.previewLabel.textContent = "Preview in " + current.name;
    el.previewMeta.textContent =
      state.size + "px · " + state.weight + " · " + state.tracking + "px tracking · " +
      state.leading.toFixed(2) + " leading";

    el.preview.style.fontFamily = current.css + ", " + current.fallback;
    el.preview.style.fontSize = state.size + "px";
    el.preview.style.fontWeight = String(state.weight);
    el.preview.style.letterSpacing = state.tracking + "px";
    el.preview.style.lineHeight = String(state.leading);

    if (out.empty) {
      el.preview.textContent = "Type something above to see it here.";
      el.preview.style.color = "#6a6175";
      el.preview.style.fontStyle = "italic";
    } else {
      el.preview.textContent = out.text;
      el.preview.style.color = "";
      el.preview.style.fontStyle = "";
    }

    updateChart(out.text);
  }

  function cssSnippet() {
    var face = FACES[state.face];
    var stack = "'" + face.name + "', " + face.fallback;
    return [
      "/* " + face.name + " — generated by AfreTools Sans Serif Font Generator */",
      "font-family: " + stack + ";",
      "font-size: " + state.size + "px;",
      "font-weight: " + state.weight + ";",
      "letter-spacing: " + state.tracking + "px;",
      "line-height: " + state.leading.toFixed(2) + ";"
    ].join("\n");
  }

  function copyText(value) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(value);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "absolute";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy blocked"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(area);
      }
    });
  }

  function bind() {
    el.text.addEventListener("input", function () {
      if (el.text.value.length > 180) {
        el.text.value = el.text.value.slice(0, 180);
      }
      render();
    });

    el.size.addEventListener("input", function () {
      var value = parseInt(el.size.value, 10);
      state.size = isNaN(value) ? 40 : Math.min(96, Math.max(16, value));
      render();
    });

    el.weight.addEventListener("change", function () {
      var value = parseInt(el.weight.value, 10);
      state.weight = isNaN(value) ? 400 : value;
      render();
    });

    el.letterCase.addEventListener("change", function () {
      state.letterCase = el.letterCase.value;
      render();
    });

    el.tracking.addEventListener("input", function () {
      var value = parseFloat(el.tracking.value);
      state.tracking = isNaN(value) ? 0 : Math.min(8, Math.max(-1, value));
      render();
    });

    el.leading.addEventListener("input", function () {
      var value = parseFloat(el.leading.value);
      state.leading = isNaN(value) ? 1.3 : Math.min(2.2, Math.max(1, value));
      render();
    });

    el.copyBtn.addEventListener("click", function () {
      copyText(cssSnippet())
        .then(function () {
          el.copyStatus.textContent = "CSS copied — paste it into your stylesheet.";
        })
        .catch(function () {
          el.copyStatus.textContent = "Copy blocked by the browser. Select the CSS below manually.";
          el.copyStatus.textContent += "\n" + cssSnippet();
        });
    });

    el.resetBtn.addEventListener("click", function () {
      el.text.value = DEFAULTS.text;
      el.size.value = String(DEFAULTS.size);
      el.weight.value = String(DEFAULTS.weight);
      el.letterCase.value = DEFAULTS.letterCase;
      el.tracking.value = String(DEFAULTS.tracking);
      el.leading.value = String(DEFAULTS.leading);
      state.size = DEFAULTS.size;
      state.weight = DEFAULTS.weight;
      state.letterCase = DEFAULTS.letterCase;
      state.tracking = DEFAULTS.tracking;
      state.leading = DEFAULTS.leading;
      el.copyStatus.textContent = "";
      selectFace(DEFAULTS.face);
    });
  }

  buildGrid();
  buildChart();
  bind();
  render();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      render();
    });
  }
})();
