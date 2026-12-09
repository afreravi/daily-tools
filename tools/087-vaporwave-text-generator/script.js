(function () {
  "use strict";

  var MAX_LEN = 400;
  var FULLWIDTH_OFFSET = 0xfee0;

  var sourceText = document.getElementById("sourceText");
  var widthSelect = document.getElementById("widthSelect");
  var spacingSelect = document.getElementById("spacingSelect");
  var bracketsBox = document.getElementById("brackets");
  var shadeBox = document.getElementById("shade");
  var resultBox = document.getElementById("resultBox");
  var statLine = document.getElementById("statLine");
  var copyBtn = document.getElementById("copyBtn");
  var copyStatus = document.getElementById("copyStatus");
  var convertBtn = document.getElementById("convertBtn");
  var randomBtn = document.getElementById("randomBtn");
  var resetBtn = document.getElementById("resetBtn");
  var canvas = document.getElementById("lengthChart");

  var PHRASES = [
    "late night drive",
    "nobody here",
    "1995 forever",
    "slow motion",
    "mall fountain",
    "sunsets and static",
    "remember the future",
    "empty parking lot",
    "tape hiss",
    "pink neon rain",
    "endless summer",
    "lost in the fog"
  ];

  function toFullwidth(ch) {
    var code = ch.charCodeAt(0);
    if (code === 0x20) return "\u3000";
    if (code >= 0x21 && code <= 0x7e) {
      return String.fromCharCode(code + FULLWIDTH_OFFSET);
    }
    return ch;
  }

  function widen(text) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      out += toFullwidth(text.charAt(i));
    }
    return out;
  }

  function applySpacing(text, mode) {
    if (mode === "normal" || !text) return text;
    var gap = mode === "airy" ? "\u3000" : "\u2009";
    var chars = Array.from(text);
    return chars.join(gap);
  }

  function build(text, options) {
    var lines = text.replace(/\r\n?/g, "\n").split("\n");
    var converted = lines.map(function (line) {
      var body = options.wide ? widen(line) : line;
      body = applySpacing(body, options.spacing);
      if (options.brackets) body = "\u300c" + body + "\u300d";
      return body;
    });

    if (options.shade) {
      converted.unshift("\u2591\u2592\u2593");
    }
    return converted.join("\n");
  }

  function render() {
    var raw = sourceText.value;
    if (raw.length > MAX_LEN) {
      raw = raw.slice(0, MAX_LEN);
      sourceText.value = raw;
    }

    var trimmed = raw.trim();
    var options = {
      wide: widthSelect.value === "wide",
      spacing: spacingSelect.value,
      brackets: bracketsBox.checked,
      shade: shadeBox.checked
    };

    var output = trimmed ? build(trimmed, options) : "";
    resultBox.textContent = output || "Type something above to see it in vaporwave lettering.";
    resultBox.classList.toggle("is-empty", !output);

    statLine.textContent = trimmed
      ? raw.length + " characters in, " + output.length + " out"
      : "0 characters in, 0 out";

    drawChart(raw.length, output.length);
    copyStatus.textContent = "";
  }

  function drawChart(plainCount, wideCount) {
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var ratio = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 640;
    var cssHeight = 220;
    canvas.width = cssWidth * ratio;
    canvas.height = cssHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var pad = { top: 22, right: 24, bottom: 40, left: 52 };
    var plotW = Math.max(cssWidth - pad.left - pad.right, 10);
    var plotH = cssHeight - pad.top - pad.bottom;
    var maxValue = Math.max(plainCount, wideCount, 20);

    ctx.strokeStyle = "#e6d7f4";
    ctx.lineWidth = 1;
    for (var g = 0; g <= 4; g++) {
      var y = pad.top + (plotH / 4) * g;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();

      ctx.fillStyle = "#8b8199";
      ctx.font = "11px -apple-system, Segoe UI, Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      var value = Math.round(maxValue - (maxValue / 4) * g);
      ctx.fillText(String(value), pad.left - 8, y);
    }

    var bars = [
      { label: "Plain text", value: plainCount, color: "#c9a6e6" },
      { label: "Vaporwave text", value: wideCount, color: "#60089c" }
    ];
    var barW = Math.min(96, plotW / 4);

    bars.forEach(function (bar, index) {
      var x = pad.left + plotW / 2 * (index + 0.5) - barW / 2;
      var h = (bar.value / maxValue) * plotH;
      var y = pad.top + plotH - h;

      ctx.fillStyle = bar.color;
      ctx.beginPath();
      if (ctx.roundRect) {
        ctx.roundRect(x, y, barW, Math.max(h, 1), 5);
        ctx.fill();
      } else {
        ctx.rect(x, y, barW, Math.max(h, 1));
        ctx.fill();
      }

      ctx.fillStyle = "#3f0569";
      ctx.font = "600 12px -apple-system, Segoe UI, Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(String(bar.value), x + barW / 2, y - 5);

      ctx.fillStyle = "#5d5470";
      ctx.font = "11px -apple-system, Segoe UI, Arial, sans-serif";
      ctx.textBaseline = "top";
      ctx.fillText(bar.label, x + barW / 2, pad.top + plotH + 10);
    });
  }

  function copyResult() {
    var text = resultBox.textContent;
    if (!sourceText.value.trim()) {
      copyStatus.textContent = "Nothing to copy yet — add some text first.";
      return;
    }

    function done() {
      copyStatus.textContent = "Copied.";
      window.setTimeout(function () { copyStatus.textContent = ""; }, 2200);
    }

    function fallback() {
      var range = document.createRange();
      range.selectNodeContents(resultBox);
      var selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        document.execCommand("copy");
        done();
      } catch (err) {
        copyStatus.textContent = "Select the result and press Ctrl+C to copy.";
      }
      selection.removeAllRanges();
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  function surprise() {
    var phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    sourceText.value = phrase;
    render();
  }

  function reset() {
    sourceText.value = "";
    widthSelect.value = "wide";
    spacingSelect.value = "normal";
    bracketsBox.checked = true;
    shadeBox.checked = true;
    render();
  }

  [sourceText, widthSelect, spacingSelect, bracketsBox, shadeBox].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  convertBtn.addEventListener("click", render);
  copyBtn.addEventListener("click", copyResult);
  randomBtn.addEventListener("click", surprise);
  resetBtn.addEventListener("click", reset);
  window.addEventListener("resize", render);

  render();
})();
