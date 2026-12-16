(function () {
  "use strict";

  var form = document.getElementById("be-form");
  var fixedInput = document.getElementById("fixed-costs");
  var priceInput = document.getElementById("unit-price");
  var variableInput = document.getElementById("unit-variable");
  var expectedInput = document.getElementById("expected-units");
  var errorBox = document.getElementById("error-msg");
  var resetBtn = document.getElementById("reset-btn");
  var canvas = document.getElementById("be-chart");

  var out = {
    units: document.getElementById("be-units"),
    unitsNote: document.getElementById("be-units-note"),
    revenue: document.getElementById("be-revenue"),
    contribution: document.getElementById("contribution"),
    cmRatio: document.getElementById("cm-ratio"),
    profit: document.getElementById("forecast-profit"),
    profitNote: document.getElementById("forecast-note"),
    safety: document.getElementById("safety"),
    safetyNote: document.getElementById("safety-note"),
    volumeBody: document.getElementById("volume-body")
  };

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });
  var moneyCents = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  var number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

  function formatMoney(value) {
    return Math.abs(value) >= 100 ? money.format(value) : moneyCents.format(value);
  }

  function signedMoney(value) {
    return (value < 0 ? "\u2212" : "") + formatMoney(Math.abs(value));
  }

  function readNumber(input, label, allowZero) {
    var raw = input.value.trim();
    if (raw === "") {
      throw new Error("Enter a value for " + label + ".");
    }
    var value = Number(raw);
    if (!isFinite(value)) {
      throw new Error(label + " must be a number.");
    }
    if (value < 0) {
      throw new Error(label + " cannot be negative.");
    }
    if (!allowZero && value === 0) {
      throw new Error(label + " must be greater than zero.");
    }
    if (value > 1000000000) {
      throw new Error(label + " looks too large — check the units.");
    }
    return value;
  }

  function showError(message) {
    errorBox.textContent = message;
    errorBox.hidden = false;
    out.volumeBody.innerHTML = "";
    clearCanvas();
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = "";
  }

  function calculate() {
    var fixed = readNumber(fixedInput, "Fixed costs", true);
    var price = readNumber(priceInput, "Price per unit", false);
    var variable = readNumber(variableInput, "Variable cost per unit", true);

    if (variable >= price) {
      throw new Error(
        "Variable cost per unit must be below the price. At $" +
          variable.toFixed(2) +
          " cost against a $" +
          price.toFixed(2) +
          " price, every sale loses money and there is no break-even point."
      );
    }

    var contribution = price - variable;
    var breakEvenUnits = fixed / contribution;
    var breakEvenRevenue = breakEvenUnits * price;
    var cmRatio = contribution / price;

    var expected = null;
    if (expectedInput.value.trim() !== "") {
      expected = readNumber(expectedInput, "Expected units sold", true);
    }

    return {
      fixed: fixed,
      price: price,
      variable: variable,
      contribution: contribution,
      breakEvenUnits: breakEvenUnits,
      breakEvenRevenue: breakEvenRevenue,
      cmRatio: cmRatio,
      expected: expected
    };
  }

  function render(data) {
    var unitsRounded = Math.ceil(data.breakEvenUnits);
    out.units.textContent = number.format(unitsRounded);
    out.unitsNote.textContent =
      "units per period (exact: " + data.breakEvenUnits.toFixed(2) + ")";
    out.revenue.textContent = formatMoney(data.breakEvenRevenue);
    out.contribution.textContent = formatMoney(data.contribution);
    out.cmRatio.textContent = (data.cmRatio * 100).toFixed(1) + "%";

    if (data.expected === null) {
      out.profit.textContent = "—";
      out.profit.classList.remove("is-negative");
      out.profitNote.textContent = "add expected units to see this";
      out.safety.textContent = "—";
      out.safetyNote.textContent = "add expected units to see this";
    } else {
      var profit = data.expected * data.contribution - data.fixed;
      out.profit.textContent = signedMoney(profit);
      out.profit.classList.toggle("is-negative", profit < 0);
      out.profitNote.textContent = "at " + number.format(data.expected) + " units sold";

      var cushionUnits = data.expected - data.breakEvenUnits;
      var cushionPercent =
        data.expected > 0 ? (cushionUnits / data.expected) * 100 : 0;
      out.safety.textContent = cushionPercent.toFixed(1) + "%";
      out.safetyNote.textContent =
        number.format(Math.round(cushionUnits)) +
        " units above break-even" +
        (cushionPercent < 0 ? " — currently below break-even" : "");
    }

    renderTable(data);
    drawChart(data);
  }

  function renderTable(data) {
    var steps = [0, 0.5, 0.75, 1, 1.25, 1.5, 2];
    var rows = steps.map(function (factor) {
      return factor === 1
        ? Math.ceil(data.breakEvenUnits)
        : Math.round(data.breakEvenUnits * factor);
    });
    if (data.expected !== null) {
      rows.push(Math.round(data.expected));
    }
    rows = rows.filter(function (units, index) {
      return units >= 0 && rows.indexOf(units) === index;
    });
    rows.sort(function (a, b) {
      return a - b;
    });

    var html = rows
      .map(function (units) {
        var revenue = units * data.price;
        var totalCost = data.fixed + units * data.variable;
        var profit = revenue - totalCost;
        var isBreakEven = units === Math.ceil(data.breakEvenUnits);
        var profitClass = profit < -0.5 ? "neg" : profit > 0.5 ? "pos" : "";
        return (
          '<tr class="' + (isBreakEven ? "is-breakeven" : "") + '">' +
          "<td>" + number.format(units) + "</td>" +
          "<td>" + formatMoney(revenue) + "</td>" +
          "<td>" + formatMoney(totalCost) + "</td>" +
          '<td class="' + profitClass + '">' + signedMoney(profit) + "</td>" +
          "</tr>"
        );
      })
      .join("");

    out.volumeBody.innerHTML = html;
  }

  function clearCanvas() {
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#f8f2fd";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#5b5167";
    ctx.font = "16px Inter, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Enter valid numbers to see the chart", canvas.width / 2, canvas.height / 2);
  }

  function drawChart(data) {
    var ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    var width = canvas.width;
    var height = canvas.height;
    var padding = { top: 24, right: 20, bottom: 46, left: 68 };
    var plotWidth = width - padding.left - padding.right;
    var plotHeight = height - padding.top - padding.bottom;

    var maxUnits = Math.max(
      data.breakEvenUnits * 1.8,
      data.expected !== null ? data.expected * 1.1 : 0,
      10
    );
    var maxRevenue = maxUnits * data.price;
    var maxCost = data.fixed + maxUnits * data.variable;
    var maxValue = Math.max(maxRevenue, maxCost) * 1.06;

    function x(units) {
      return padding.left + (units / maxUnits) * plotWidth;
    }
    function y(value) {
      return padding.top + plotHeight - (value / maxValue) * plotHeight;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    // grid + y labels
    ctx.strokeStyle = "#eee6f6";
    ctx.lineWidth = 1;
    ctx.font = "12px Inter, sans-serif";
    ctx.fillStyle = "#7b7189";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    var gridLines = 4;
    for (var i = 0; i <= gridLines; i++) {
      var value = (maxValue / gridLines) * i;
      var yPos = y(value);
      ctx.beginPath();
      ctx.moveTo(padding.left, yPos);
      ctx.lineTo(padding.left + plotWidth, yPos);
      ctx.stroke();
      ctx.fillText(shortMoney(value), padding.left - 10, yPos);
    }

    // x labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    for (var j = 0; j <= 4; j++) {
      var unitsLabel = (maxUnits / 4) * j;
      ctx.fillText(number.format(Math.round(unitsLabel)), x(unitsLabel), padding.top + plotHeight + 10);
    }
    ctx.fillStyle = "#5b5167";
    ctx.font = "12px Inter, sans-serif";
    ctx.fillText("Units sold", padding.left + plotWidth / 2, padding.top + plotHeight + 28);

    // break-even vertical guide
    var beX = x(data.breakEvenUnits);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = "#b487d8";
    ctx.beginPath();
    ctx.moveTo(beX, padding.top);
    ctx.lineTo(beX, padding.top + plotHeight);
    ctx.stroke();
    ctx.restore();

    // fixed cost line
    ctx.strokeStyle = "#9aa3b2";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x(0), y(data.fixed));
    ctx.lineTo(x(maxUnits), y(data.fixed));
    ctx.stroke();

    // total cost line
    ctx.strokeStyle = "#c98f2b";
    ctx.beginPath();
    ctx.moveTo(x(0), y(data.fixed));
    ctx.lineTo(x(maxUnits), y(data.fixed + maxUnits * data.variable));
    ctx.stroke();

    // revenue line
    ctx.strokeStyle = "#60089c";
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    ctx.lineTo(x(maxUnits), y(maxUnits * data.price));
    ctx.stroke();

    // loss / profit shading between break-even and chart edge
    ctx.fillStyle = "rgba(96, 8, 156, 0.07)";
    ctx.beginPath();
    ctx.moveTo(beX, y(data.breakEvenUnits * data.price));
    ctx.lineTo(x(maxUnits), y(maxUnits * data.price));
    ctx.lineTo(x(maxUnits), y(data.fixed + maxUnits * data.variable));
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(179, 38, 30, 0.06)";
    ctx.beginPath();
    ctx.moveTo(x(0), y(0));
    ctx.lineTo(beX, y(data.breakEvenUnits * data.price));
    ctx.lineTo(x(0), y(data.fixed));
    ctx.closePath();
    ctx.fill();

    // break-even marker
    ctx.fillStyle = "#2d0448";
    ctx.beginPath();
    ctx.arc(beX, y(data.breakEvenUnits * data.price), 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(beX, y(data.breakEvenUnits * data.price), 2, 0, Math.PI * 2);
    ctx.fill();

    // break-even label
    ctx.fillStyle = "#2d0448";
    ctx.font = "600 12px Inter, sans-serif";
    ctx.textAlign = beX > padding.left + plotWidth * 0.7 ? "right" : "left";
    ctx.textBaseline = "bottom";
    var labelX = beX + (beX > padding.left + plotWidth * 0.7 ? -8 : 8);
    ctx.fillText("Break-even " + number.format(Math.ceil(data.breakEvenUnits)) + " units", labelX, y(data.breakEvenUnits * data.price) - 8);

    // expected-volume marker
    if (data.expected !== null && data.expected > 0) {
      var expX = x(Math.min(data.expected, maxUnits));
      ctx.strokeStyle = "#7d2bbd";
      ctx.lineWidth = 1.5;
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(expX, padding.top);
      ctx.lineTo(expX, padding.top + plotHeight);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#7d2bbd";
      ctx.font = "12px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("your forecast", expX, padding.top + 2);
    }

    // axes
    ctx.strokeStyle = "#d9cbe8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + plotHeight);
    ctx.lineTo(padding.left + plotWidth, padding.top + plotHeight);
    ctx.stroke();
  }

  function shortMoney(value) {
    if (value >= 1000000) {
      return "$" + (value / 1000000).toFixed(1) + "M";
    }
    if (value >= 1000) {
      return "$" + Math.round(value / 1000) + "k";
    }
    return "$" + Math.round(value);
  }

  function update() {
    clearError();
    var data;
    try {
      data = calculate();
    } catch (error) {
      showError(error.message);
      return;
    }
    render(data);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    update();
  });

  [fixedInput, priceInput, variableInput, expectedInput].forEach(function (input) {
    input.addEventListener("input", update);
  });

  resetBtn.addEventListener("click", function () {
    fixedInput.value = 12000;
    priceInput.value = 45;
    variableInput.value = 18;
    expectedInput.value = 800;
    update();
    fixedInput.focus();
  });

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) {
      clearTimeout(resizeTimer);
    }
    resizeTimer = setTimeout(update, 150);
  });

  update();
})();
