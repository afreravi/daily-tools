(function () {
  "use strict";

  var form = document.getElementById("era-form");
  var errorBox = document.getElementById("error-msg");
  var resetBtn = document.getElementById("reset-btn");
  var chart = document.getElementById("era-chart");
  var chartSummary = document.getElementById("chart-summary");
  var tableBody = document.getElementById("sensitivity-body");

  var fields = {
    earnedRuns: document.getElementById("earned-runs"),
    innings: document.getElementById("innings"),
    outs: document.getElementById("outs"),
    hits: document.getElementById("hits"),
    walks: document.getElementById("walks"),
    strikeouts: document.getElementById("strikeouts"),
    leagueEra: document.getElementById("league-era")
  };

  var out = {
    era: document.getElementById("era-value"),
    band: document.getElementById("era-band"),
    ip: document.getElementById("ip-value"),
    whip: document.getElementById("whip-value"),
    k9: document.getElementById("k9-value"),
    kbb: document.getElementById("kbb-value"),
    eraPlus: document.getElementById("era-plus-value"),
    rpi: document.getElementById("rpi-value")
  };

  var BANDS = [
    { name: "Elite", min: 0, max: 2.99, label: "under 3.00" },
    { name: "Good", min: 3, max: 3.99, label: "3.00-3.99" },
    { name: "Average", min: 4, max: 4.49, label: "4.00-4.49" },
    { name: "Below avg", min: 4.5, max: 5.49, label: "4.50-5.49" },
    { name: "Poor", min: 5.5, max: 99, label: "5.50+" }
  ];

  var DEFAULTS = {
    "earned-runs": "34",
    innings: "87",
    outs: "2",
    hits: "78",
    walks: "24",
    strikeouts: "96",
    "league-era": "4.10"
  };

  function num(el) {
    var raw = String(el.value).trim();
    if (raw === "") return null;
    var v = Number(raw);
    return isFinite(v) ? v : NaN;
  }

  function fmt(value, digits) {
    return value.toFixed(digits === undefined ? 2 : digits);
  }

  function bandFor(era) {
    for (var i = 0; i < BANDS.length; i += 1) {
      if (era >= BANDS[i].min && era <= BANDS[i].max) return BANDS[i];
    }
    return BANDS[4];
  }

  function bandMessage(era) {
    var b = bandFor(era);
    if (b.name === "Elite") return "Elite — an ace-level earned run average";
    if (b.name === "Good") return "Good — better than a league-average starter";
    if (b.name === "Average") return "Average — right around league norm";
    if (b.name === "Below avg") return "Below average — hitters are getting to him";
    return "Poor — well above league average";
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
  }

  function clearError() {
    errorBox.textContent = "";
    errorBox.hidden = true;
  }

  function readInputs() {
    var er = num(fields.earnedRuns);
    var inn = num(fields.innings);
    var outs = Number(fields.outs.value);
    var hits = num(fields.hits);
    var walks = num(fields.walks);
    var ks = num(fields.strikeouts);
    var league = num(fields.leagueEra);

    if (er === null || inn === null) {
      return { error: "Enter both earned runs and innings pitched to see an ERA." };
    }
    if (isNaN(er) || isNaN(inn)) {
      return { error: "Only numbers are accepted. Check the earned runs and innings fields." };
    }
    if (er < 0 || inn < 0) {
      return { error: "Earned runs and innings pitched cannot be negative." };
    }
    if (er > 400) {
      return { error: "Earned runs above 400 is not a realistic season line — enter 400 or fewer." };
    }
    if (inn > 400) {
      return { error: "Innings pitched above 400 is not a realistic season line — enter 400 or fewer." };
    }
    var totalIp = inn + outs / 3;
    if (totalIp <= 0) {
      return { error: "Innings pitched must be greater than zero — ERA needs at least one out recorded." };
    }
    if (hits !== null && (isNaN(hits) || hits < 0)) {
      return { error: "Hits allowed must be zero or a positive number." };
    }
    if (walks !== null && (isNaN(walks) || walks < 0)) {
      return { error: "Walks allowed must be zero or a positive number." };
    }
    if (ks !== null && (isNaN(ks) || ks < 0)) {
      return { error: "Strikeouts must be zero or a positive number." };
    }
    if (league !== null && (isNaN(league) || league <= 0)) {
      return { error: "League ERA must be a positive number, for example 4.10." };
    }

    return {
      earnedRuns: er,
      innings: inn,
      outs: outs,
      totalIp: totalIp,
      hits: hits,
      walks: walks,
      strikeouts: ks,
      leagueEra: league
    };
  }

  function renderTable(earnedRuns, totalIp) {
    var rows = "";
    for (var delta = -2; delta <= 2; delta += 1) {
      var runs = earnedRuns + delta;
      if (runs < 0) continue;
      var era = (runs * 9) / totalIp;
      var diff = era - (earnedRuns * 9) / totalIp;
      var diffText = delta === 0 ? "—" : (diff > 0 ? "+" : "") + fmt(diff);
      var diffClass = delta === 0 ? "" : (diff > 0 ? "delta-bad" : "delta-good");
      rows +=
        '<tr class="' + (delta === 0 ? "is-current" : "") + '">' +
        "<td>" + runs + "</td>" +
        "<td>" + fmt(era) + "</td>" +
        '<td class="' + diffClass + '">' + diffText + "</td>" +
        "</tr>";
    }
    tableBody.innerHTML = rows;
  }

  function drawChart(era) {
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = chart.clientWidth || 640;
    var cssHeight = 260;
    chart.width = Math.round(cssWidth * dpr);
    chart.height = Math.round(cssHeight * dpr);
    var ctx = chart.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var padLeft = 44;
    var padRight = 16;
    var padTop = 18;
    var padBottom = 46;
    var plotW = cssWidth - padLeft - padRight;
    var plotH = cssHeight - padTop - padBottom;
    var maxEra = 7;

    ctx.strokeStyle = "#e6dcef";
    ctx.lineWidth = 1;
    ctx.font = "11px Inter, sans-serif";
    ctx.fillStyle = "#574a63";
    ctx.textAlign = "right";
    for (var tick = 0; tick <= maxEra; tick += 1) {
      var y = padTop + plotH - (tick / maxEra) * plotH;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(padLeft + plotW, y);
      ctx.stroke();
      ctx.fillText(String(tick), padLeft - 8, y + 4);
    }

    var barGap = 14;
    var barW = (plotW - barGap * (BANDS.length - 1)) / BANDS.length;
    var colors = ["#4a0678", "#7b1fb8", "#a561d6", "#c9a4e4", "#e0cdf0"];
    var activeIndex = BANDS.indexOf(bandFor(era));

    for (var i = 0; i < BANDS.length; i += 1) {
      var b = BANDS[i];
      var top = Math.min(b.max, maxEra);
      var barH = (top / maxEra) * plotH;
      var x = padLeft + i * (barW + barGap);
      var yTop = padTop + plotH - barH;

      ctx.fillStyle = i === activeIndex ? colors[i] : "#f0e7f8";
      ctx.fillRect(x, yTop, barW, barH);
      if (i === activeIndex) {
        ctx.strokeStyle = "#3a0559";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, yTop, barW, barH);
        ctx.lineWidth = 1;
      }

      ctx.fillStyle = "#241a2c";
      ctx.textAlign = "center";
      ctx.font = "11px Inter, sans-serif";
      ctx.fillText(b.name, x + barW / 2, padTop + plotH + 16);
      ctx.fillStyle = "#574a63";
      ctx.fillText(b.label, x + barW / 2, padTop + plotH + 30);
    }

    var capped = Math.min(era, maxEra);
    var markerY = padTop + plotH - (capped / maxEra) * plotH;
    ctx.strokeStyle = "#1f7a4d";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(padLeft, markerY);
    ctx.lineTo(padLeft + plotW, markerY);
    ctx.stroke();
    ctx.setLineDash([]);

    var tagText = "Your ERA " + fmt(era);
    ctx.font = "600 12px Inter, sans-serif";
    var tagW = ctx.measureText(tagText).width + 16;
    var tagX = padLeft + plotW - tagW;
    var tagY = Math.max(padTop, Math.min(markerY - 22, padTop + plotH - 22));
    ctx.fillStyle = "#1f7a4d";
    ctx.fillRect(tagX, tagY, tagW, 20);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.fillText(tagText, tagX + tagW / 2, tagY + 14);

    ctx.textAlign = "left";
    ctx.fillStyle = "#574a63";
    ctx.font = "11px Inter, sans-serif";
    ctx.fillText("ERA bands (runs per nine innings)", padLeft, cssHeight - 6);

    chartSummary.textContent =
      "Your earned run average of " + fmt(era) + " falls in the " + bandFor(era).name +
      " band (" + bandFor(era).label + ").";
  }

  function update() {
    var data = readInputs();
    if (data.error) {
      showError(data.error);
      out.era.textContent = "—";
      out.band.textContent = "Fix the input above to see a result";
      [out.ip, out.whip, out.k9, out.kbb, out.eraPlus, out.rpi].forEach(function (el) {
        el.textContent = "—";
      });
      tableBody.innerHTML = "";
      chartSummary.textContent = data.error;
      return;
    }

    clearError();

    var era = (data.earnedRuns * 9) / data.totalIp;
    out.era.textContent = fmt(era);
    out.band.textContent = bandMessage(era);
    out.ip.textContent = data.innings + "." + data.outs;
    out.rpi.textContent = fmt(data.earnedRuns / data.totalIp);

    if (data.hits !== null && data.walks !== null) {
      out.whip.textContent = fmt((data.hits + data.walks) / data.totalIp);
    } else {
      out.whip.textContent = "—";
    }

    if (data.strikeouts !== null) {
      out.k9.textContent = fmt((data.strikeouts * 9) / data.totalIp);
    } else {
      out.k9.textContent = "—";
    }

    if (data.strikeouts !== null && data.walks !== null) {
      out.kbb.textContent = data.walks > 0 ? fmt(data.strikeouts / data.walks) : "∞";
    } else {
      out.kbb.textContent = "—";
    }

    if (data.leagueEra !== null && era > 0) {
      out.eraPlus.textContent = String(Math.round((data.leagueEra / era) * 100));
    } else {
      out.eraPlus.textContent = era === 0 ? "∞" : "—";
    }

    renderTable(data.earnedRuns, data.totalIp);
    drawChart(era);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    update();
  });

  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("input", update);
    fields[key].addEventListener("change", update);
  });

  resetBtn.addEventListener("click", function () {
    Object.keys(DEFAULTS).forEach(function (id) {
      document.getElementById(id).value = DEFAULTS[id];
    });
    clearError();
    update();
  });

  window.addEventListener("resize", function () {
    var data = readInputs();
    if (!data.error) drawChart((data.earnedRuns * 9) / data.totalIp);
  });

  update();
})();
