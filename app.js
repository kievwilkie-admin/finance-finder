/*
 * Finance Finder: screens, saved answers, sharing.
 * Rules and maths live in engine.js. Programme facts live in config/. Words live in lang/.
 * All text goes in with textContent, so nothing typed or configured can run as code.
 */
(function () {
  'use strict';
  var C = window.FF_CONFIG, L = window.FF_LANG, E = window.FFEngine;
  var KEY = 'finance-finder:v1';
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- saved answers (this phone only) ---------- */
  var blank = function () { return { answers: {}, story: {}, years: {} }; };
  var state = { lang: 'en', mode: 'mine', mine: blank(), example: null };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.mine && saved.mine.answers) state = saved;
  } catch (e) { /* private window or blocked storage: the app still works, it just forgets */ }
  if (!L[state.lang]) state.lang = 'en';
  if (state.mode === 'example' && !state.example) state.mode = 'mine';
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* as above */ } }
  function me() { return state.mode === 'example' ? state.example : state.mine; }

  /* ---------- words ---------- */
  function t(key, vars) {
    var s = (L[state.lang] && L[state.lang][key]);
    if (s == null) s = L.en[key];
    if (s == null) return key;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }
  function en(key, vars) { var keep = state.lang; state.lang = 'en'; var s = t(key, vars); state.lang = keep; return s; }
  function pick(o) { return o[state.lang] || o.en; }

  var nf = new Intl.NumberFormat('en');
  function money(n) { return C.currency + nf.format(Math.round(n)); }
  function trim(n) { return String(Math.round(n * 100) / 100); }
  function short(n) {
    if (n >= 1e9) return C.currency + trim(n / 1e9) + ' billion';
    if (n >= 1e6) return C.currency + trim(n / 1e6) + ' million';
    return money(n);
  }
  function inWords(n) {
    if (n >= 1e9) return t('billion', { n: trim(n / 1e9) });
    if (n >= 1e6) return t('million', { n: trim(n / 1e6) });
    if (n >= 1e3) return t('thousand', { n: trim(n / 1e3) });
    return t('dollars', { n: n });
  }
  function yearsText(n) { return n === 1 ? t('c.year') : t('c.yearsN', { n: n }); }
  function digits(s) { return Number(String(s).replace(/[^\d]/g, '').slice(0, 12)) || 0; }

  /* ---------- tiny page builder ---------- */
  var SVG = 'http://www.w3.org/2000/svg';
  function h(tag, attrs) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) add(el, arguments[i]);
    return el;
  }
  function add(el, kid) {
    if (kid == null || kid === false) return;
    if (Array.isArray(kid)) kid.forEach(function (k) { add(el, k); });
    else el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  function use(id, cls, style) {
    var s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use');
    s.setAttribute('class', cls || 'i'); s.setAttribute('aria-hidden', 'true');
    if (style) s.setAttribute('style', style);
    u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  }
  function icon(id) { return use('i-' + id); }
  function shop(open, viewBox) {
    var s = use('shop', 'shop', '--open:' + open);
    if (viewBox) { s.setAttribute('viewBox', viewBox); s.firstChild.setAttribute('width', 640); s.firstChild.setAttribute('height', 572); }
    return s;
  }
  function out(url, text, cls) { return h('a', { href: url, target: '_blank', rel: 'noopener noreferrer', class: cls, text: text }); }
  var toastTimer;
  function toast(text) {
    var old = $('.toast'); if (old) old.remove();
    var el = h('p', { class: 'toast', role: 'status', text: text });
    document.body.appendChild(el);
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.remove(); }, 2600);
  }
  function copy(text) {
    function old() {
      var a = h('textarea', { style: 'position:fixed;top:0;opacity:0' }); a.value = text;
      document.body.appendChild(a); a.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      a.remove(); toast(t(ok ? 'p.copied' : 'p.copyFail'));
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(t('p.copied')); }, old);
    else old();
  }

  /* ---------- questions ---------- */
  var STEPS = [
    { id: 'need', opts: ['recover', 'equipment', 'energy', 'expand', 'cash', 'crops'], icons: true },
    { id: 'sector', opts: ['farming', 'food', 'manufacturing', 'health', 'creative', 'tourism', 'retail', 'transport', 'trade', 'other'], two: true },
    { id: 'melissa', opts: ['yes', 'no'], skip: function (a) { return a.need === 'recover'; } },
    { id: 'amount', kind: 'amount', chips: [250000, 500000, 1000000, 3000000, 10000000, 30000000] },
    { id: 'age', opts: ['idea', 'under1', '1to2', 'over2'] },
    { id: 'collateral', opts: ['yes', 'no', 'unsure'] },
    { id: 'papers', kind: 'papers' }
  ];
  function steps() { var a = me().answers; return STEPS.filter(function (s) { return !(s.skip && s.skip(a)); }); }
  function answered(s) { var v = me().answers[s.id]; return s.kind === 'amount' ? v > 0 : v != null; }
  function firstOpen() { var list = steps(); for (var i = 0; i < list.length; i++) if (!answered(list[i])) return i; return -1; }

  function setAnswer(id, value) {
    var a = me().answers;
    a[id] = value;
    if (id === 'need') {
      if (value === 'recover') { a.melissa = 'yes'; a.melissaAuto = true; }
      else if (a.melissaAuto) { delete a.melissa; delete a.melissaAuto; }
    }
    if (id === 'melissa') delete a.melissaAuto;
    save();
  }

  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }

  function renderQuiz(index) {
    var list = steps(), s = list[index], a = me().answers, view = $('#view-quiz');
    var last = index === list.length - 1;
    function forward() { go(last ? 'match' : 'find-' + (index + 2)); }

    var body;
    if (s.kind === 'amount') body = amountBody(s, a);
    else if (s.kind === 'papers') body = papersBody(a);
    else body = { el: h('div', { class: 'opts' + (s.two ? ' two' : '') + (s.icons ? ' need' : ''), role: 'group', 'aria-labelledby': 'q-title' },
      s.opts.map(function (o) {
        return h('button', { type: 'button', class: 'opt', 'aria-pressed': String(a[s.id] === o), onclick: function (e) {
          setAnswer(s.id, o);
          Array.prototype.forEach.call(view.querySelectorAll('.opt'), function (b) { b.setAttribute('aria-pressed', String(b === e.currentTarget)); });
          setTimeout(forward, 160);
        } }, s.icons && icon(o), h('span', {}, t(s.id + '.' + o), s.icons && h('small', { text: t(s.id + '.' + o + '.h') })));
      })) };

    var err = h('p', { class: 'err', role: 'alert' });
    var showNext = s.kind || answered(s);
    view.textContent = '';
    view.appendChild(h('div', { class: 'quiz' },
      h('div', { class: 'quiz-art', 'aria-hidden': 'true', style: '--open:' + (index / list.length * .75).toFixed(2) }, h('div', { class: 'sunball' }), shop((index / list.length * .75).toFixed(2))),
      h('div', { class: 'quiz-main' },
        h('div', { class: 'quiz-in' },
          h('div', { class: 'quiz-top' }, h('span', { text: t('q.step', { n: index + 1, total: list.length }) }), h('a', { class: 'text', href: '#home', text: t('q.exit') })),
          h('div', { class: 'track', 'aria-hidden': 'true' }, list.map(function (x, i) { return h('i', { class: i <= index ? 'on' : null }); }), miniDoor(index / list.length)),
          h('h1', { id: 'q-title', tabindex: '-1', text: t('q.' + s.id) }),
          h('p', { class: 'hint', text: t('q.' + s.id + '.h') }),
          body.el, err),
        h('div', { class: 'bar' },
          index > 0 && h('button', { type: 'button', class: 'btn line back', onclick: function () { go('find-' + index); } }, icon('back'), t('q.back')),
          showNext && h('button', { type: 'button', class: 'btn main', onclick: function () {
            if (body.check && !body.check()) { err.textContent = t('q.amountErr'); var f = view.querySelector('input'); if (f) f.focus(); return; }
            forward();
          } }, t(last ? 'q.finish' : 'q.next'), icon('next'))))));
    /* light the slabs on the big picture */
    var art = view.querySelector('.quiz-art');
    for (var i = 1; i <= 7; i++) art.style.setProperty('--s' + i, i <= Math.round((index + 1) / list.length * 7) ? 'var(--slab-on)' : 'var(--slab-off)');
    return view;
  }

  function miniDoor(open) {
    var s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 30 36'); s.setAttribute('style', '--open:' + open);
    [['M1 36V15a14 14 0 0 1 28 0v21z', 'var(--navy)'], ['M4 36V15a11 11 0 0 1 22 0v21z', 'var(--sun)'], ['M4 36V15a11 11 0 0 1 22 0v21z', 'var(--coral)', 'leaf']].forEach(function (d) {
      var p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d[0]); p.setAttribute('fill', d[1]); if (d[2]) p.setAttribute('class', d[2]); s.appendChild(p);
    });
    return s;
  }

  function amountBody(s, a) {
    var say = h('p', { class: 'say-amt', 'aria-live': 'polite' });
    var input = h('input', { id: 'amount', inputmode: 'numeric', autocomplete: 'off', 'aria-label': t('amount.label'), enterkeyhint: 'next' });
    var chips = h('div', { class: 'chips' }, s.chips.map(function (n) {
      return h('button', { type: 'button', class: 'chip', 'data-n': n, text: short(n), onclick: function () { set(n); } });
    }));
    function set(n, typing) {
      setAnswer('amount', n || null);
      if (!typing || input.value) input.value = n ? nf.format(n) : '';
      say.textContent = n >= 1000 ? t('amount.say', { words: inWords(n) }) : '';
      Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', String(Number(c.getAttribute('data-n')) === n)); });
    }
    input.addEventListener('input', function () { set(digits(input.value), true); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#view-quiz .bar .main').click(); });
    set(a.amount || 0);
    return { el: h('div', {}, h('div', { class: 'money' }, h('span', { text: C.currency }), input), say, chips), check: function () { return me().answers.amount >= 1000; } };
  }

  function docButton(d, have, small, done) {
    return h('button', { type: 'button', class: 'opt', role: 'checkbox', 'aria-checked': String(have), onclick: function (e) {
      var a = me().answers, p = (a.papers || []).slice(), i = p.indexOf(d.id);
      if (i === -1) p.push(d.id); else p.splice(i, 1);
      a.papers = p; save();
      e.currentTarget.setAttribute('aria-checked', String(i === -1));
      if (done) done();
    } }, h('span', { class: 'box' }, icon('check')), h('span', {}, pick(d.name), small && h('small', { text: pick(d.how) })));
  }
  function papersBody(a) {
    return {
      el: h('div', { class: 'opts', role: 'group', 'aria-labelledby': 'q-title' }, C.documents.filter(function (d) { return d.ask; }).map(function (d) { return docButton(d, (a.papers || []).indexOf(d.id) !== -1); })),
      check: function () { if (!a.papers) { a.papers = []; save(); } return true; }
    };
  }

  /* ---------- result ---------- */
  function choice(id) {
    var r = E.match(C, me().answers);
    var all = [r.best].concat(r.others);
    var found = all.filter(function (x) { return x && x.programme.id === id; })[0];
    return { result: r, chosen: found || r.best, isBest: !found || found === r.best };
  }
  function loanYears(p) {
    var y = me().years[p.id] || Math.min(5, p.years || 5);
    return Math.max(1, Math.min(y, p.years || y));
  }
  function upTo(p) { return p.max ? short(p.max) : t('loans.asklender'); }
  function rate(p) { return p.rate == null ? t('loans.asklender') : p.rate + '%'; }
  function time(p) { return p.years ? t('loans.years', { n: p.years }) : t('loans.asklender'); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function reason(kind, field, p) {
    var a = me().answers, v = field === 'amount' ? money(a.amount) : lower(t(field + '.' + a[field]));
    return t(kind + '.' + field, { v: v, max: p.max ? short(p.max) : '' });
  }
  function callScript(p, a, g) {
    var s = p.fallback ? en('say.textGeneral', { amount: short(a.amount) }) : en('say.text', { loan: p.name, amount: short(a.amount) });
    return s + (g && a.collateral !== 'yes' ? en('say.cef') : '');
  }

  function renderMatch(id) {
    var view = $('#view-match'), a = me().answers, ch = choice(id), p = ch.chosen.programme, r = ch.result;
    var g = E.guarantee(C, p, a);
    view.textContent = '';

    var why = p.fallback
      ? h('p', { text: r.best.programme.fallback ? t('r.generalwhy') : pick(p.plain) })
      : h('ul', { class: 'ticks' }, ['melissa', 'sector', 'need', 'amount', 'age'].filter(function (f) { return ch.chosen.passes.indexOf(f) !== -1; })
        .map(function (f) { return h('li', {}, icon('check'), h('span', { text: reason('why', f, p) })); }));

    var left = h('div', { class: 'col' },
      h('div', { style: 'order:1' },
        state.mode === 'example' && h('p', { class: 'flag', text: t('p.example') }),
        ch.isBest ? h('p', { class: 'tag', text: t(p.fallback ? 'r.general' : 'r.start') }) : h('a', { class: 'text', href: '#match', text: t('r.backbest') }),
        h('h2', { class: 'pickname', text: p.name }),
        h('p', { class: 'lede', text: pick(p.plain) }),
        h('dl', { class: 'facts3' },
          h('div', {}, h('dt', { text: t('loans.upto') }), h('dd', { text: upTo(p) })),
          h('div', {}, h('dt', { text: t('loans.rate') }), h('dd', { text: rate(p) })),
          h('div', {}, h('dt', { text: t('loans.time') }), h('dd', { text: time(p) }))),
        p.rateNote && h('p', { class: 'muted small', style: 'margin-top:9px', text: pick(p.rateNote) })),
      h('div', { class: 'block', style: 'order:2' }, h('h2', { text: t('r.why') }), why),
      h('div', { class: 'block', style: 'order:3' }, h('h2', { text: t('r.checks') }),
        h('ul', { class: 'ticks todo' }, p.checks.map(function (c) { return h('li', {}, icon('dash'), h('span', { text: pick(c) })); }))),
      h('div', { style: 'order:5' }, costPanel(p, a)),
      h('div', { style: 'order:6' }, guaranteePanel(p, a, g)));

    var script = callScript(p, a, g);
    var right = h('div', { class: 'col' },
      h('div', { class: 'block', style: 'order:4' }, lendersBlock(p), h('h3', { style: 'margin-top:26px', text: t('say.title') }),
        h('p', { class: 'say', lang: 'en', text: script }),
        h('button', { type: 'button', class: 'text', text: t('say.copy'), onclick: function () { copy(script); } })),
      h('div', { style: 'order:7' },
        r.others.length > 0 && h('details', { open: true }, h('summary', { text: t('r.others') }), h('div', {}, r.others.concat(ch.isBest ? [] : [r.best]).filter(function (o) { return o.programme.id !== p.id; }).map(function (o) {
          return h('div', { class: 'other' }, h('h3', { text: o.programme.name }), h('p', { text: pick(o.programme.plain) }), h('a', { class: 'text', href: '#match-' + o.programme.id, text: t('r.view') }));
        }))),
        r.extras.length > 0 && h('details', { open: true }, h('summary', { text: t('r.extras') }), h('div', {}, r.extras.map(function (x) {
          return h('div', { class: 'other' }, h('h3', { text: pick(x.name) }), h('p', { text: pick(x.text) }), out(x.url, t('l.site'), 'text'));
        }))),
        r.ruledOut.length > 0 && h('details', {}, h('summary', { text: t('r.out') }), h('div', {}, r.ruledOut.map(function (o) {
          return h('div', { class: 'other' }, h('h3', { text: o.programme.name }), h('p', { text: o.fails.map(function (f) { return reason('not', f, o.programme); }).join(' ') }));
        })))),
      h('div', { style: 'order:8' }, out(p.url, t('loans.details'), 'text'), h('p', { class: 'foot-note', text: t('r.disclaimer') })));

    view.appendChild(h('div', {},
      h('div', { class: 'opened' }, h('div', { class: 'wrap' }, h('h1', { tabindex: '-1', text: t('r.door') }), h('div', { class: 'art', 'aria-hidden': 'true' }, h('div', { class: 'sunball' }), shop(1, '0 0 640 452')))),
      h('div', { class: 'band' }, h('div', { class: 'wrap' },
        h('div', { class: 'match' }, left, right),
        h('div', { class: 'bar page' }, h('a', { class: 'btn line back', href: '#find-1', text: t('r.change'), onclick: leaveExample }), h('a', { class: 'btn main', href: '#ready' + (ch.isBest ? '' : '-' + p.id), text: t('r.ready') }))))));
    return view;
  }
  function leaveExample() { if (state.mode === 'example') { state.mode = 'mine'; save(); } }

  function costPanel(p, a) {
    var box = h('div', { class: 'panel' });
    function draw() {
      box.textContent = '';
      add(box, h('h2', { text: t('c.title') }));
      if (p.rate == null) { add(box, h('p', { style: 'margin-top:10px', text: t('c.norate', { amount: money(a.amount) }) })); return; }
      var y = loanYears(p), c = E.repayment(a.amount, p.rate, y);
      function bump(d, cls) { return function () { me().years[p.id] = y + d; save(); draw(); var b = box.querySelector(cls); if (b && !b.disabled) b.focus(); }; }
      add(box, [
        h('p', { class: 'cost-big', 'aria-live': 'polite' }, h('span', { text: t('c.about') }), h('strong', { text: money(c.monthly) }), h('span', { text: t('c.month') })),
        h('div', { class: 'stepper' },
          h('button', { type: 'button', class: 'minus', 'aria-label': t('c.less'), disabled: y <= 1, text: '−', onclick: bump(-1, '.minus') }),
          h('output', {}, h('small', { text: t('c.years') }), yearsText(y)),
          h('button', { type: 'button', class: 'plus', 'aria-label': t('c.more'), disabled: y >= p.years, text: '+', onclick: bump(1, '.plus') })),
        h('dl', { class: 'rows' },
          h('div', {}, h('dt', { text: t('c.amount') }), h('dd', { text: money(a.amount) })),
          h('div', {}, h('dt', { text: t('c.interest') }), h('dd', { text: money(c.interest) })),
          h('div', {}, h('dt', { text: t('c.total') }), h('dd', { text: money(c.total) }))),
        h('details', {}, h('summary', { text: t('c.maths') }), h('p', { class: 'small', text: t('c.mathsText', {
          rate: p.rate, mr: (c.monthlyRate * 100).toFixed(4), n: c.months, amount: money(a.amount), monthly: C.currency + nf.format(Math.round(c.monthly * 100) / 100), total: money(c.total), interest: money(c.interest) }) })),
        h('p', { class: 'foot-note', text: t('c.note') })]);
    }
    draw(); return box;
  }

  function guaranteePanel(p, a, g) {
    var young = a.age === 'idea' || a.age === 'under1';
    return h('div', { class: 'panel deeper' },
      h('h2', { text: t(a.collateral === 'yes' ? 'g.titleYes' : 'g.title') }),
      h('p', { style: 'margin-top:8px', text: !p.cover ? t('g.na') : young ? t('g.none') : t('g.text') }),
      g && h('dl', { class: 'rows' },
        h('div', {}, h('dt', { text: t('g.covered') }), h('dd', { text: money(g.covered) })),
        h('div', {}, h('dt', { text: t('g.left') }), h('dd', { text: money(g.left) })),
        h('div', {}, h('dt', { text: t('g.fee') }), h('dd', { text: money(g.fee) }))),
      g && h('p', { class: 'foot-note', text: t('g.cond', { p: g.percent }) }),
      out(C.guarantee.url, t('loans.details'), 'text'));
  }

  function lendersBlock(p) {
    var list = p.lenders.map(function (id) { return C.lenders[id]; }), FIRST = list.length > 5 ? 4 : 5;
    function row(l) {
      return h('li', {}, h('span', {}, h('b', { text: l.name }), l.tel && out(l.url, t('l.site'), 'site')),
        l.tel ? h('a', { class: 'btn line', href: 'tel:' + l.tel, 'aria-label': l.name + ', ' + l.telText }, icon('phone'), h('span', { text: l.telText })) : out(l.url, t('l.site'), 'btn line'));
    }
    return h('div', {},
      h('h2', { text: t('l.title') }),
      p.direct && h('p', { style: 'margin-top:8px', text: pick(p.direct) }),
      h('p', { class: 'muted', style: 'margin-top:8px', text: list.length ? t('l.sub') : p.direct ? '' : t('l.none') }),
      list.length > 0 && h('ul', { class: 'lenders' }, list.slice(0, FIRST).map(row)),
      list.length > FIRST && h('details', { class: 'more' }, h('summary', { text: t('l.more', { n: list.length - FIRST }) }), h('ul', { class: 'lenders' }, list.slice(FIRST).map(row))),
      h('ul', { class: 'lenders' },
        h('li', {}, h('span', {}, h('b', { text: C.bank.name }), h('span', { class: 'muted small', text: t('l.dbj') })),
          h('a', { class: 'btn line', href: 'tel:' + C.bank.tel }, icon('phone'), h('span', { text: C.bank.telText })))),
      list.length > 0 && h('p', { class: 'foot-note', style: 'margin-top:10px', text: p.lendersNote ? pick(p.lendersNote) : t('l.named') }));
  }

  /* ---------- one-page story ---------- */
  function summary(p) {
    var a = me().answers, s = me().story, y = loanYears(p), c = E.repayment(a.amount, p.rate, y), g = E.guarantee(C, p, a);
    var docs = E.documents(C, a), names = function (have) { return docs.filter(function (d) { return d.have === have; }).map(function (d) { return d.doc.name.en; }).join(', '); };
    var rows = [['s.for', p.name], ['s.amount', money(a.amount)]];
    if (c) rows.push(['s.pay', en('s.payv', { monthly: money(c.monthly), years: y === 1 ? en('c.year') : en('c.yearsN', { n: y }), rate: p.rate })]);
    rows.push(['s.need', en('need.' + a.need)], ['s.why', s.why], ['s.sector', en('sector.' + a.sector)], ['s.does', s.does], ['s.age', en('age.' + a.age)],
      ['s.melissa', en('melissa.' + a.melissa)], ['s.sales', s.sales ? money(s.sales) : ''], ['s.collateral', en('collateral.' + a.collateral)]);
    if (g && a.collateral !== 'yes') rows.push(['s.cef', en('s.cefv')]);
    rows.push(['s.have', names(true) || en('s.none')], ['s.need2', names(false)]);
    return {
      title: s.business || en('s.title'), who: [s.owner, s.region].filter(Boolean).join(', '), phone: s.phone || '', foot: (state.mode === 'example' ? en('s.example') + ' ' : '') + en('s.foot'),
      rows: rows.filter(function (r) { return r[1]; }).map(function (r) { return [en(r[0]), r[1]]; }), cost: c, years: y, guarantee: g
    };
  }
  function asText(x) {
    return ['*' + x.title + '*', x.who, x.phone].filter(Boolean).concat('', x.rows.map(function (r) { return r[0] + ': ' + r[1]; }), '', x.foot).join('\n');
  }
  function asData(p, x) {
    var a = me().answers, docs = E.documents(C, a);
    return {
      schema: 'finance-finder/funding-request', version: 1, source: C.brand.name, country: C.country, created: new Date().toISOString(), example: state.mode === 'example',
      programme: { id: p.id, name: p.name, checked: C.checked }, amount: { value: a.amount, currency: C.currencyCode },
      estimate: x.cost && { ratePercent: p.rate, years: x.years, monthly: Math.round(x.cost.monthly * 100) / 100, totalInterest: Math.round(x.cost.interest * 100) / 100 },
      business: { name: me().story.business || null, owner: me().story.owner || null, phone: me().story.phone || null, parish: me().story.region || null, description: me().story.does || null, purpose: me().story.why || null, monthlySales: me().story.sales || null },
      answers: { need: a.need, sector: a.sector, affectedByMelissa: a.melissa === 'yes', timeInBusiness: a.age, collateral: a.collateral },
      documents: { ready: docs.filter(function (d) { return d.have; }).map(function (d) { return d.doc.id; }), outstanding: docs.filter(function (d) { return !d.have; }).map(function (d) { return d.doc.id; }) }
    };
  }

  function renderReady(id) {
    var view = $('#view-ready'), p = choice(id).chosen.programme, st = me().story;
    var sheet = h('article', { class: 'sheet', lang: 'en' }), share = h('p', { style: 'margin-top:12px', 'aria-live': 'polite' });
    var docsHead = h('div', {}), wa = h('a', { class: 'btn main', target: '_blank', rel: 'noopener noreferrer', text: t('p.wa') });
    var wa2 = h('a', { class: 'btn main phone-only', target: '_blank', rel: 'noopener noreferrer', text: t('p.wa') });

    function refresh() {
      var x = summary(p), docs = E.documents(C, me().answers), n = docs.filter(function (d) { return d.have; }).length;
      sheet.textContent = '';
      add(sheet, [h('h3', { text: x.title }), x.who && h('p', { class: 'who', text: x.who }), x.phone && h('p', { class: 'who', text: x.phone }),
        h('dl', {}, x.rows.map(function (r) { return h('div', {}, h('dt', { text: r[0] }), h('dd', { text: r[1] })); })), h('p', { class: 'made' }, use('mark', 'mark'), h('span', { text: x.foot }))]);
      wa.href = wa2.href = 'https://wa.me/?text=' + encodeURIComponent(asText(x));
      docsHead.textContent = '';
      add(docsHead, [h('p', { style: 'margin-top:6px' }, h('b', { text: t('p.docsCount', { n: n, total: docs.length }) }), ' ', h('span', { class: 'muted', text: t('p.docsTap') })),
        h('div', { class: 'meter', 'aria-hidden': 'true' }, docs.map(function (d, i) { return h('i', { class: i < n ? 'on' : null }); }))]);
      var pct = x.cost && st.sales ? Math.round(x.cost.monthly / st.sales * 100) : null;
      share.textContent = pct == null ? '' : t(pct > 25 ? 'p.shareHigh' : 'p.share', { p: pct });
      save();
    }
    function field(key, kind, attrs) {
      var fid = 'f-' + key, el, hint = L.en['f.' + key + '.h'] ? h('small', { id: fid + '-h', text: t('f.' + key + '.h') }) : null;
      var base = { id: fid, name: key, 'aria-describedby': hint && fid + '-h' };
      Object.keys(attrs || {}).forEach(function (k) { base[k] = attrs[k]; });
      if (kind === 'select') {
        el = h('select', base, h('option', { value: '', text: t('f.choose') }), C.regions.map(function (r) { return h('option', { value: r, text: r }); })); el.value = st[key] || '';
      } else {
        el = h(kind === 'area' ? 'textarea' : 'input', base);
        el.value = kind === 'money' ? (st[key] ? nf.format(st[key]) : '') : (st[key] || '');
      }
      el.addEventListener('input', function () {
        if (kind === 'money') { st[key] = digits(el.value); el.value = st[key] ? nf.format(st[key]) : ''; } else st[key] = el.value;
        refresh();
      });
      return h('div', { class: 'field' }, h('label', { for: fid, text: t('f.' + key) }), hint, kind === 'money' ? h('div', { class: 'money sm' }, h('span', { text: C.currency }), el) : el);
    }
    function download() {
      var blob = new Blob([JSON.stringify(asData(p, summary(p)), null, 2)], { type: 'application/json' });
      var link = h('a', { href: URL.createObjectURL(blob), download: 'funding-request.json' });
      document.body.appendChild(link); link.click(); link.remove(); setTimeout(function () { URL.revokeObjectURL(link.href); }, 4000);
    }
    var clearBox = h('div', { class: 'confirm', hidden: true }, h('p', { text: t('p.clearAsk') }), h('div', { class: 'row-btns' },
      h('button', { type: 'button', class: 'btn main', text: t('p.clearYes'), onclick: function () {
        state.mine = blank(); state.example = null; state.mode = 'mine';
        try { localStorage.removeItem(KEY); } catch (e) { /* nothing stored */ }
        go('home'); toast(t('p.cleared'));
      } }),
      h('button', { type: 'button', class: 'btn line', text: t('p.clearNo'), onclick: function () { clearBox.hidden = true; } })));

    view.textContent = '';
    view.appendChild(h('div', {},
      h('div', { class: 'ready-head' }, h('div', { class: 'wrap' }, state.mode === 'example' && h('p', { class: 'flag', text: t('p.example') }), h('h1', { tabindex: '-1', text: t('p.title') }), h('p', { text: t('p.sub') }))),
      h('div', { class: 'band' }, h('div', { class: 'wrap' }, h('div', { class: 'ready' },
        h('div', { class: 'left' },
          h('div', { class: 'block' }, h('h2', { text: t('p.form') }), h('p', { class: 'muted small', text: t('p.private') }),
            h('form', { class: 'fields', autocomplete: 'on', onsubmit: function (e) { e.preventDefault(); } },
              field('business', 'text', { autocomplete: 'organization', maxlength: 80 }), field('owner', 'text', { autocomplete: 'name', maxlength: 80 }),
              field('phone', 'text', { type: 'tel', autocomplete: 'tel', maxlength: 24 }), field('region', 'select'),
              field('does', 'area', { maxlength: 400 }), field('why', 'area', { maxlength: 500 }), field('sales', 'money', { inputmode: 'numeric' })), share),
          h('div', { class: 'block', style: 'margin-top:38px' }, h('h2', { text: t('p.docs') }), docsHead,
            h('div', { class: 'docs' }, E.documents(C, me().answers).map(function (d) { return docButton(d.doc, d.have, true, refresh); })))),
        h('div', { class: 'right' }, h('h2', { style: 'font-size:24px', text: t('p.preview') }), sheet,
          h('div', { class: 'share' }, wa, h('p', { class: 'foot-note', text: t('p.waNote') }),
            h('div', { class: 'pair' }, h('button', { type: 'button', class: 'btn line', text: t('p.print'), onclick: function () { window.print(); } }), h('button', { type: 'button', class: 'btn line', text: t('p.copy'), onclick: function () { copy(asText(summary(p))); } })),
            h('div', {}, h('button', { type: 'button', class: 'text', style: 'margin-right:24px', text: t('p.file'), onclick: download }), h('button', { type: 'button', class: 'text', text: t('p.clear'), onclick: function () { clearBox.hidden = false; clearBox.querySelector('button').focus(); } })), clearBox))),
        h('div', { class: 'bar page' }, h('a', { class: 'btn line back', href: '#match' + (id ? '-' + id : '') }, icon('back'), t('p.back')), wa2)))));
    refresh();
    return view;
  }

  /* ---------- home ---------- */
  function renderHome() {
    var box = $('#home-more'); box.textContent = '';
    $('#start').textContent = t(firstOpen() > 0 && state.mode === 'mine' ? 'home.resume' : 'home.start');
    $('#start').setAttribute('href', '#find-' + (firstOpen() > 0 ? firstOpen() + 1 : 1));
    add(box, [
      h('div', { class: 'band get' }, h('div', { class: 'wrap' }, h('h2', { text: t('get.title') }), h('ol', {}, [1, 2, 3].map(function (n) {
        return h('li', {}, getArt(n), h('div', {}, h('h3', { text: t('get.' + n + '.t') }), h('p', { text: t('get.' + n + '.p') })));
      })))),
      h('div', { class: 'band loans', id: 'loans' }, h('div', { class: 'wrap' }, h('h2', { tabindex: '-1', text: t('loans.title') }), h('p', { class: 'intro', text: t('loans.sub') }),
        h('div', { class: 'loan-list' }, C.programmes.map(function (p) {
          return h('div', { class: 'loan-row' }, h('div', {}, h('h3', { text: p.name }), h('p', { text: pick(p.plain) }), out(p.url, t('loans.details'), 'text')),
            h('dl', { class: 'trio' }, h('div', {}, h('dt', { text: t('loans.upto') }), h('dd', { text: upTo(p) })), h('div', {}, h('dt', { text: t('loans.rate') }), h('dd', { text: rate(p) })), h('div', {}, h('dt', { text: t('loans.time') }), h('dd', { text: time(p) }))));
        })))),
      h('div', { class: 'band words', id: 'words' }, h('div', { class: 'wrap' }, h('h2', { tabindex: '-1', text: t('words.title') }), h('dl', {}, [1, 2, 3, 4, 5, 6].map(function (n) {
        return h('div', {}, h('dt', { text: t('words.' + n + '.t') }), h('dd', { text: t('words.' + n + '.p') }));
      }))))]);
  }
  function getArt(n) {
    var art = {
      1: [['M13 72V31a25 25 0 0 1 50 0v41z', '#1B2A6B'], ['M18 72V31a20 20 0 0 1 40 0v41z', '#FFD56B'], ['M18 72V31a20 20 0 0 1 15-19.4V72z', '#FF7F72'], ['M28 42a2.5 2.5 0 1 0 .1 0z', '#FFF0B0'], ['M6 70h64v5H6z', '#1B2A6B']],
      2: [['M14 10h48a9 9 0 0 1 9 9v26a9 9 0 0 1-9 9H36L20 69V54h-6a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z', '#fff'], ['M18 23h40v6H18zM18 35h26v6H18z', '#0F6B70']],
      3: [['M13 4h36l14 14v54H13z', '#fff'], ['M13 4h36v8H13z', '#85CED1'], ['M49 4v14h14z', '#CEEBED'], ['M22 25h26v6H22z', '#1B2A6B'], ['M22 39h32v4H22zM22 49h32v4H22zM22 59h18v4H22z', '#458A8F']]
    };
    var s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', '0 0 76 76'); s.setAttribute('aria-hidden', 'true');
    art[n].forEach(function (d) { var p = document.createElementNS(SVG, 'path'); p.setAttribute('d', d[0]); p.setAttribute('fill', d[1]); s.appendChild(p); });
    return s;
  }

  /* The name, always with who powers it. Wording comes from config, so both change in one place. */
  function lockup() {
    return h('a', { class: 'brand', href: '#home' }, use('mark', 'mark'), h('span', {}, h('b', { text: C.brand.name }), C.brand.poweredBy && h('small', { text: t('brand.by', { bank: C.brand.poweredBy }) })));
  }

  function renderFoot() {
    var f = $('#foot'), old = E.daysSince(C.checked), urls = [];
    C.programmes.concat(C.guarantee).forEach(function (p) { p.sources.forEach(function (u) { if (urls.indexOf(u) === -1) urls.push(u); }); });
    var date = new Date(C.checked + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    f.textContent = '';
    f.appendChild(h('div', { class: 'wrap' }, h('p', { class: 'h', lang: 'en', text: L.en['foot.slogan'] }), lockup(),
      !C.brand.approved && h('p', { class: 'note', text: t('brand.note') }),
      old > C.staleAfterDays && h('p', { class: 'stale', text: t('foot.stale', { n: old }) }),
      h('p', { text: t('foot.about') }),
      h('div', { class: 'row-btns' }, h('a', { class: 'btn soft', href: 'tel:' + C.bank.tel }, icon('phone'), t('foot.call') + ' ' + C.bank.telText), out('https://wa.me/' + C.bank.whatsapp, t('foot.wa'), 'btn line'),
        installEvent && h('button', { type: 'button', class: 'btn line', text: t('install'), onclick: function () { installEvent.prompt(); installEvent = null; renderFoot(); } })),
      h('p', { text: t('foot.checked', { date: date }) }),
      h('details', {}, h('summary', { text: t('foot.sources') }), h('ul', {}, urls.map(function (u) { return h('li', {}, out(u, u.replace(/^https?:\/\//, ''))); })))));
  }

  /* ---------- frame ---------- */
  function renderFrame() {
    document.documentElement.lang = L[state.lang]._html;
    Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (el) { el.textContent = t(el.getAttribute('data-t')); });
    $('.top').replaceChild(lockup(), $('.top .brand'));
    var proto = $('#proto'); if (proto) proto.remove();
    if (!C.brand.approved) $('#facts').appendChild(h('li', { id: 'proto', text: t('brand.proto') }));
    var box = $('#langs'); box.textContent = '';
    Object.keys(L).forEach(function (k) {
      box.appendChild(h('button', { type: 'button', 'aria-pressed': String(k === state.lang), text: L[k]._name, onclick: function () { state.lang = k; save(); renderFrame(); route(true); } }));
    });
    renderFoot(); online();
  }
  function online() { var o = $('#offline'); o.textContent = t('offline'); o.hidden = navigator.onLine !== false; }

  var lastView;
  function route(stay) {
    var hash = location.hash.slice(1) || 'home', parts = hash.split('-'), name = parts[0], rest = parts.slice(1).join('-');
    stay = stay === true;
    if (name === 'find') {
      var i = Number(rest) - 1, open = firstOpen(), list = steps();
      if (!(i >= 0)) i = 0;
      if (open !== -1 && i > open) return location.replace('#find-' + (open + 1));
      if (i >= list.length) return location.replace('#match');
      show('quiz', renderQuiz(i), stay);
    } else if (name === 'match' || name === 'ready') {
      if (firstOpen() !== -1) return location.replace('#find-' + (firstOpen() + 1));
      show(name, name === 'match' ? renderMatch(rest) : renderReady(rest), stay);
    } else {
      renderHome(); show('home', $('#view-home'), stay || name === 'loans' || name === 'words');
      if (name === 'loans' || name === 'words') { var el = document.getElementById(name); if (el && !stay) { el.scrollIntoView(); el.querySelector('h2').focus({ preventScroll: true }); } }
    }
  }
  function show(name, view, stay) {
    ['home', 'quiz', 'match', 'ready'].forEach(function (n) { $('#view-' + n).hidden = n !== name; });
    $('#foot').hidden = name === 'quiz';
    if (!stay) {
      window.scrollTo(0, 0);
      var h1 = view.querySelector('h1');
      if (h1 && lastView) h1.focus({ preventScroll: true });
    }
    lastView = name;
  }

  $('#example').addEventListener('click', function () {
    state.example = { answers: JSON.parse(JSON.stringify(C.example.answers)), story: JSON.parse(JSON.stringify(C.example.story)), years: {} };
    state.mode = 'example'; save(); go('match');
  });
  $('#start').addEventListener('click', function () { if (state.mode === 'example') { state.mode = 'mine'; save(); } });

  var installEvent = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvent = e; renderFoot(); });
  window.addEventListener('hashchange', function () { route(); });
  window.addEventListener('online', online);
  window.addEventListener('offline', online);

  renderFrame(); route();

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* works online without it */ }); });
  }
})();
