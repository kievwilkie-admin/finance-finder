/*
 * Matching rules and loan maths. No page code, no network, no AI.
 * Same answers always give the same result, and every result says why.
 */
(function (root) {
  'use strict';

  function ruleFails(match, answers) {
    var fails = [];
    Object.keys(match || {}).forEach(function (field) {
      if (field === 'any') return;
      if (match[field].indexOf(answers[field]) === -1) fails.push(field);
    });
    if (match && match.any) {
      var ok = match.any.some(function (m) { return ruleFails(m, answers).length === 0; });
      if (!ok) fails.push('sector');
    }
    return fails;
  }

  /* Which fields did this programme actually test and pass? Used for "why this fits". */
  function rulePasses(match, answers) {
    var passes = [];
    Object.keys(match || {}).forEach(function (field) {
      if (field !== 'any' && match[field].indexOf(answers[field]) !== -1) passes.push(field);
    });
    ((match && match.any) || []).forEach(function (m) {
      Object.keys(m).forEach(function (f) {
        if (m[f].indexOf(answers[f]) !== -1 && passes.indexOf(f) === -1) passes.push(f);
      });
    });
    return passes;
  }

  function check(programme, answers) {
    var fails = ruleFails(programme.match, answers);
    if (programme.max && answers.amount > programme.max) fails.push('amount');
    var passes = rulePasses(programme.match, answers);
    if (programme.max && answers.amount <= programme.max) passes.push('amount');
    return {
      programme: programme,
      fits: fails.length === 0,
      fails: fails,
      passes: passes,
      score: (programme.rank && programme.rank[answers.need]) || 0
    };
  }

  function match(config, answers) {
    var all = config.programmes.map(function (p) { return check(p, answers); });
    var fits = all.filter(function (r) { return r.fits && !r.programme.fallback; })
      .sort(function (a, b) { return b.score - a.score; });
    var fallback = all.filter(function (r) { return r.programme.fallback; });
    return {
      best: fits[0] || fallback[0] || null,
      others: fits.length ? fits.slice(1).concat(fallback) : [],
      ruledOut: all.filter(function (r) { return !r.fits && !r.programme.fallback; }),
      extras: (config.extras || []).filter(function (x) { return ruleFails(x.match, answers).length === 0; })
    };
  }

  /* Level monthly payment on a reducing balance. */
  function repayment(amount, ratePercent, years) {
    var n = Math.round(years * 12);
    if (!(amount > 0) || !(n > 0) || ratePercent == null) return null;
    var r = ratePercent / 100 / 12;
    var monthly = r === 0 ? amount / n : amount * r / (1 - Math.pow(1 + r, -n));
    return { monthly: monthly, months: n, total: monthly * n, interest: monthly * n - amount, monthlyRate: r };
  }

  /* How much of the loan DBJ's guarantee could stand behind. Takes the lower of the
     programme's cover and the guarantee tier's cover, so it never overstates. */
  function guarantee(config, programme, answers) {
    var g = config.guarantee;
    if (!g || !programme || !programme.cover || !(answers.amount > 0)) return null;
    var tier = g.tiers.filter(function (t) {
      return t.age.indexOf(answers.age) !== -1 && (!t.loanMax || answers.amount <= t.loanMax);
    })[0];
    if (!tier) return null;
    var percent = Math.min(programme.cover, tier.cover);
    var covered = Math.min(answers.amount * percent / 100, tier.cap);
    return { tier: tier.id, percent: percent, covered: covered, left: answers.amount - covered, fee: covered * g.feePercent / 100 };
  }

  function documents(config, answers) {
    var have = answers.papers || [];
    return config.documents.filter(function (d) {
      return !d.collateral || d.collateral.indexOf(answers.collateral) !== -1;
    }).map(function (d) { return { doc: d, have: have.indexOf(d.id) !== -1 }; });
  }

  function daysSince(isoDate, now) {
    return Math.floor(((now || new Date()) - new Date(isoDate + 'T00:00:00')) / 86400000);
  }

  root.FFEngine = { match: match, repayment: repayment, guarantee: guarantee, documents: documents, daysSince: daysSince };
})(typeof window !== 'undefined' ? window : this);
