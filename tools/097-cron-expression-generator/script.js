(function () {
  'use strict';

  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  var DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  var SPECS = {
    minute: { label: 'Minute', min: 0, max: 59 },
    hour: { label: 'Hour', min: 0, max: 23 },
    dom: { label: 'Day of month', min: 1, max: 31 },
    month: { label: 'Month', min: 1, max: 12, names: MONTHS },
    dow: { label: 'Day of week', min: 0, max: 7, names: DAYS }
  };

  var ORDER = ['minute', 'hour', 'dom', 'month', 'dow'];

  var el = {
    form: document.getElementById('cron-form'),
    expr: document.getElementById('expr'),
    copy: document.getElementById('copy-btn'),
    status: document.getElementById('status'),
    sentence: document.getElementById('sentence'),
    meta: document.getElementById('meta'),
    runList: document.getElementById('run-list'),
    chart: document.getElementById('chart'),
    chartAxis: document.getElementById('chart-axis'),
    chartNote: document.getElementById('chart-note'),
    chartBody: document.querySelector('#chart-table tbody'),
    fields: {
      minute: document.getElementById('f-minute'),
      hour: document.getElementById('f-hour'),
      dom: document.getElementById('f-dom'),
      month: document.getElementById('f-month'),
      dow: document.getElementById('f-dow')
    }
  };

  function pad(n) { return n < 10 ? '0' + n : String(n); }

  function tokenToNumber(token, spec) {
    var raw = String(token).trim();
    if (!raw) throw new Error(spec.label + ' field has an empty value.');
    if (spec.names) {
      var idx = spec.names.indexOf(raw.toUpperCase());
      if (idx !== -1) return spec.key === 'month' ? idx + 1 : idx;
    }
    if (!/^\d+$/.test(raw)) {
      throw new Error('"' + raw + '" is not a valid ' + spec.label.toLowerCase() + ' value.');
    }
    var num = Number(raw);
    if (num < spec.min || num > spec.max) {
      throw new Error(spec.label + ' must be between ' + spec.min + ' and ' + spec.max + ' (got ' + num + ').');
    }
    return num;
  }

  function parseField(raw, spec) {
    var text = String(raw == null ? '' : raw).trim();
    if (!text) throw new Error(spec.label + ' field is empty.');
    var values = [];
    var seen = {};
    text.split(',').forEach(function (piece) {
      var part = piece.trim();
      if (!part) throw new Error(spec.label + ' field has an empty list item.');
      var halves = part.split('/');
      if (halves.length > 2) throw new Error('Too many "/" in "' + part + '".');
      var base = halves[0].trim();
      var step = 1;
      if (halves.length === 2) {
        if (!/^\d+$/.test(halves[1].trim())) {
          throw new Error('Step in "' + part + '" must be a whole number.');
        }
        step = Number(halves[1]);
        if (step < 1) throw new Error('Step in "' + part + '" must be 1 or more.');
      }
      var start, end;
      if (base === '*') {
        start = spec.min;
        end = spec.max;
      } else if (base.indexOf('-') !== -1) {
        var bits = base.split('-');
        if (bits.length !== 2) throw new Error('Range "' + part + '" has too many "-" characters.');
        start = tokenToNumber(bits[0], spec);
        end = tokenToNumber(bits[1], spec);
      } else {
        start = tokenToNumber(base, spec);
        end = halves.length === 2 ? spec.max : start;
      }
      if (start > end) {
        throw new Error('Range "' + part + '" runs backwards (' + start + ' to ' + end + ').');
      }
      for (var v = start; v <= end; v += step) {
        var norm = (spec.key === 'dow' && v === 7) ? 0 : v;
        if (!seen[norm]) {
          seen[norm] = true;
          values.push(norm);
        }
      }
    });
    if (!values.length) throw new Error(spec.label + ' field matched no values.');
    values.sort(function (a, b) { return a - b; });
    return values;
  }

  function parseExpression(text) {
    var trimmed = String(text || '').trim().replace(/\s+/g, ' ');
    if (!trimmed) throw new Error('Type a cron expression to get started.');
    var parts = trimmed.split(' ');
    if (parts.length !== 5) {
      throw new Error('A standard cron expression has 5 fields; this one has ' + parts.length +
        '. Quartz-style schedulers add a leading seconds field.');
    }
    var parsed = { raw: {}, sets: {} };
    ORDER.forEach(function (key, i) {
      var spec = Object.assign({ key: key }, SPECS[key]);
      parsed.raw[key] = parts[i];
      parsed.sets[key] = parseField(parts[i], spec);
    });
    return parsed;
  }

  function matches(parsed, date) {
    var s = parsed.sets;
    if (s.minute.indexOf(date.getMinutes()) === -1) return false;
    if (s.hour.indexOf(date.getHours()) === -1) return false;
    if (s.month.indexOf(date.getMonth() + 1) === -1) return false;
    var domFree = parsed.raw.dom === '*';
    var dowFree = parsed.raw.dow === '*';
    var domOk = s.dom.indexOf(date.getDate()) !== -1;
    var dowOk = s.dow.indexOf(date.getDay()) !== -1;
    if (domFree && dowFree) return true;
    if (domFree) return dowOk;
    if (dowFree) return domOk;
    return domOk || dowOk;
  }

  function nextRuns(parsed, count) {
    var out = [];
    var cursor = new Date();
    cursor.setSeconds(0, 0);
    cursor.setMinutes(cursor.getMinutes() + 1);
    var limit = 366 * 24 * 60;
    for (var i = 0; i < limit && out.length < count; i++) {
      if (matches(parsed, cursor)) out.push(new Date(cursor.getTime()));
      cursor.setMinutes(cursor.getMinutes() + 1);
    }
    return out;
  }

  function hourlyCounts(parsed, days) {
    var counts = new Array(24).fill(0);
    var cursor = new Date();
    cursor.setSeconds(0, 0);
    cursor.setMinutes(0);
    cursor.setHours(cursor.getHours() + 1);
    var stop = Date.now() + days * 86400000;
    while (cursor.getTime() <= stop) {
      if (matches(parsed, cursor)) counts[cursor.getHours()] += 1;
      cursor.setMinutes(cursor.getMinutes() + 1);
    }
    return counts;
  }

  function listText(values, formatter) {
    var shown = values.slice(0, 6).map(formatter);
    if (values.length > 6) return shown.join(', ') + ' and ' + (values.length - 6) + ' more';
    if (shown.length === 1) return shown[0];
    return shown.slice(0, -1).join(', ') + ' and ' + shown[shown.length - 1];
  }

  function hourLabel(h) { return pad(h) + ':00'; }

  function describeHour(values) {
    if (values.length === 24) return 'every hour';
    if (values.length === 1) return 'at hour ' + pad(values[0]);
    var contiguous = values.every(function (v, i) { return i === 0 || v === values[i - 1] + 1; });
    if (contiguous && values.length > 2) {
      return 'during hours ' + pad(values[0]) + '\u2013' + pad(values[values.length - 1]);
    }
    return 'at hours ' + listText(values, pad);
  }

  function minutePhrase(raw, values) {
    if (raw === '*') return 'every minute';
    var step = /^\*\/(\d+)$/.exec(raw);
    if (step) return 'every ' + step[1] + ' minutes';
    if (values.length === 1) return 'at minute ' + pad(values[0]);
    return 'at minutes ' + listText(values, pad);
  }

  function dayPhrase(raw, values) {
    if (raw === '*') return '';
    var step = /^\*\/(\d+)$/.exec(raw);
    if (step) return 'every ' + step[1] + ' days';
    if (values.length === 1) return 'on day ' + values[0] + ' of the month';
    return 'on days ' + listText(values, String) + ' of the month';
  }

  function monthPhrase(raw, values) {
    if (raw === '*') return '';
    if (values.length === 12) return '';
    var names = values.map(function (m) {
      var short = MONTHS[m - 1];
      return short.charAt(0) + short.slice(1).toLowerCase();
    });
    return 'in ' + listText(names, String);
  }

  function weekdayPhrase(raw, values) {
    if (raw === '*') return '';
    if (values.length === 7) return '';
    var contiguous = values.every(function (v, i) { return i === 0 || v === values[i - 1] + 1; });
    if (values.length === 5 && values[0] === 1 && values[4] === 5) return 'on weekdays';
    if (values.length === 2 && values[0] === 0 && values[1] === 6) return 'on weekends';
    if (values.length === 1) return 'on ' + DAY_FULL[values[0]];
    if (contiguous && values.length > 1) {
      return 'on ' + DAY_FULL[values[0]] + ' through ' + DAY_FULL[values[values.length - 1]];
    }
    return 'on ' + listText(values, function (d) { return DAY_FULL[d]; });
  }

  function describe(parsed) {
    var r = parsed.raw;
    var s = parsed.sets;
    var time;
    var minStep = /^\*\/(\d+)$/.exec(r.minute);
    var hourStep = /^\*\/(\d+)$/.exec(r.hour);

    if (r.minute === '*' && r.hour === '*') {
      time = 'Every minute';
    } else if (minStep && r.hour === '*') {
      time = 'Every ' + minStep[1] + ' minutes';
    } else if (r.hour === '*') {
      time = 'Every hour ' + minutePhrase(r.minute, s.minute);
    } else if (hourStep) {
      time = 'Every ' + hourStep[1] + ' hours ' + minutePhrase(r.minute, s.minute);
    } else if (s.minute.length === 1) {
      var stamps = s.hour.map(function (h) { return pad(h) + ':' + pad(s.minute[0]); });
      time = 'At ' + listText(stamps, String);
    } else {
      var hourText = describeHour(s.hour);
      time = hourText.charAt(0).toUpperCase() + hourText.slice(1) + ' ' + minutePhrase(r.minute, s.minute);
    }

    var dayBit = dayPhrase(r.dom, s.dom);
    var monthBit = monthPhrase(r.month, s.month);
    var weekBit = weekdayPhrase(r.dow, s.dow);
    var date;
    if (dayBit && weekBit) {
      date = dayBit + ' or ' + weekBit.replace(/^on /, '') + ' (cron fires when either matches)';
    } else {
      date = [dayBit, monthBit, weekBit].filter(function (bit) { return bit; }).join(' ') || 'every day';
    }
    return (time + ', ' + date + '.').replace(/\s+/g, ' ');
  }

  function renderRuns(runs) {
    el.runList.innerHTML = '';
    el.runList.classList.remove('is-empty');
    if (!runs.length) {
      el.runList.classList.add('is-empty');
      var li = document.createElement('li');
      li.textContent = 'No run time found in the next 12 months — this schedule may be impossible (for example February 31).';
      el.runList.appendChild(li);
      return;
    }
    runs.forEach(function (d) {
      var row = document.createElement('li');
      var time = document.createElement('time');
      time.dateTime = d.toISOString();
      time.textContent = d.toLocaleString(undefined, {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });
      var rel = document.createElement('span');
      rel.textContent = relative(d);
      row.appendChild(time);
      row.appendChild(rel);
      el.runList.appendChild(row);
    });
  }

  function relative(date) {
    var diff = Math.round((date.getTime() - Date.now()) / 60000);
    if (diff < 60) return 'in ' + diff + ' min';
    if (diff < 1440) return 'in ' + Math.round(diff / 60) + ' h';
    return 'in ' + Math.round(diff / 1440) + ' days';
  }

  function renderChart(counts) {
    var max = Math.max.apply(null, counts);
    el.chart.innerHTML = '';
    el.chartAxis.innerHTML = '';
    counts.forEach(function (count, hour) {
      var bar = document.createElement('div');
      bar.className = 'bar' + (count === 0 ? ' is-zero' : '');
      var pct = max === 0 ? 0 : Math.max(2, Math.round((count / max) * 100));
      bar.style.height = pct + '%';
      bar.title = pad(hour) + ':00 — ' + count + ' run' + (count === 1 ? '' : 's');
      el.chart.appendChild(bar);

      var tick = document.createElement('span');
      tick.textContent = hour % 3 === 0 ? pad(hour) : '';
      el.chartAxis.appendChild(tick);
    });

    el.chartBody.innerHTML = '';
    counts.forEach(function (count, hour) {
      var tr = document.createElement('tr');
      var th = document.createElement('td');
      th.textContent = hourLabel(hour);
      var td = document.createElement('td');
      td.textContent = count;
      tr.appendChild(th);
      tr.appendChild(td);
      el.chartBody.appendChild(tr);
    });
    var total = counts.reduce(function (a, b) { return a + b; }, 0);
    el.chartNote.textContent = 'Bars count how many times the schedule fires in each hour of the day over the next 7 days (' +
      total + ' run' + (total === 1 ? '' : 's') + ' in total).';
  }

  function setStatus(kind, message) {
    el.status.className = 'status is-' + kind;
    el.status.textContent = message;
  }

  function update(source) {
    var text = el.expr.value;
    var parsed;
    try {
      parsed = parseExpression(text);
    } catch (err) {
      setStatus('bad', err.message);
      el.sentence.textContent = '—';
      el.meta.textContent = '';
      el.runList.innerHTML = '';
      el.chart.innerHTML = '';
      el.chartAxis.innerHTML = '';
      el.chartBody.innerHTML = '';
      return;
    }
    var fields = ['minute', 'hour', 'dom', 'month', 'dow'];
    if (source !== 'builder') {
      fields.forEach(function (key) {
        if (el.fields[key] !== document.activeElement) el.fields[key].value = parsed.raw[key];
      });
    }
    var runs = nextRuns(parsed, 8);
    setStatus('ok', 'Valid five-field cron expression.');
    el.sentence.textContent = describe(parsed);
    el.meta.textContent = runs.length
      ? 'First run ' + runs[0].toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) +
        ' · ' + runs.length + ' upcoming runs shown'
      : 'This expression never fires.';
    renderRuns(runs);
    renderChart(hourlyCounts(parsed, 7));
  }

  function buildFromFields() {
    el.expr.value = ORDER.map(function (key) {
      return (el.fields[key].value || '').trim() || '*';
    }).join(' ');
    update('builder');
  }

  el.form.addEventListener('submit', function (event) {
    event.preventDefault();
    buildFromFields();
  });

  ORDER.forEach(function (key) {
    el.fields[key].addEventListener('input', buildFromFields);
    el.fields[key].addEventListener('change', buildFromFields);
  });

  el.expr.addEventListener('input', function () { update('expression'); });

  document.querySelectorAll('.chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      el.expr.value = chip.getAttribute('data-expr');
      update('expression');
      el.expr.focus();
    });
  });

  el.copy.addEventListener('click', function () {
    var text = el.expr.value;
    var done = function () {
      el.copy.textContent = 'Copied';
      setTimeout(function () { el.copy.textContent = 'Copy'; }, 1400);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    el.expr.select();
    try {
      document.execCommand('copy');
      done();
    } catch (err) {
      el.copy.textContent = 'Press Ctrl+C';
    }
  }

  update('expression');
})();
