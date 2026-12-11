(function () {
  'use strict';

  var MAX_INPUT = 2 * 1024 * 1024;
  var MAX_DEPTH = 12;
  var MAX_CHART_COLUMNS = 10;

  var els = {
    input: document.getElementById('jsonInput'),
    file: document.getElementById('fileInput'),
    fileLabel: document.querySelector('.custom-file-label'),
    delimiter: document.getElementById('delimiter'),
    emptyValue: document.getElementById('emptyValue'),
    headerRow: document.getElementById('headerRow'),
    flatten: document.getElementById('flatten'),
    quoteAll: document.getElementById('quoteAll'),
    addBom: document.getElementById('addBom'),
    convert: document.getElementById('convertBtn'),
    sample: document.getElementById('sampleBtn'),
    clear: document.getElementById('clearBtn'),
    output: document.getElementById('csvOutput'),
    copy: document.getElementById('copyBtn'),
    download: document.getElementById('downloadBtn'),
    error: document.getElementById('errorBox'),
    notice: document.getElementById('noticeBox'),
    statsRow: document.getElementById('statsRow'),
    statRows: document.getElementById('statRows'),
    statCols: document.getElementById('statCols'),
    statSize: document.getElementById('statSize'),
    chartWrap: document.getElementById('chartWrap'),
    chart: document.getElementById('chart')
  };

  var SAMPLE = [
    {
      id: 101,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      plan: 'pro',
      address: { city: 'London', country: 'UK' },
      tags: ['math', 'engines'],
      lastSeen: null
    },
    {
      id: 102,
      name: 'Grace Hopper',
      email: 'grace@example.com',
      plan: 'team',
      address: { city: 'Arlington', country: 'US' },
      tags: ['compilers'],
      lastSeen: '2026-12-09'
    },
    {
      id: 103,
      name: 'Katherine Johnson',
      email: 'kj@example.com',
      plan: 'free',
      address: { city: 'Hampton', country: 'US' },
      tags: [],
      lastSeen: '2026-11-30'
    }
  ];

  var lastCsv = '';

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function showError(message) {
    els.error.textContent = message;
    els.error.classList.remove('d-none');
  }

  function clearError() {
    els.error.textContent = '';
    els.error.classList.add('d-none');
  }

  function showNotice(message) {
    if (!message) {
      els.notice.textContent = '';
      els.notice.classList.add('d-none');
      return;
    }
    els.notice.textContent = message;
    els.notice.classList.remove('d-none');
  }

  function locate(text, position) {
    var before = text.slice(0, position);
    var lines = before.split('\n');
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  }

  function parseJson(text) {
    try {
      return JSON.parse(text);
    } catch (err) {
      var match = /position (\d+)/i.exec(err.message || '');
      if (match) {
        var at = locate(text, Number(match[1]));
        throw new Error('Invalid JSON near line ' + at.line + ', column ' + at.column +
          '. Check for unquoted keys, trailing commas or a missing bracket.');
      }
      throw new Error('Invalid JSON. Check for unquoted keys, trailing commas or a missing bracket.');
    }
  }

  function flattenInto(source, prefix, target, depth) {
    Object.keys(source).forEach(function (key) {
      var path = prefix ? prefix + '.' + key : key;
      var value = source[key];

      if (value === null || value === undefined) {
        target[path] = '';
      } else if (Array.isArray(value)) {
        target[path] = JSON.stringify(value);
      } else if (typeof value === 'object') {
        if (depth >= MAX_DEPTH) {
          target[path] = JSON.stringify(value);
        } else {
          flattenInto(value, path, target, depth + 1);
        }
      } else {
        target[path] = value;
      }
    });
  }

  function normalize(data) {
    var notice = '';

    if (Array.isArray(data)) {
      if (data.length === 0) {
        throw new Error('The JSON array is empty, so there is nothing to convert.');
      }
      if (data.every(isPlainObject)) {
        return { records: data, notice: notice };
      }
      if (data.every(Array.isArray)) {
        var width = data.reduce(function (max, row) {
          return Math.max(max, row.length);
        }, 0);
        return {
          records: data.map(function (row) {
            var record = {};
            for (var i = 0; i < width; i += 1) {
              record['Column ' + (i + 1)] = row[i] === undefined ? '' : row[i];
            }
            return record;
          }),
          notice: 'Rows were arrays, so columns are named Column 1, Column 2, and so on.'
        };
      }
      return {
        records: data.map(function (item) {
          return isPlainObject(item) ? item : { value: item };
        }),
        notice: 'Some rows were not objects, so their values were placed in a "value" column.'
      };
    }

    if (isPlainObject(data)) {
      var keys = Object.keys(data);
      if (keys.length === 0) {
        throw new Error('The JSON object has no keys, so there is nothing to convert.');
      }
      if (keys.length === 1 && Array.isArray(data[keys[0]]) && data[keys[0]].length > 0) {
        var nested = normalize(data[keys[0]]);
        return {
          records: nested.records,
          notice: 'Used the array found inside "' + keys[0] + '" as the row source.'
        };
      }
      return {
        records: [data],
        notice: 'A single object becomes one row. Wrap your data in an array for multiple rows.'
      };
    }

    throw new Error('JSON must be an array or an object. Found a ' + typeof data + ' instead.');
  }

  function buildTable(records, flatten, emptyToken) {
    var rows = records.map(function (record) {
      var out = {};
      if (flatten) {
        flattenInto(record, '', out, 0);
      } else {
        Object.keys(record).forEach(function (key) {
          var value = record[key];
          out[key] = (value === null || value === undefined)
            ? ''
            : (typeof value === 'object' ? JSON.stringify(value) : value);
        });
      }
      return out;
    });

    var columns = [];
    var seen = Object.create(null);
    rows.forEach(function (row) {
      Object.keys(row).forEach(function (key) {
        if (!seen[key]) {
          seen[key] = true;
          columns.push(key);
        }
      });
    });

    if (columns.length === 0) {
      throw new Error('No columns were found. Check that your objects contain keys.');
    }

    var cells = rows.map(function (row) {
      return columns.map(function (column) {
        var value = row[column];
        if (value === undefined || value === null || value === '') {
          return emptyToken;
        }
        return String(value);
      });
    });

    return { columns: columns, cells: cells };
  }

  function escapeCell(value, delimiter, quoteAll) {
    var needsQuotes = quoteAll ||
      value.indexOf('"') !== -1 ||
      value.indexOf('\n') !== -1 ||
      value.indexOf('\r') !== -1 ||
      value.indexOf(delimiter) !== -1;
    if (!needsQuotes) {
      return value;
    }
    return '"' + value.replace(/"/g, '""') + '"';
  }

  function toCsv(table, options) {
    var lines = [];
    if (options.header) {
      lines.push(table.columns.map(function (column) {
        return escapeCell(column, options.delimiter, options.quoteAll);
      }).join(options.delimiter));
    }
    table.cells.forEach(function (row) {
      lines.push(row.map(function (cell) {
        return escapeCell(cell, options.delimiter, options.quoteAll);
      }).join(options.delimiter));
    });
    return lines.join('\r\n');
  }

  function renderChart(columns, cells) {
    var counts = columns.map(function (column, index) {
      var filled = cells.reduce(function (total, row) {
        return row[index] === '' ? total : total + 1;
      }, 0);
      return { name: column, filled: filled };
    });

    var shown = counts.slice(0, MAX_CHART_COLUMNS);
    var max = shown.reduce(function (peak, item) {
      return Math.max(peak, item.filled);
    }, 0) || 1;

    els.chart.innerHTML = '';
    shown.forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'chart-row';

      var name = document.createElement('span');
      name.className = 'chart-name';
      name.textContent = item.name;
      name.title = item.name;

      var track = document.createElement('span');
      track.className = 'chart-track';
      var bar = document.createElement('span');
      bar.className = 'chart-bar';
      bar.style.width = Math.max(3, Math.round((item.filled / max) * 100)) + '%';
      track.appendChild(bar);

      var value = document.createElement('span');
      value.className = 'chart-val';
      value.textContent = item.filled + '/' + cells.length;

      row.appendChild(name);
      row.appendChild(track);
      row.appendChild(value);
      els.chart.appendChild(row);
    });

    var summary = counts.map(function (item) {
      return item.name + ': ' + item.filled + ' of ' + cells.length + ' filled';
    }).join('; ');
    els.chart.setAttribute('aria-label', 'Non-empty values per column. ' + summary);
    els.chartWrap.classList.remove('d-none');
  }

  function resetOutput() {
    lastCsv = '';
    els.output.value = '';
    els.copy.disabled = true;
    els.download.disabled = true;
    els.statsRow.classList.add('d-none');
    els.chartWrap.classList.add('d-none');
    els.chart.innerHTML = '';
  }

  function convert() {
    clearError();
    showNotice('');
    resetOutput();

    var text = els.input.value.trim();
    if (!text) {
      showError('Paste some JSON or load a .json file first.');
      els.input.focus();
      return;
    }
    if (els.input.value.length > MAX_INPUT) {
      showError('That input is larger than 2 MB. Split the JSON into smaller arrays and convert them one at a time.');
      return;
    }

    var parsed;
    try {
      parsed = parseJson(text);
      var normalized = normalize(parsed);
      var table = buildTable(normalized.records, els.flatten.checked, els.emptyValue.value);
      var csv = toCsv(table, {
        delimiter: els.delimiter.value,
        header: els.headerRow.checked,
        quoteAll: els.quoteAll.checked
      });

      if (els.addBom.checked) {
        csv = '\ufeff' + csv;
      }

      lastCsv = csv;
      els.output.value = csv;
      els.copy.disabled = false;
      els.download.disabled = false;

      els.statRows.textContent = table.cells.length.toLocaleString();
      els.statCols.textContent = table.columns.length.toLocaleString();
      els.statSize.textContent = new Blob([csv]).size.toLocaleString();
      els.statsRow.classList.remove('d-none');

      renderChart(table.columns, table.cells);
      showNotice(normalized.notice);
    } catch (err) {
      showError(err && err.message ? err.message : 'That JSON could not be converted.');
    }
  }

  function copyCsv() {
    if (!lastCsv) {
      return;
    }
    var done = function () {
      var original = els.copy.textContent;
      els.copy.textContent = 'Copied';
      window.setTimeout(function () {
        els.copy.textContent = original;
      }, 1400);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastCsv).then(done, fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      els.output.focus();
      els.output.select();
      try {
        document.execCommand('copy');
        done();
      } catch (err) {
        showError('Copying was blocked by the browser. Select the text and press Ctrl + C.');
      }
      if (window.getSelection) {
        window.getSelection().removeAllRanges();
      }
    }
  }

  function downloadCsv() {
    if (!lastCsv) {
      return;
    }
    var blob = new Blob([lastCsv], { type: 'text/csv;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    var stamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = 'json-to-csv-' + stamp + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function resetAll() {
    els.input.value = '';
    els.file.value = '';
    els.fileLabel.textContent = 'Choose a .json file';
    els.delimiter.value = ',';
    els.emptyValue.value = '';
    els.headerRow.checked = true;
    els.flatten.checked = true;
    els.quoteAll.checked = false;
    els.addBom.checked = false;
    clearError();
    showNotice('');
    resetOutput();
    els.input.focus();
  }

  function loadFile(file) {
    if (!file) {
      return;
    }
    if (file.size > MAX_INPUT) {
      showError('That file is larger than 2 MB. Split it into smaller arrays and convert them one at a time.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      els.input.value = String(reader.result || '');
      els.fileLabel.textContent = file.name;
      convert();
    };
    reader.onerror = function () {
      showError('That file could not be read. Try pasting the JSON text instead.');
    };
    reader.readAsText(file);
  }

  els.convert.addEventListener('click', convert);
  els.copy.addEventListener('click', copyCsv);
  els.download.addEventListener('click', downloadCsv);
  els.clear.addEventListener('click', resetAll);
  els.sample.addEventListener('click', function () {
    els.input.value = JSON.stringify(SAMPLE, null, 2);
    els.fileLabel.textContent = 'Choose a .json file';
    convert();
  });

  els.file.addEventListener('change', function () {
    loadFile(els.file.files && els.file.files[0]);
    if (!els.file.files || !els.file.files[0]) {
      els.fileLabel.textContent = 'Choose a .json file';
    }
  });

  els.input.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      convert();
    }
  });

  document.querySelectorAll('#delimiter, #emptyValue, #headerRow, #flatten, #quoteAll, #addBom')
    .forEach(function (control) {
      control.addEventListener('change', function () {
        if (els.input.value.trim()) {
          convert();
        }
      });
    });
})();
