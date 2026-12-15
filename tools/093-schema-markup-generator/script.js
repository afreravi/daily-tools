(function () {
  'use strict';

  var SCHEMA_NS = 'https://schema.org';

  var TYPES = {
    Article: {
      label: 'Article / blog post',
      fields: [
        { id: 'headline', label: 'Headline', required: true, placeholder: 'How to Write JSON-LD Schema' },
        { id: 'description', label: 'Description', type: 'textarea', full: true, placeholder: 'One or two sentences describing the page.' },
        { id: 'authorName', label: 'Author name', required: true, path: ['author', 'name'], placeholder: 'Amir Rezaei' },
        { id: 'publisherName', label: 'Publisher name', required: true, path: ['publisher', 'name'], placeholder: 'Daily Tools' },
        { id: 'datePublished', label: 'Date published', type: 'date', required: true },
        { id: 'dateModified', label: 'Date modified', type: 'date' },
        { id: 'image', label: 'Image URL', type: 'url', placeholder: 'https://example.com/cover.jpg' },
        { id: 'url', label: 'Canonical URL', type: 'url', placeholder: 'https://example.com/post/' }
      ],
      finalize: function (obj) {
        if (obj.author) obj.author['@type'] = 'Person';
        if (obj.publisher) obj.publisher['@type'] = 'Organization';
      },
      example: {
        headline: 'How to Write JSON-LD Schema That Search Engines Accept',
        description: 'A practical walkthrough of JSON-LD structured data, from required properties to validation.',
        authorName: 'Amir Rezaei',
        publisherName: 'Daily Tools',
        datePublished: '2026-12-15',
        dateModified: '2026-12-15',
        image: 'https://example.com/images/json-ld-cover.jpg',
        url: 'https://example.com/blog/json-ld-schema/'
      }
    },

    FAQPage: {
      label: 'FAQ page',
      fields: [
        { id: 'q1', label: 'Question 1', required: true, placeholder: 'Is JSON-LD better than microdata?' },
        { id: 'a1', label: 'Answer 1', type: 'textarea', required: true },
        { id: 'q2', label: 'Question 2' },
        { id: 'a2', label: 'Answer 2', type: 'textarea' },
        { id: 'q3', label: 'Question 3' },
        { id: 'a3', label: 'Answer 3', type: 'textarea' }
      ],
      finalize: function (obj, values) {
        var pairs = [];
        [1, 2, 3].forEach(function (n) {
          var q = values['q' + n];
          var a = values['a' + n];
          if (q && a) {
            pairs.push({
              '@type': 'Question',
              name: q,
              acceptedAnswer: { '@type': 'Answer', text: a }
            });
          }
        });
        delete obj.q1; delete obj.a1; delete obj.q2; delete obj.a2; delete obj.q3; delete obj.a3;
        if (pairs.length) obj.mainEntity = pairs;
      },
      example: {
        q1: 'Is JSON-LD better than microdata?',
        a1: 'For most sites, yes. JSON-LD sits in a single script block, so it never tangles with your visible markup.',
        q2: 'Does schema markup guarantee rich results?',
        a2: 'No. Valid markup makes a page eligible; search engines still choose what to display.'
      }
    },

    LocalBusiness: {
      label: 'Local business',
      fields: [
        { id: 'name', label: 'Business name', required: true, placeholder: 'Violet Lane Dental' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'telephone', label: 'Phone', type: 'tel', placeholder: '+1-555-010-2040' },
        { id: 'priceRange', label: 'Price range', placeholder: '$$' },
        { id: 'url', label: 'Website URL', type: 'url' },
        { id: 'image', label: 'Image URL', type: 'url' },
        { group: 'Postal address' },
        { id: 'streetAddress', label: 'Street address', required: true, path: ['address', 'streetAddress'] },
        { id: 'addressLocality', label: 'City', required: true, path: ['address', 'addressLocality'] },
        { id: 'addressRegion', label: 'Region / state', path: ['address', 'addressRegion'] },
        { id: 'postalCode', label: 'Postal code', path: ['address', 'postalCode'] },
        { id: 'addressCountry', label: 'Country code', path: ['address', 'addressCountry'], placeholder: 'US' },
        { id: 'openingHours', label: 'Opening hours', placeholder: 'Mo-Fr 09:00-17:00' }
      ],
      finalize: function (obj) {
        if (obj.address) obj.address['@type'] = 'PostalAddress';
      },
      example: {
        name: 'Violet Lane Dental',
        description: 'Family dental practice in central Portland offering preventive care and same-week appointments.',
        telephone: '+1-555-010-2040',
        priceRange: '$$',
        url: 'https://example.com/',
        streetAddress: '184 Violet Lane, Suite 3',
        addressLocality: 'Portland',
        addressRegion: 'OR',
        postalCode: '97205',
        addressCountry: 'US',
        openingHours: 'Mo-Fr 09:00-17:00'
      }
    },

    Product: {
      label: 'Product',
      fields: [
        { id: 'name', label: 'Product name', required: true, placeholder: 'Ceramic Pour-Over Kettle' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'image', label: 'Image URL', type: 'url' },
        { id: 'brandName', label: 'Brand', path: ['brand', 'name'], placeholder: 'Northfield' },
        { id: 'sku', label: 'SKU', placeholder: 'NF-KET-01' },
        { id: 'url', label: 'Product URL', type: 'url' },
        { group: 'Offer' },
        { id: 'price', label: 'Price', type: 'number', required: true, path: ['offers', 'price'], placeholder: '49.00' },
        { id: 'priceCurrency', label: 'Currency code', required: true, path: ['offers', 'priceCurrency'], placeholder: 'USD' },
        {
          id: 'availability', label: 'Availability', path: ['offers', 'availability'], type: 'select',
          options: ['InStock', 'OutOfStock', 'PreOrder', 'BackOrder', 'LimitedAvailability', 'SoldOut']
        },
        { group: 'Rating (optional)' },
        { id: 'ratingValue', label: 'Average rating', type: 'number', path: ['aggregateRating', 'ratingValue'], placeholder: '4.6' },
        { id: 'reviewCount', label: 'Number of reviews', type: 'number', path: ['aggregateRating', 'reviewCount'], placeholder: '128' }
      ],
      finalize: function (obj) {
        if (obj.brand) obj.brand['@type'] = 'Brand';
        if (obj.offers) {
          obj.offers['@type'] = 'Offer';
          if (obj.offers.availability) {
            obj.offers.availability = SCHEMA_NS + '/' + obj.offers.availability;
          }
        }
        if (obj.aggregateRating) obj.aggregateRating['@type'] = 'AggregateRating';
      },
      example: {
        name: 'Ceramic Pour-Over Kettle',
        description: 'Glazed ceramic gooseneck kettle with a 900 ml capacity and a heat-resistant handle.',
        image: 'https://example.com/images/kettle.jpg',
        brandName: 'Northfield',
        sku: 'NF-KET-01',
        url: 'https://example.com/products/ceramic-kettle/',
        price: '49.00',
        priceCurrency: 'USD',
        availability: 'InStock',
        ratingValue: '4.6',
        reviewCount: '128'
      }
    },

    Person: {
      label: 'Person',
      fields: [
        { id: 'name', label: 'Full name', required: true, placeholder: 'Amir Rezaei' },
        { id: 'jobTitle', label: 'Job title', placeholder: 'Front-end engineer' },
        { id: 'description', label: 'Short bio', type: 'textarea', full: true },
        { id: 'url', label: 'Profile URL', type: 'url' },
        { id: 'image', label: 'Photo URL', type: 'url' },
        { id: 'email', label: 'Email', type: 'email' },
        { id: 'sameAs', label: 'Social profile URL', type: 'url', placeholder: 'https://www.linkedin.com/in/example' },
        { id: 'worksForName', label: 'Employer', path: ['worksFor', 'name'] }
      ],
      finalize: function (obj) {
        if (obj.worksFor) obj.worksFor['@type'] = 'Organization';
      },
      example: {
        name: 'Amir Rezaei',
        jobTitle: 'Front-end engineer',
        description: 'Builds small, fast browser tools and writes about technical SEO.',
        url: 'https://example.com/about/',
        sameAs: 'https://www.linkedin.com/in/example',
        worksForName: 'Daily Tools'
      }
    },

    Organization: {
      label: 'Organization',
      fields: [
        { id: 'name', label: 'Organization name', required: true, placeholder: 'Daily Tools' },
        { id: 'url', label: 'Website URL', type: 'url', required: true, placeholder: 'https://example.com/' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'logo', label: 'Logo URL', type: 'url' },
        { id: 'sameAs', label: 'Social profile URL', type: 'url' },
        { id: 'telephone', label: 'Phone', type: 'tel' },
        { id: 'email', label: 'Email', type: 'email' }
      ],
      example: {
        name: 'Daily Tools',
        url: 'https://example.com/',
        description: 'One small, useful browser tool every day.',
        logo: 'https://example.com/logo.png',
        sameAs: 'https://github.com/example',
        email: 'hello@example.com'
      }
    },

    Event: {
      label: 'Event',
      fields: [
        { id: 'name', label: 'Event name', required: true, placeholder: 'Portland Ceramics Workshop' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'startDate', label: 'Starts', type: 'datetime-local', required: true },
        { id: 'endDate', label: 'Ends', type: 'datetime-local' },
        { id: 'url', label: 'Ticket / info URL', type: 'url' },
        { id: 'image', label: 'Image URL', type: 'url' },
        { group: 'Location' },
        { id: 'locationName', label: 'Venue name', required: true, path: ['location', 'name'] },
        { id: 'streetAddress', label: 'Street address', path: ['location', 'address', 'streetAddress'] },
        { id: 'addressLocality', label: 'City', path: ['location', 'address', 'addressLocality'] },
        { id: 'addressRegion', label: 'Region / state', path: ['location', 'address', 'addressRegion'] },
        { id: 'addressCountry', label: 'Country code', path: ['location', 'address', 'addressCountry'] },
        { group: 'Tickets' },
        { id: 'price', label: 'Ticket price', type: 'number', path: ['offers', 'price'], placeholder: '35' },
        { id: 'priceCurrency', label: 'Currency code', path: ['offers', 'priceCurrency'], placeholder: 'USD' }
      ],
      finalize: function (obj) {
        if (obj.location) {
          obj.location['@type'] = 'Place';
          if (obj.location.address) obj.location.address['@type'] = 'PostalAddress';
        }
        if (obj.offers) obj.offers['@type'] = 'Offer';
      },
      example: {
        name: 'Portland Ceramics Workshop',
        description: 'A two-hour wheel-throwing session for beginners, clay and tools included.',
        startDate: '2026-12-20T18:00',
        endDate: '2026-12-20T20:00',
        url: 'https://example.com/events/ceramics/',
        locationName: 'Violet Lane Studio',
        streetAddress: '184 Violet Lane',
        addressLocality: 'Portland',
        addressRegion: 'OR',
        addressCountry: 'US',
        price: '35',
        priceCurrency: 'USD'
      }
    },

    Recipe: {
      label: 'Recipe',
      fields: [
        { id: 'name', label: 'Recipe name', required: true, placeholder: 'Cardamom Overnight Oats' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'image', label: 'Image URL', type: 'url' },
        { id: 'authorName', label: 'Author name', required: true, path: ['author', 'name'] },
        { id: 'prepTime', label: 'Prep time (ISO 8601)', placeholder: 'PT10M' },
        { id: 'cookTime', label: 'Cook time (ISO 8601)', placeholder: 'PT5M' },
        { id: 'recipeYield', label: 'Yield', placeholder: '2 servings' },
        { id: 'recipeCategory', label: 'Category', placeholder: 'Breakfast' },
        { id: 'recipeIngredient', label: 'Ingredients (one per line)', type: 'textarea', full: true, required: true },
        { id: 'recipeInstructions', label: 'Instructions (one step per line)', type: 'textarea', full: true, required: true }
      ],
      finalize: function (obj) {
        if (obj.author) obj.author['@type'] = 'Person';
        if (obj.recipeIngredient) {
          obj.recipeIngredient = String(obj.recipeIngredient)
            .split('\n')
            .map(function (line) { return line.trim(); })
            .filter(Boolean);
        }
        if (obj.recipeInstructions) {
          obj.recipeInstructions = String(obj.recipeInstructions)
            .split('\n')
            .map(function (line) { return line.trim(); })
            .filter(Boolean)
            .map(function (text, i) {
              return { '@type': 'HowToStep', position: i + 1, text: text };
            });
        }
      },
      example: {
        name: 'Cardamom Overnight Oats',
        description: 'Creamy make-ahead oats with ground cardamom and toasted almonds.',
        authorName: 'Amir Rezaei',
        prepTime: 'PT10M',
        cookTime: 'PT5M',
        recipeYield: '2 servings',
        recipeCategory: 'Breakfast',
        recipeIngredient: '1 cup rolled oats\n1 cup milk\n1/2 tsp ground cardamom\n1 tbsp maple syrup\n2 tbsp toasted almonds',
        recipeInstructions: 'Stir the oats, milk, cardamom and maple syrup together in a jar.\nCover and refrigerate overnight.\nTop with toasted almonds before serving.'
      }
    },

    HowTo: {
      label: 'How-to guide',
      fields: [
        { id: 'name', label: 'Guide title', required: true, placeholder: 'How to Add JSON-LD to a Page' },
        { id: 'description', label: 'Description', type: 'textarea', full: true },
        { id: 'totalTime', label: 'Total time (ISO 8601)', placeholder: 'PT15M' },
        { id: 'image', label: 'Image URL', type: 'url' },
        { id: 'step', label: 'Steps (one per line)', type: 'textarea', full: true, required: true }
      ],
      finalize: function (obj) {
        if (obj.step) {
          obj.step = String(obj.step)
            .split('\n')
            .map(function (line) { return line.trim(); })
            .filter(Boolean)
            .map(function (text, i) {
              return { '@type': 'HowToStep', position: i + 1, text: text };
            });
        }
      },
      example: {
        name: 'How to Add JSON-LD to a Page',
        description: 'Paste one script block into the page head and validate it.',
        totalTime: 'PT15M',
        step: 'Choose the schema type that matches the page.\nFill the required properties with real page data.\nPaste the JSON-LD into the page head.\nRun the URL through the Rich Results Test.'
      }
    },

    BreadcrumbList: {
      label: 'Breadcrumb trail',
      fields: [
        { id: 'name1', label: 'Level 1 name', required: true, placeholder: 'Home' },
        { id: 'url1', label: 'Level 1 URL', type: 'url', required: true },
        { id: 'name2', label: 'Level 2 name', placeholder: 'Tools' },
        { id: 'url2', label: 'Level 2 URL', type: 'url' },
        { id: 'name3', label: 'Level 3 name', placeholder: 'Schema Markup Generator' },
        { id: 'url3', label: 'Level 3 URL', type: 'url' }
      ],
      finalize: function (obj) {
        var items = [];
        [1, 2, 3].forEach(function (n) {
          var name = obj['name' + n];
          var url = obj['url' + n];
          delete obj['name' + n];
          delete obj['url' + n];
          if (name && url) {
            items.push({
              '@type': 'ListItem',
              position: items.length + 1,
              name: name,
              item: url
            });
          }
        });
        if (items.length) obj.itemListElement = items;
      },
      example: {
        name1: 'Home',
        url1: 'https://example.com/',
        name2: 'Tools',
        url2: 'https://example.com/tools/',
        name3: 'Schema Markup Generator',
        url3: 'https://example.com/tools/schema-markup-generator/'
      }
    }
  };

  var typeSelect = document.getElementById('schema-type');
  var siteUrlInput = document.getElementById('site-url');
  var fieldsHost = document.getElementById('fields');
  var form = document.getElementById('schema-form');
  var statusEl = document.getElementById('status');
  var outputEl = document.getElementById('output');
  var copyBtn = document.getElementById('copy-btn');
  var downloadBtn = document.getElementById('download-btn');
  var exampleBtn = document.getElementById('fill-example');
  var resetBtn = document.getElementById('reset-form');
  var chart = document.getElementById('chart');
  var chartSummary = document.getElementById('chart-summary');

  var cache = {};
  var currentType = null;
  var lastJson = '';

  function fieldPath(field) {
    return field.path || [field.id];
  }

  function fieldInputId(field) {
    return 'f-' + currentType + '-' + field.id;
  }

  function buildTypeOptions() {
    Object.keys(TYPES).forEach(function (key) {
      var opt = document.createElement('option');
      opt.value = key;
      opt.textContent = TYPES[key].label + ' (' + key + ')';
      typeSelect.appendChild(opt);
    });
  }

  function saveValues() {
    if (!currentType) return;
    Array.prototype.forEach.call(fieldsHost.querySelectorAll('[data-field-id]'), function (input) {
      cache[currentType + ':' + input.getAttribute('data-field-id')] = input.value;
    });
  }

  function renderFields() {
    fieldsHost.innerHTML = '';
    var fields = TYPES[currentType].fields;

    fields.forEach(function (field) {
      if (field.group) {
        var heading = document.createElement('p');
        heading.className = 'group-label';
        heading.textContent = field.group;
        fieldsHost.appendChild(heading);
        return;
      }

      var wrap = document.createElement('div');
      wrap.className = 'form-group mb-0' + (field.full ? ' field-full' : '');

      var label = document.createElement('label');
      label.setAttribute('for', fieldInputId(field));
      label.textContent = field.label;
      if (field.required) {
        var dot = document.createElement('span');
        dot.className = 'req-dot';
        dot.setAttribute('aria-hidden', 'true');
        label.appendChild(dot);
        var sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = ' (required)';
        label.appendChild(sr);
      }

      var input;
      if (field.type === 'textarea') {
        input = document.createElement('textarea');
        input.className = 'form-control';
        input.rows = 3;
      } else if (field.type === 'select') {
        input = document.createElement('select');
        input.className = 'form-control';
        var blank = document.createElement('option');
        blank.value = '';
        blank.textContent = 'Not specified';
        input.appendChild(blank);
        field.options.forEach(function (value) {
          var opt = document.createElement('option');
          opt.value = value;
          opt.textContent = value;
          input.appendChild(opt);
        });
      } else {
        input = document.createElement('input');
        input.className = 'form-control';
        input.type = field.type === 'number' ? 'text' : (field.type || 'text');
        if (field.type === 'number') input.setAttribute('inputmode', 'decimal');
      }

      input.id = fieldInputId(field);
      input.name = field.id;
      input.setAttribute('data-field-id', field.id);
      if (field.placeholder) input.placeholder = field.placeholder;
      input.value = cache[currentType + ':' + field.id] || '';

      var error = document.createElement('span');
      error.className = 'field-error';
      error.id = input.id + '-error';
      error.hidden = true;

      wrap.appendChild(label);
      wrap.appendChild(input);
      wrap.appendChild(error);
      fieldsHost.appendChild(wrap);
    });
  }

  function clearErrors() {
    Array.prototype.forEach.call(fieldsHost.querySelectorAll('.field-error'), function (el) {
      el.hidden = true;
      el.textContent = '';
    });
    Array.prototype.forEach.call(fieldsHost.querySelectorAll('.form-control'), function (el) {
      el.classList.remove('is-invalid');
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    });
  }

  function flagError(input, message) {
    input.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    var error = document.getElementById(input.id + '-error');
    if (error) {
      error.textContent = message;
      error.hidden = false;
      input.setAttribute('aria-describedby', error.id);
    }
  }

  function validateField(field, value) {
    if (!value) {
      return field.required ? 'This field is required.' : '';
    }
    if (field.type === 'url' && !/^https?:\/\/[^\s]+$/i.test(value)) {
      return 'Use a full URL starting with http:// or https://';
    }
    if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return 'Enter a valid email address.';
    }
    if (field.type === 'number') {
      var num = Number(String(value).replace(/[^0-9.\-]/g, ''));
      if (!isFinite(num) || num < 0) return 'Enter a number of 0 or more.';
    }
    if ((field.type === 'date' || field.type === 'datetime-local') && isNaN(Date.parse(value))) {
      return 'Enter a valid date.';
    }
    return '';
  }

  function setPath(target, path, value) {
    var node = target;
    for (var i = 0; i < path.length - 1; i += 1) {
      if (typeof node[path[i]] !== 'object' || node[path[i]] === null) node[path[i]] = {};
      node = node[path[i]];
    }
    node[path[path.length - 1]] = value;
  }

  function pruneEmpty(node) {
    Object.keys(node).forEach(function (key) {
      var value = node[key];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        pruneEmpty(value);
        if (!Object.keys(value).length) delete node[key];
      }
    });
    return node;
  }

  function readValues() {
    var values = {};
    TYPES[currentType].fields.forEach(function (field) {
      if (field.group) return;
      var input = document.getElementById(fieldInputId(field));
      values[field.id] = input ? input.value.trim() : '';
    });
    return values;
  }

  function generate() {
    var type = TYPES[currentType];
    var values = readValues();
    var invalid = [];

    clearErrors();

    type.fields.forEach(function (field) {
      if (field.group) return;
      var message = validateField(field, values[field.id]);
      if (message) {
        invalid.push({ field: field, message: message });
      }
    });

    if (invalid.length) {
      invalid.forEach(function (item) {
        var input = document.getElementById(fieldInputId(item.field));
        if (input) flagError(input, item.message);
      });
      var first = document.getElementById(fieldInputId(invalid[0].field));
      if (first) first.focus();
      statusEl.className = 'status bad';
      statusEl.textContent = 'Fix ' + invalid.length + ' field' + (invalid.length > 1 ? 's' : '') + ' before generating.';
      lastJson = '';
      copyBtn.disabled = true;
      downloadBtn.disabled = true;
      outputEl.textContent = 'Nothing generated yet — the form still has errors.';
      drawChart(0, 0);
      chartSummary.textContent = 'Completeness updates after a successful generate.';
      return;
    }

    var obj = { '@context': SCHEMA_NS, '@type': currentType };
    var pageUrl = siteUrlInput.value.trim();

    if (pageUrl) {
      if (!/^https?:\/\/[^\s]+$/i.test(pageUrl)) {
        flagError(siteUrlInput, 'Use a full URL starting with http:// or https://');
        statusEl.className = 'status bad';
        statusEl.textContent = 'The page URL must start with http:// or https://.';
        return;
      }
      obj['@id'] = pageUrl;
    }

    type.fields.forEach(function (field) {
      if (field.group) return;
      var value = values[field.id];
      if (!value) return;
      if (field.type === 'number') {
        var num = Number(value.replace(/[^0-9.\-]/g, ''));
        setPath(obj, fieldPath(field), num);
      } else {
        setPath(obj, fieldPath(field), value);
      }
    });

    if (typeof type.finalize === 'function') type.finalize(obj, values);

    pruneEmpty(obj);

    if (Object.keys(obj).length <= 2) {
      statusEl.className = 'status bad';
      statusEl.textContent = 'Add at least one detail so there is something to describe.';
      return;
    }

    lastJson = JSON.stringify(obj, null, 2);
    outputEl.textContent = lastJson;
    copyBtn.disabled = false;
    downloadBtn.disabled = false;

    var stats = completeness(type.fields, values);
    drawChart(stats.requiredPct, stats.optionalPct);
    chartSummary.textContent =
      stats.requiredFilled + ' of ' + stats.requiredTotal + ' required and ' +
      stats.optionalFilled + ' of ' + stats.optionalTotal + ' recommended properties filled · ' +
      sizeOf(lastJson) + ' KB of JSON-LD.';

    statusEl.className = 'status ok';
    statusEl.textContent = 'JSON-LD ready — ' + currentType + ' with ' +
      (stats.requiredFilled + stats.optionalFilled) + ' properties. Copy it into your page head.';
  }

  function completeness(fields, values) {
    var requiredTotal = 0;
    var requiredFilled = 0;
    var optionalTotal = 0;
    var optionalFilled = 0;
    fields.forEach(function (field) {
      if (field.group) return;
      if (field.required) {
        requiredTotal += 1;
        if (values[field.id]) requiredFilled += 1;
      } else {
        optionalTotal += 1;
        if (values[field.id]) optionalFilled += 1;
      }
    });
    return {
      requiredTotal: requiredTotal,
      requiredFilled: requiredFilled,
      optionalTotal: optionalTotal,
      optionalFilled: optionalFilled,
      requiredPct: requiredTotal ? Math.round((requiredFilled / requiredTotal) * 100) : 100,
      optionalPct: optionalTotal ? Math.round((optionalFilled / optionalTotal) * 100) : 100
    };
  }

  function sizeOf(text) {
    var bytes = new Blob([text]).size;
    return (bytes / 1024).toFixed(1);
  }

  function drawChart(requiredPct, optionalPct) {
    var ctx = chart.getContext('2d');
    if (!ctx) return;
    var dpr = window.devicePixelRatio || 1;
    var cssWidth = chart.clientWidth || 420;
    var cssHeight = 180;
    chart.width = Math.round(cssWidth * dpr);
    chart.height = Math.round(cssHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    var padLeft = 12;
    var barHeight = 26;
    var gap = 34;
    var top = 30;
    var maxWidth = cssWidth - padLeft * 2;

    ctx.font = '12px "Work Sans", sans-serif';
    ctx.fillStyle = '#61566c';

    [
      { label: 'Required', pct: requiredPct, color: '#60089c', y: top },
      { label: 'Recommended', pct: optionalPct, color: '#b57ce0', y: top + gap }
    ].forEach(function (bar) {
      ctx.fillStyle = '#61566c';
      ctx.fillText(bar.label + ' properties', padLeft, bar.y - 6);

      ctx.fillStyle = '#f1e6fa';
      ctx.fillRect(padLeft, bar.y, maxWidth, barHeight);

      ctx.fillStyle = bar.color;
      ctx.fillRect(padLeft, bar.y, Math.max(0, Math.min(100, bar.pct)) / 100 * maxWidth, barHeight);

      ctx.fillStyle = bar.pct > 55 ? '#ffffff' : '#3d0566';
      ctx.font = '600 12px "Work Sans", sans-serif';
      ctx.fillText(bar.pct + '%', padLeft + 8, bar.y + 17);
      ctx.font = '12px "Work Sans", sans-serif';
    });

    ctx.strokeStyle = '#dcc6ef';
    ctx.beginPath();
    ctx.moveTo(padLeft, cssHeight - 16);
    ctx.lineTo(padLeft + maxWidth, cssHeight - 16);
    ctx.stroke();
  }

  function setStatus(message, kind) {
    statusEl.className = 'status ' + (kind || '');
    statusEl.textContent = message;
  }

  function switchType() {
    saveValues();
    currentType = typeSelect.value;
    renderFields();
    clearErrors();
    setStatus('', '');
    outputEl.textContent = 'Choose a schema type and fill the fields to see your JSON-LD here.';
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
    lastJson = '';
    drawChart(0, 0);
    chartSummary.textContent = 'Nothing generated yet — completeness appears after you generate.';
  }

  function copyOutput() {
    if (!lastJson) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastJson).then(function () {
        setStatus('Copied to clipboard.', 'ok');
      }).catch(function () {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  function fallbackCopy() {
    var temp = document.createElement('textarea');
    temp.value = lastJson;
    temp.setAttribute('readonly', 'readonly');
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(temp);
    setStatus(ok ? 'Copied to clipboard.' : 'Copy failed — select the JSON and copy it manually.', ok ? 'ok' : 'bad');
  }

  function downloadOutput() {
    if (!lastJson) return;
    var blob = new Blob([lastJson], { type: 'application/ld+json' });
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = currentType.toLowerCase() + '-schema.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    setStatus('Downloaded ' + link.download + '.', 'ok');
  }

  function loadExample() {
    var example = TYPES[currentType].example || {};
    Object.keys(example).forEach(function (id) {
      var input = document.getElementById(fieldInputId({ id: id }));
      if (input) input.value = example[id];
    });
    siteUrlInput.value = siteUrlInput.value || 'https://example.com/page/';
    clearErrors();
    generate();
  }

  function resetFields() {
    Array.prototype.forEach.call(fieldsHost.querySelectorAll('.form-control'), function (input) {
      input.value = '';
      delete cache[currentType + ':' + input.getAttribute('data-field-id')];
    });
    clearErrors();
    setStatus('Fields cleared.', '');
    outputEl.textContent = 'Choose a schema type and fill the fields to see your JSON-LD here.';
    copyBtn.disabled = true;
    downloadBtn.disabled = true;
    lastJson = '';
    drawChart(0, 0);
    chartSummary.textContent = 'Nothing generated yet — completeness appears after you generate.';
  }

  buildTypeOptions();
  typeSelect.value = 'Article';
  switchType();

  typeSelect.addEventListener('change', switchType);
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    generate();
  });
  copyBtn.addEventListener('click', copyOutput);
  downloadBtn.addEventListener('click', downloadOutput);
  exampleBtn.addEventListener('click', loadExample);
  resetBtn.addEventListener('click', resetFields);
  siteUrlInput.addEventListener('input', clearErrors);
  window.addEventListener('resize', function () {
    var type = TYPES[currentType];
    var stats = completeness(type.fields, readValues());
    drawChart(lastJson ? stats.requiredPct : 0, lastJson ? stats.optionalPct : 0);
  });
})();
