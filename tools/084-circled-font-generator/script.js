(function () {
  "use strict";

  var STYLES = [
    {
      id: "circled-upper",
      name: "Circled capitals",
      base: 0x24b6,
      hasLower: true,
      digits: [[1, 0x2460]],
      zero: 0x24ea
    },
    {
      id: "circled-lower",
      name: "Circled lowercase",
      base: 0x24d0,
      hasLower: false,
      digits: [[1, 0x2460]],
      zero: 0x24ea
    },
    {
      id: "negative-upper",
      name: "Negative circled",
      base: 0x1f150,
      hasLower: false,
      digits: [[1, 0x2776]],
      zero: 0x24ff
    },
    {
      id: "squared-upper",
      name: "Squared capitals",
      base: 0x1f130,
      hasLower: false,
      digits: [],
      zero: null
    },
    {
      id: "circled-digit",
      name: "Circled numbers",
      base: null,
      digits: [[1, 0x2460]],
      zero: 0x24ea
    },
    {
      id: "negative-digit",
      name: "Negative circled numbers",
      base: null,
      digits: [[1, 0x2776]],
      zero: 0x24ff
    },
    {
      id: "double-digit",
      name: "Double circled numbers",
      base: null,
      digits: [[1, 0x24f5]],
      zero: null
    },
    {
      id: "paren-digit",
      name: "Parenthesised numbers",
      base: null,
      digits: [[1, 0x2474]],
      zero: null
    }
  ];

  var MAX_LENGTH = 120;
  var textarea = document.getElementById("sourceText");
  var results = document.getElementById("results");
  var emptyState = document.getElementById("emptyState");
  var charCount = document.getElementById("charCount");
  var convertedCount = document.getElementById("convertedCount");
  var statusLine = document.getElementById("statusLine");
  var copyAllBtn = document.getElementById("copyAll");
  var canvas = document.getElementById("coverageChart");
  var cards = {};

  function isUpper(code) { return code >= 65 && code <= 90; }
  function isLower(code) { return code >= 97 && code <= 122; }
  function isDigit(code) { return code >= 48 && code <= 57; }

  function digitGlyph(style, value) {
    if (value === 0) {
      return style.zero === null ? null : style.zero;
    }
    for (var i = 0; i < style.digits.length; i++) {
      var start = style.digits[i][0];
      var base = style.digits[i][1];
      if (value >= start && value <= start + 9) {
        return base + (value - start);
      }
    }
    return null;
  }

  function convertChar(style, ch) {
    var code = ch.charCodeAt(0);
    if (isUpper(code) && style.base !== null) {
      return String.fromCodePoint(style.base + (code - 65));
    }
    if (isLower(code) && style.base !== null && style.hasLower) {
      return String.fromCodePoint(style.base + 26 + (code - 97));
    }
    if (isDigit(code) && style.digits.length) {
      var glyph = digitGlyph(style, code - 48);
      if (glyph !== null) {
        return String.fromCodePoint(glyph);
      }
    }
    return ch;
  }

  function convert(style, text) {
    var out = "";
    for (var i = 0; i < text.length; i++) {
      out += convertChar(style, text.charAt(i));
    }
    return out;
  }

  function countConvertible(style, text) {
    var total = 0;
    var converted = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === " " || ch === "\n" || ch === "\t") { continue; }
      total += 1;
      if (convertChar(style, ch) !== ch) { converted += 1; }
    }
    return { total: total, converted: converted };
  }

  function coverage(style, text) {
    var stats = countConvertible(style, text);
    if (stats.total === 0) { return 0; }
    return Math.round((stats.converted / stats.total) * 100);
  }

  function buildCards() {
    STYLES.forEach(function (style) {
      var card = document.createElement("div");
      card.className = "style-card";

      var top = document.createElement("div");
      top.className = "style-top";

      var name = document.createElement("span");
      name.className = "style-name";
      name.textContent = style.name;

      var badge = document.createElement("span");
      badge.className = "coverage-badge";
      badge.textContent = "0%";

      top.appendChild(name);
      top.appendChild(badge);

      var output = document.createElement("div");
      output.className = "style-output is-empty";
      output.textContent = "Your text appears here";
      output.setAttribute("lang", "zxx");

      var button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-copy";
      button.textContent = "Copy";
      button.setAttribute("aria-label", "Copy " + style.name + " result");

      button.addEventListener("click", function () {
        var value = output.dataset.value || "";
        if (!value) {
          flash(button, "Nothing to copy", false);
          return;
        }
        copyText(value, function (ok) {
          flash(button, ok ? "Copied" : "Copy failed", ok);
        });
      });

      card.appendChild(top);
      card.appendChild(output);
      card.appendChild(button);
      results.appendChild(card);

      cards[style.id] = { output: output, badge: badge, button: button };
    });
  }

  function flash(button, label, ok) {
    var original = button.dataset.label || button.textContent;
    button.dataset.label = original;
    button.textContent = label;
    button.classList.toggle("copied", ok);
    window.clearTimeout(button._timer);
    button._timer = window.setTimeout(function () {
      button.textContent = original;
      button.classList.remove("copied");
    }, 1600);
  }

  function copyText(value, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(value).then(function () {
        done(true);
      }, function () {
        fallbackCopy(value, done);
      });
      return;
    }
    fallbackCopy(value, done);
  }

  function fallbackCopy(value, done) {
    var helper = document.createElement("textarea");
    helper.value = value;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(helper);
    done(ok);
  }

  function render() {
    var text = textarea.value;
    if (text.length > MAX_LENGTH) {
      text = text.slice(0, MAX_LENGTH);
      textarea.value = text;
    }

    charCount.textContent = text.length + " / " + MAX_LENGTH;

    var trimmed = text.trim();
    var best = 0;
    var bestStyle = "";

    STYLES.forEach(function (style) {
      var entry = cards[style.id];
      var result = convert(style, text);
      var pct = coverage(style, text);

      if (trimmed) {
        entry.output.textContent = result;
        entry.output.classList.remove("is-empty");
        entry.output.dataset.value = result;
      } else {
        entry.output.textContent = "Your text appears here";
        entry.output.classList.add("is-empty");
        entry.output.dataset.value = "";
      }

      entry.badge.textContent = pct + "%";
      entry.badge.classList.toggle("is-low", pct < 50);

      if (pct > best) {
        best = pct;
        bestStyle = style.name;
      }
    });

    if (!trimmed) {
      convertedCount.textContent = "0";
      statusLine.textContent = "Start typing to see circled text appear.";
      emptyState.hidden = false;
      results.hidden = true;
    } else {
      var stats = countConvertible(STYLES[0], text);
      convertedCount.textContent = String(stats.converted);
      statusLine.textContent = best > 0
        ? "Best match: " + bestStyle + " at " + best + "% coverage."
        : "No convertible letters yet — try adding Latin letters or digits.";
      emptyState.hidden = true;
      results.hidden = false;
    }

    drawChart(text);
  }

  function drawChart(text) {
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = canvas.clientWidth || 620;
    var cssHeight = 210;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    var ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var values = STYLES.map(function (style) {
      return { name: style.name, pct: coverage(style, text) };
    });

    var left = 6;
    var right = cssWidth - 40;
    var top = 14;
    var rowHeight = (cssHeight - top - 8) / values.length;
    var barHeight = Math.min(14, rowHeight - 6);
    var chartWidth = right - left;

    ctx.font = "11px Segoe UI, Arial, sans-serif";
    ctx.textBaseline = "middle";

    values.forEach(function (row, index) {
      var y = top + index * rowHeight;
      var labelY = y + rowHeight / 2;
      var barY = labelY - barHeight / 2;

      ctx.fillStyle = "#efe7f7";
      ctx.fillRect(left + 150, barY, chartWidth - 150, barHeight);

      var width = Math.round((chartWidth - 150) * (row.pct / 100));
      ctx.fillStyle = row.pct >= 50 ? "#60089c" : "#a463d4";
      if (width > 0) {
        ctx.fillRect(left + 150, barY, width, barHeight);
      }

      ctx.fillStyle = "#5b5268";
      ctx.fillText(row.name, left, labelY);

      ctx.fillStyle = "#4c077b";
      ctx.textAlign = "right";
      ctx.fillText(row.pct + "%", right + 34, labelY);
      ctx.textAlign = "left";
    });

    ctx.strokeStyle = "#e3d9ee";
    ctx.beginPath();
    ctx.moveTo(left + 150, top - 4);
    ctx.lineTo(left + 150, cssHeight - 4);
    ctx.stroke();
  }

  copyAllBtn.addEventListener("click", function () {
    var text = textarea.value.trim();
    if (!text) {
      copyAllBtn.textContent = "Type something first";
      window.setTimeout(function () { copyAllBtn.textContent = "Copy all styles"; }, 1600);
      return;
    }
    var lines = STYLES.map(function (style) {
      return style.name + ": " + convert(style, text);
    });
    copyText(lines.join("\n"), function (ok) {
      copyAllBtn.textContent = ok ? "Copied all" : "Copy failed";
      window.setTimeout(function () { copyAllBtn.textContent = "Copy all styles"; }, 1600);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll(".btn-sample"), function (button) {
    button.addEventListener("click", function () {
      var sample = button.dataset.sample || "";
      textarea.value = sample === "Clear" ? "" : sample;
      textarea.focus();
      render();
    });
  });

  textarea.addEventListener("input", render);
  window.addEventListener("resize", function () {
    window.clearTimeout(window._chartTimer);
    window._chartTimer = window.setTimeout(function () { drawChart(textarea.value); }, 120);
  });

  buildCards();
  render();
})();
