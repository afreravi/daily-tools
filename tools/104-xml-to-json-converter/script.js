(function () {
  'use strict';

  var el = {
    xml: document.getElementById('xmlInput'),
    out: document.getElementById('jsonOutput'),
    attrPrefix: document.getElementById('attrPrefix'),
    textKey: document.getElementById('textKey'),
    coerce: document.getElementById('coerceTypes'),
    stripNs: document.getElementById('stripNs'),
    keepEmpty: document.getElementById('keepEmpty'),
    convert: document.getElementById('convertBtn'),
    sample: document.getElementById('sampleBtn'),
    clear: document.getElementById('clearBtn'),
    copy: document.getElementById('copyBtn'),
    download: document.getElementById('downloadBtn'),
    pretty: document.getElementById('prettyBtn'),
    minify: document.getElementById('minifyBtn'),
    status: document.getElementById('statusMsg'),
    chart: document.getElementById('nameChart'),
    chartNote: document.getElementById('chartNote'),
    statElements: document.getElementById('statElements'),
    statAttrs: document.getElementById('statAttrs'),
    statDepth: document.getElementById('statDepth'),
    statSize: document.getElementById('statSize')
  };

  var SAMPLE = [
    '<catalog updated="2026-12-29">',
    '  <book id="bk101" available="true">',
    '    <title>Dune</title>',
    '    <author>Frank Herbert</author>',
    '    <price currency="USD">9.99</price>',
    '  </book>',
    '  <book id="bk102" available="false">',
    '    <title>Neuromancer</title>',
    '    <author>William Gibson</author>',
    '    <price currency="USD">12.50</price>',
    '  </book>',
    '</catalog>'
  ].join('\n');

  var state = { rootKey: null, value: null, pretty: true, hasResult: false };
  var debounceTimer = null;

  function localName(node) {
    if (!el.stripNs.checked) return node.nodeName;
    if (node.localName) return node.localName;
    var name = node.nodeName;
    var idx = name.indexOf(':');
    return idx === -1 ? name : name.slice(idx + 1);
  }

  function coerceText(text) {
    if (!el.coerce.checked) return text;
    if (text === 'true') return true;
    if (text === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(text) && String(Number(text)) === text) return Number(text);
    return text;
  }

  function textOf(node) {
    var out = '';
    for (var i = 0; i < node.childNodes.length; i++) {
      var child = node.childNodes[i];
      if (child.nodeType === 3) out += child.nodeValue;
    }
    return out.replace(/\s+/g, ' ').trim();
  }

  function elementValue(node) {
    var obj = {};
    var keyCount = 0;
    var prefix = el.attrPrefix.value.trim();
    var textKey = el.textKey.value.trim() || '#text';

    if (node.attributes) {
      for (var a = 0; a < node.attributes.length; a++) {
        var attr = node.attributes[a];
        var isNsDecl = attr.name === 'xmlns' || attr.name.indexOf('xmlns:') === 0;
        var attrName = !isNsDecl && el.stripNs.checked && attr.localName ? attr.localName : attr.name;
        obj[prefix + attrName] = coerceText(attr.value.trim());
        keyCount++;
      }
    }

    var children = [];
    for (var c = 0; c < node.children.length; c++) children.push(node.children[c]);
    var text = textOf(node);

    if (children.length === 0) {
      if (text === '') {
        if (keyCount === 0) return el.keepEmpty.checked ? '' : null;
        return obj;
      }
      if (keyCount === 0) return coerceText(text);
      obj[textKey] = coerceText(text);
      return obj;
    }

    for (var i = 0; i < children.length; i++) {
      var child = children[i];
      var key = localName(child);
      var value = elementValue(child);
      if (value === null) continue;
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        if (!Array.isArray(obj[key])) obj[key] = [obj[key]];
        obj[key].push(value);
      } else {
        obj[key] = value;
      }
    }

    if (text !== '') obj[textKey] = coerceText(text);
    return obj;
  }

  function parseXml(source) {
    var parser = new DOMParser();
    var doc = parser.parseFromString(source, 'application/xml');
    var error = doc.getElementsByTagName('parsererror');
    if (error.length > 0 && error[0].parentNode === doc) {
      var message = (error[0].textContent || 'Malformed XML').replace(/\s+/g, ' ').trim();
      throw new Error(message.slice(0, 180));
    }
    if (!doc.documentElement) throw new Error('No root element found.');
    return doc;
  }

  function collectStats(root) {
    var elements = 0;
    var attributes = 0;
    var maxDepth = 0;
    var names = {};

    (function walk(node, depth) {
      if (depth > maxDepth) maxDepth = depth;
      elements++;
      attributes += node.attributes ? node.attributes.length : 0;
      var name = localName(node);
      names[name] = (names[name] || 0) + 1;
      for (var i = 0; i < node.children.length; i++) walk(node.children[i], depth + 1);
    })(root, 1);

    var sorted = Object.keys(names)
      .map(function (name) { return { name: name, count: names[name] }; })
      .sort(function (a, b) { return b.count - a.count || a.name.localeCompare(b.name); })
      .slice(0, 6);

    return { elements: elements, attributes: attributes, depth: maxDepth, names: sorted };
  }

  function byteLength(str) {
    if (window.TextEncoder) return new TextEncoder().encode(str).length;
    return unescape(encodeURIComponent(str)).length;
  }

  function setStatus(message, kind) {
    el.status.textContent = message || '';
    el.status.className = 'status-msg' + (kind ? ' is-' + kind : '');
  }

  function resetOutput(message, kind) {
    state.hasResult = false;
    state.value = null;
    state.rootKey = null;
    el.out.value = '';
    el.statElements.textContent = '—';
    el.statAttrs.textContent = '—';
    el.statDepth.textContent = '—';
    el.statSize.textContent = '—';
    drawChart([]);
    el.chartNote.textContent = 'Convert a document to see which tags dominate its structure.';
    if (message) setStatus(message, kind);
  }

  function render() {
    if (!state.hasResult) return;
    var json = state.pretty ? JSON.stringify(state.value, null, 2) : JSON.stringify(state.value);
    el.out.value = json;
    el.statSize.textContent = byteLength(json).toLocaleString() + ' B';
  }

  function convert() {
    var source = el.xml.value.trim();
    if (!source) {
      resetOutput('Paste some XML first, then convert.', 'error');
      return;
    }
    try {
      var doc = parseXml(source);
      var root = doc.documentElement;
      var stats = collectStats(root);
      var rootKey = localName(root);
      var body = {};
      body[rootKey] = elementValue(root);
      if (body[rootKey] === null) body[rootKey] = el.keepEmpty.checked ? '' : null;

      state.rootKey = rootKey;
      state.value = body;
      state.hasResult = true;
      state.pretty = true;
      el.pretty.classList.add('active');
      el.pretty.setAttribute('aria-pressed', 'true');
      el.minify.classList.remove('active');
      el.minify.setAttribute('aria-pressed', 'false');

      render();
      el.statElements.textContent = stats.elements.toLocaleString();
      el.statAttrs.textContent = stats.attributes.toLocaleString();
      el.statDepth.textContent = stats.depth;
      drawChart(stats.names);
      setStatus('Converted ' + stats.elements + ' element' + (stats.elements === 1 ? '' : 's') + ' to JSON.', 'ok');
      el.chartNote.textContent = stats.names.length
        ? 'Top ' + stats.names.length + ' of ' + stats.elements + ' elements, most frequent first.'
        : '';
    } catch (err) {
      resetOutput('Could not parse that XML: ' + err.message, 'error');
    }
  }

  function drawChart(names) {
    var canvas = el.chart;
    var ctx = canvas.getContext('2d');
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (!names.length) {
      ctx.fillStyle = '#a79bb5';
      ctx.font = '14px -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No data yet', w / 2, h / 2);
      return;
    }

    var labelWidth = 118;
    var padRight = 46;
    var rowHeight = Math.min(32, Math.floor((h - 20) / names.length));
    var barSpace = w - labelWidth - padRight;
    var max = names[0].count;
    var shades = ['#60089c', '#7a1ab0', '#8a2fbe', '#9c48c8', '#ae64d2', '#c082db'];

    ctx.font = '12px -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.textBaseline = 'middle';

    for (var i = 0; i < names.length; i++) {
      var item = names[i];
      var y = 14 + i * rowHeight;
      var barHeight = Math.max(10, rowHeight - 10);
      var barWidth = Math.max(4, Math.round((item.count / max) * barSpace));

      ctx.fillStyle = '#3b3145';
      ctx.textAlign = 'right';
      ctx.fillText(item.name.length > 15 ? item.name.slice(0, 14) + '…' : item.name, labelWidth - 10, y + barHeight / 2);

      ctx.fillStyle = shades[i % shades.length];
      ctx.fillRect(labelWidth, y, barWidth, barHeight);

      ctx.fillStyle = '#4a0678';
      ctx.textAlign = 'left';
      ctx.fillText(String(item.count), labelWidth + barWidth + 8, y + barHeight / 2);
    }
  }

  function setMode(pretty) {
    state.pretty = pretty;
    el.pretty.classList.toggle('active', pretty);
    el.minify.classList.toggle('active', !pretty);
    el.pretty.setAttribute('aria-pressed', String(pretty));
    el.minify.setAttribute('aria-pressed', String(!pretty));
    render();
  }

  function copyOutput() {
    if (!el.out.value) {
      setStatus('Nothing to copy yet — convert some XML first.', 'error');
      return;
    }
    var done = function () { setStatus('JSON copied to clipboard.', 'ok'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(el.out.value).then(done, function () { selectFallback(); });
    } else {
      selectFallback();
    }
  }

  function selectFallback() {
    el.out.focus();
    el.out.select();
    try {
      document.execCommand('copy');
      setStatus('JSON copied to clipboard.', 'ok');
    } catch (e) {
      setStatus('Copy failed — select the text and press Ctrl+C.', 'error');
    }
  }

  function download() {
    if (!el.out.value) {
      setStatus('Nothing to download yet — convert some XML first.', 'error');
      return;
    }
    var name = (state.rootKey || 'converted') + '.json';
    var blob = new Blob([el.out.value], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    setStatus('Downloaded ' + name + '.', 'ok');
  }

  function scheduleConvert() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      if (!el.xml.value.trim()) {
        resetOutput('', null);
        return;
      }
      convert();
    }, 450);
  }

  el.convert.addEventListener('click', convert);
  el.sample.addEventListener('click', function () {
    el.xml.value = SAMPLE;
    convert();
    el.xml.focus();
  });
  el.clear.addEventListener('click', function () {
    el.xml.value = '';
    resetOutput('', null);
    el.xml.focus();
  });
  el.copy.addEventListener('click', copyOutput);
  el.download.addEventListener('click', download);
  el.pretty.addEventListener('click', function () { setMode(true); });
  el.minify.addEventListener('click', function () { setMode(false); });

  el.xml.addEventListener('input', scheduleConvert);
  el.xml.addEventListener('keydown', function (event) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      clearTimeout(debounceTimer);
      convert();
    }
  });

  [el.attrPrefix, el.textKey].forEach(function (input) {
    input.addEventListener('change', function () { if (el.xml.value.trim()) convert(); });
  });
  [el.coerce, el.stripNs, el.keepEmpty].forEach(function (box) {
    box.addEventListener('change', function () { if (el.xml.value.trim()) convert(); });
  });

  drawChart([]);
})();
