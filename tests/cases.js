/*
 * Checks for the matching rules, loan maths and settings. No install needed:
 * open tests/index.html in a browser, or on a Mac run tests/run.sh
 */
(function (root) {
  var C = root.FF_CONFIG, E = root.FFEngine, L = root.FF_LANG, out = [];
  function ok(name, pass, got) { out.push({ name: name, pass: !!pass, got: got }); }
  function ans(o) { var a = { need: 'equipment', sector: 'retail', melissa: 'no', amount: 2000000, age: 'over2', collateral: 'no', papers: [] }; for (var k in o) a[k] = o[k]; return a; }
  function best(o) { return E.match(C, ans(o)).best.programme.id; }
  function ids(list) { return list.map(function (x) { return x.programme.id; }); }
  function near(a, b) { return Math.abs(a - b) < 0.01; }

  /* Who gets what */
  ok('Baker hit by Melissa gets M5 Recovery', best({ need: 'recover', sector: 'food', melissa: 'yes', amount: 3000000 }) === 'm5-recovery');
  ok('Same baker, not hit, buying an oven gets ORBIT', best({ sector: 'food', amount: 3000000 }) === 'orbit');
  ok('Mason needing J$400,000 of tools gets the Tool Loan', best({ sector: 'trade', amount: 400000 }) === 'tool');
  ok('Tool Loan stops at exactly J$500,000', best({ sector: 'trade', amount: 500000 }) === 'tool' && best({ sector: 'trade', amount: 500001 }) !== 'tool');
  ok('Solar for a shop gets M5 Energy', best({ need: 'energy' }) === 'm5-energy');
  ok('Farmer planting crops gets AgriBiz', best({ need: 'crops', sector: 'farming' }) === 'agribiz');
  ok('Farmer hit by Melissa planting crops gets M5 Recovery', best({ need: 'crops', sector: 'farming', melissa: 'yes' }) === 'm5-recovery');
  ok('Film studio expanding gets ORBIT', best({ need: 'expand', sector: 'creative' }) === 'orbit');
  ok('Shop expanding is not offered ORBIT', ids(E.match(C, ans({ need: 'expand', sector: 'retail' })).others).indexOf('orbit') === -1);
  ok('Shop needing stock, not hit, goes to its own bank', best({ need: 'cash' }) === 'general');
  ok('J$60 million is above every programme, goes to own bank', best({ need: 'recover', melissa: 'yes', amount: 60000000 }) === 'general');
  ok('M5 Recovery never shown without Melissa damage', ['recover', 'equipment', 'cash', 'crops', 'expand', 'energy'].every(function (n) { var r = E.match(C, ans({ need: n, melissa: 'no' })); return ids([r.best].concat(r.others)).indexOf('m5-recovery') === -1; }));
  ok('A business that has not started is not sent to M5 Recovery', best({ need: 'equipment', melissa: 'yes', age: 'idea' }) !== 'm5-recovery');

  /* Every possible set of answers gets an answer, and nothing over its limit */
  var n = 0, bad = [];
  ['recover', 'equipment', 'energy', 'expand', 'cash', 'crops'].forEach(function (need) {
    ['farming', 'food', 'manufacturing', 'health', 'creative', 'tourism', 'retail', 'transport', 'trade', 'other'].forEach(function (sector) {
      ['yes', 'no'].forEach(function (melissa) {
        [1000, 500000, 500001, 5000000, 30000000, 30000001, 40000001, 50000001, 900000000].forEach(function (amount) {
          ['idea', 'under1', '1to2', 'over2'].forEach(function (age) {
            n++;
            var a = ans({ need: need, sector: sector, melissa: melissa, amount: amount, age: age }), r = E.match(C, a);
            if (!r.best) bad.push('none');
            [r.best].concat(r.others).forEach(function (x) { if (x.programme.max && amount > x.programme.max) bad.push(x.programme.id); });
            r.ruledOut.forEach(function (x) { if (!x.fails.length) bad.push('no reason'); });
            var g = E.guarantee(C, r.best.programme, a);
            if (g && (g.covered > amount || g.covered < 0 || !near(g.covered + g.left, amount))) bad.push('guarantee');
          });
        });
      });
    });
  });
  ok(n + ' combinations: always an answer, never over a limit, always a reason', bad.length === 0, bad.slice(0, 5));

  /* Maths, against figures worked out separately */
  var r = E.repayment(3000000, 8, 10);
  ok('J$3m at 8% over 10 years is J$36,398.28 a month', near(r.monthly, 36398.28), r.monthly);
  ok('Interest on that is J$1,367,793.40', near(r.interest, 1367793.40), r.interest);
  ok('J$500,000 at 9% over 2 years is J$22,842.37 a month', near(E.repayment(500000, 9, 2).monthly, 22842.37), E.repayment(500000, 9, 2).monthly);
  ok('0% splits evenly', near(E.repayment(1200, 0, 1).monthly, 100));
  ok('No published rate means no estimate', E.repayment(1000000, null, 5) === null);
  var m5 = C.programmes[0], g = E.guarantee(C, m5, ans({ amount: 3000000 }));
  ok('Guarantee on J$3m M5 loan: J$2.4m covered, J$600,000 left, J$48,000 fee', g.covered === 2400000 && g.left === 600000 && g.fee === 48000, g);
  ok('Start-up guarantee stops at J$5m', E.guarantee(C, m5, ans({ amount: 20000000, age: '1to2' })).covered === 5000000);
  ok('General guarantee stops at J$30m', E.guarantee(C, m5, ans({ amount: 50000000 })).covered === 30000000);
  ok('No guarantee shown for a business under 1 year', E.guarantee(C, m5, ans({ age: 'under1' })) === null);

  /* Brand */
  ok('Name and powered-by line are as agreed', C.brand.name === 'Finance Finder Jamaica' && C.brand.poweredBy === 'Development Bank of Jamaica Limited');
  ok('Text under the tagline does not repeat the old line', !/build yours/.test(L.en['home.sub']) && !/build fi yu own/.test(L.jam['home.sub']));
  ok('Prototype wording exists in both languages', ['brand.by', 'brand.proto', 'brand.note'].every(function (k) { return L.en[k] && L.jam[k]; }));

  /* Settings are complete */
  ok('Every lender used exists', C.programmes.every(function (p) { return p.lenders.every(function (l) { return C.lenders[l]; }); }));
  ok('Every programme has a source and a plain description', C.programmes.every(function (p) { return p.sources.length && p.plain.en && p.plain.jam && /^https:/.test(p.url); }));
  ok('Exactly one fallback', C.programmes.filter(function (p) { return p.fallback; }).length === 1);
  ok('Patwa has no stray keys', Object.keys(L.jam).every(function (k) { return k in L.en; }));
  ok('Patwa keeps the same {blanks} as English', Object.keys(L.jam).every(function (k) { var f = function (s) { return (s.match(/\{\w+\}/g) || []).sort().join(); }; return f(L.jam[k]) === f(L.en[k]); }));
  ok('Documents: security papers asked for only with collateral', E.documents(C, ans({ collateral: 'yes' })).length === E.documents(C, ans({ collateral: 'no' })).length + 1);

  root.FF_RESULTS = out;
})(typeof window !== 'undefined' ? window : this);
