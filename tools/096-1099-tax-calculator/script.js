(function () {
  "use strict";

  var SS_WAGE_BASE = 184500;
  var SE_FACTOR = 0.9235;
  var STANDARD_DEDUCTION = { single: 16100, mfj: 32200 };
  var ADDL_MEDICARE_THRESHOLD = { single: 200000, mfj: 250000 };
  var BRACKETS = {
    single: [
      [12400, 0.10], [50400, 0.12], [105700, 0.22], [201775, 0.24],
      [256225, 0.32], [640600, 0.35], [Infinity, 0.37]
    ],
    mfj: [
      [24800, 0.10], [100800, 0.12], [211400, 0.22], [403550, 0.24],
      [512450, 0.32], [768700, 0.35], [Infinity, 0.37]
    ]
  };
  var RING_RADIUS = 72;
  var RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  var form = document.getElementById("tax-form");
  var errorBox = document.getElementById("form-error");
  var fields = {
    income: document.getElementById("income"),
    expenses: document.getElementById("expenses"),
    wages: document.getElementById("wages"),
    status: document.getElementById("status")
  };

  var out = {
    totalTax: document.getElementById("total-tax"),
    effective: document.getElementById("effective"),
    profit: document.getElementById("r-profit"),
    se: document.getElementById("r-se"),
    half: document.getElementById("r-half"),
    qbi: document.getElementById("r-qbi"),
    taxable: document.getElementById("r-taxable"),
    fed: document.getElementById("r-fed"),
    total: document.getElementById("r-total"),
    take: document.getElementById("r-take"),
    quarter: document.getElementById("r-quarter"),
    pct: document.getElementById("set-aside-pct"),
    bracket: document.getElementById("bracket"),
    segTake: document.getElementById("seg-take"),
    segSe: document.getElementById("seg-se"),
    segFed: document.getElementById("seg-fed"),
    ringTake: document.getElementById("ring-take"),
    ringTax: document.getElementById("ring-tax"),
    ringLabel: document.getElementById("ring-label")
  };

  var money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  });

  function fmt(value) {
    return money.format(Math.round(value));
  }

  function readAmount(input, label) {
    var raw = input.value.trim();
    if (raw === "") {
      return { ok: false, message: "Enter a value for " + label + " (use 0 if it does not apply)." };
    }
    var value = Number(raw);
    if (!isFinite(value)) {
      return { ok: false, message: label + " must be a number." };
    }
    if (value < 0) {
      return { ok: false, message: label + " cannot be negative." };
    }
    if (value > 100000000) {
      return { ok: false, message: label + " looks too large — check for a typo." };
    }
    return { ok: true, value: value };
  }

  function taxFromBrackets(taxable, status) {
    var table = BRACKETS[status];
    var tax = 0;
    var lower = 0;
    var marginal = table[0][1];
    for (var i = 0; i < table.length; i++) {
      var ceiling = table[i][0];
      var rate = table[i][1];
      if (taxable > lower) {
        tax += (Math.min(taxable, ceiling) - lower) * rate;
        marginal = rate;
      }
      lower = ceiling;
      if (taxable <= ceiling) break;
    }
    return { tax: tax, marginal: marginal };
  }

  function calculate(input) {
    var status = BRACKETS[input.status] ? input.status : "single";
    var profit = Math.max(0, input.income - input.expenses);
    var seBase = profit * SE_FACTOR;

    var ssRoom = Math.max(0, SS_WAGE_BASE - input.wages);
    var socialSecurity = 0.124 * Math.min(seBase, ssRoom);
    var medicare = 0.029 * seBase;
    var extraMedicareBase = Math.max(0, input.wages + seBase - ADDL_MEDICARE_THRESHOLD[status]);
    var additionalMedicare = 0.009 * extraMedicareBase;
    var seTax = socialSecurity + medicare + additionalMedicare;
    var halfSe = (socialSecurity + medicare) / 2;

    var agi = profit + input.wages - halfSe;
    var standardDeduction = STANDARD_DEDUCTION[status];
    var taxableBeforeQbi = Math.max(0, agi - standardDeduction);
    var qbi = Math.min(0.2 * Math.max(0, profit - halfSe), 0.2 * taxableBeforeQbi);
    var taxable = Math.max(0, taxableBeforeQbi - qbi);

    var incomeTax = taxFromBrackets(taxable, status);
    var totalTax = seTax + incomeTax.tax;

    return {
      profit: profit,
      seTax: seTax,
      halfSe: halfSe,
      qbi: qbi,
      taxable: taxable,
      incomeTax: incomeTax.tax,
      marginal: incomeTax.marginal,
      totalTax: totalTax,
      takeHome: Math.max(0, profit - totalTax),
      effectiveRate: profit > 0 ? totalTax / profit : 0
    };
  }

  function render(result) {
    out.totalTax.textContent = fmt(result.totalTax);
    out.effective.textContent = result.profit > 0
      ? "Effective rate " + (result.effectiveRate * 100).toFixed(1) + "% of net profit"
      : "Add income above zero to see a rate";

    out.profit.textContent = fmt(result.profit);
    out.se.textContent = fmt(result.seTax);
    out.half.textContent = "−" + fmt(result.halfSe);
    out.qbi.textContent = "−" + fmt(result.qbi);
    out.taxable.textContent = fmt(result.taxable);
    out.fed.textContent = fmt(result.incomeTax);
    out.total.textContent = fmt(result.totalTax);
    out.take.textContent = fmt(result.takeHome);
    out.quarter.textContent = fmt(result.totalTax / 4);

    out.pct.textContent = (result.effectiveRate * 100).toFixed(1) + "%";
    out.bracket.textContent = (result.marginal * 100).toFixed(0) + "%";

    var base = result.profit > 0 ? result.profit : 1;
    var takeShare = result.profit > 0 ? result.takeHome / base : 1;
    var seShare = result.profit > 0 ? result.seTax / base : 0;
    var fedShare = result.profit > 0 ? result.incomeTax / base : 0;
    var total = takeShare + seShare + fedShare || 1;

    out.segTake.style.width = (takeShare / total) * 100 + "%";
    out.segSe.style.width = (seShare / total) * 100 + "%";
    out.segFed.style.width = (fedShare / total) * 100 + "%";

    var keptLength = RING_CIRCUMFERENCE * (takeShare / total);
    var taxLength = RING_CIRCUMFERENCE * ((seShare + fedShare) / total);
    out.ringTake.setAttribute("stroke-dasharray", keptLength + " " + RING_CIRCUMFERENCE);
    out.ringTake.setAttribute("stroke-dashoffset", "0");
    out.ringTax.setAttribute("stroke-dasharray", taxLength + " " + RING_CIRCUMFERENCE);
    out.ringTax.setAttribute("stroke-dashoffset", String(-keptLength));
    out.ringLabel.textContent = Math.round((1 - (seShare + fedShare) / total) * 100) + "%";
  }

  function clearInvalid() {
    Object.keys(fields).forEach(function (key) {
      if (fields[key].classList) fields[key].classList.remove("invalid");
    });
  }

  function handleSubmit(event) {
    if (event) event.preventDefault();
    clearInvalid();
    errorBox.textContent = "";

    var income = readAmount(fields.income, "1099 income");
    var expenses = readAmount(fields.expenses, "business expenses");
    var wages = readAmount(fields.wages, "W-2 wages");

    var problems = [];
    if (!income.ok) { problems.push(income.message); fields.income.classList.add("invalid"); }
    if (!expenses.ok) { problems.push(expenses.message); fields.expenses.classList.add("invalid"); }
    if (!wages.ok) { problems.push(wages.message); fields.wages.classList.add("invalid"); }

    if (problems.length) {
      errorBox.textContent = problems[0];
      render(calculate({ income: 0, expenses: 0, wages: 0, status: fields.status.value }));
      return;
    }

    if (expenses.value > income.value) {
      errorBox.textContent = "Expenses are higher than income, so net profit is treated as $0. Double-check the figures if that is not intended.";
    }

    render(calculate({
      income: income.value,
      expenses: expenses.value,
      wages: wages.value,
      status: fields.status.value
    }));
  }

  form.addEventListener("submit", handleSubmit);
  fields.status.addEventListener("change", handleSubmit);
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener("input", function () {
      fields[key].classList.remove("invalid");
    });
  });

  document.getElementById("reset").addEventListener("click", function () {
    form.reset();
    clearInvalid();
    errorBox.textContent = "";
    handleSubmit();
    fields.income.focus();
  });

  handleSubmit();
})();
