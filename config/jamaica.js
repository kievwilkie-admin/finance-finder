/*
 * Jamaica settings: programmes, lenders and documents.
 *
 * This file is data only. To update a limit or add a lender, change it here.
 * To launch in another country, copy this file, change the contents, and load
 * it in index.html instead. No app code needs to change.
 *
 * Text is { en, jam }. If "jam" is missing, the app shows English.
 * Every programme lists its source pages. Update "checked" when you re-read them.
 */
window.FF_CONFIG = {
  /*
   * Brand. "Powered by" names a real bank, so the app says it is a prototype
   * until DBJ agrees in writing. Set approved to true on that day, not before.
   */
  brand: { name: 'Finance Finder Jamaica', poweredBy: 'Development Bank of Jamaica Limited', approved: false },

  country: 'Jamaica',
  currency: 'J$',
  currencyCode: 'JMD',
  locale: 'en-JM',
  checked: '2026-12-02',
  staleAfterDays: 60,

  bank: {
    name: 'Development Bank of Jamaica',
    short: 'DBJ',
    tel: '+18769294000',
    telText: '(876) 929-4000',
    whatsapp: '18763713830',
    whatsappText: '(876) 371-3830',
    email: 'info@dbankjm.com',
    address: '11 Oxford Road, Kingston 5',
    url: 'https://dbankjm.com/',
    contactUrl: 'https://dbankjm.com/contact-us-3/',
    applyUrl: 'https://dbankjm.com/how-to-apply/'
  },

  /* Sales ceiling DBJ uses for a micro, small or medium business. */
  smallBusinessSales: 425000000,

  regions: ['Clarendon', 'Hanover', 'Kingston', 'Manchester', 'Portland', 'St Andrew', 'St Ann', 'St Catherine',
    'St Elizabeth', 'St James', 'St Mary', 'St Thomas', 'Trelawny', 'Westmoreland'],

  programmes: [
    {
      id: 'm5-recovery',
      name: 'M5 Business Recovery',
      plain: {
        en: 'A lower-cost loan to get back on your feet after Hurricane Melissa: repairs, stock, wages, or easing a loan you already have.',
        jam: 'A loan wid lower interest fi help yu get back pon yu foot afta Melissa: repairs, stock, wages, or fi ease up a loan yu have aready.'
      },
      max: 50000000, rate: 8, years: 10, cover: 80,
      rateNote: { en: 'DBJ’s page says the 8% is fixed for the first 3 years.', jam: 'DBJ page seh di 8% fix fi di first 3 years.' },
      match: { melissa: ['yes'], need: ['recover', 'equipment', 'cash', 'crops'], age: ['under1', '1to2', 'over2'] },
      rank: { recover: 100, equipment: 90, cash: 95, crops: 95 },
      checks: [
        { en: 'You can show how Melissa affected you. Photos, quotes and invoices help.', jam: 'Yu can show how Melissa lick yu. Photo, quote an invoice wi help.' },
        { en: 'You have a good credit history.', jam: 'Yu credit history good.' }
      ],
      lenders: ['jn', 'ncb', 'sagicor', 'fgb', 'jmmb', 'vm', 'exim', 'barita', 'vmil'],
      url: 'https://dbankjm.com/m5-recovery/',
      sources: ['https://dbankjm.com/m5-recovery/', 'https://jis.gov.jm/five-new-afis-join-dbjs-m5-recovery-programme/', 'https://dbankjm.com/pres/']
    },
    {
      id: 'm5-energy',
      name: 'M5 Energy Loan',
      plain: {
        en: 'A loan for solar, batteries, backup power or equipment that uses less current.',
        jam: 'A loan fi solar, battery, backup power or equipment weh use less current.'
      },
      max: 50000000, rate: 8, years: 10, cover: 90,
      match: { need: ['energy'] },
      rank: { energy: 100 },
      checks: [
        { en: 'The money goes into clean energy or saving energy.', jam: 'Di money haffi go inna clean energy or fi save energy.' }
      ],
      direct: {
        en: 'You can start on DBJ’s website: fill in their request form and a representative or business banker will contact you.',
        jam: 'Yu can start pon DBJ website: full out di request form an smaddy wi contact yu.'
      },
      lenders: [],
      url: 'https://dbankjm.com/dbj-energy-loan/',
      sources: ['https://dbankjm.com/dbj-energy-loan/']
    },
    {
      id: 'orbit',
      name: 'ORBIT Loan',
      plain: {
        en: 'A loan to buy equipment and produce more, for makers, farmers, food processors, health and creative businesses.',
        jam: 'A loan fi buy equipment an produce more, fi people weh mek tings, farm, process food, an fi health an creative business.'
      },
      max: 30000000, rate: 8, years: 10, cover: 90,
      rateNote: { en: 'Fixed for five years. You may get up to 12 months before you start paying back the loan itself.', jam: 'Fix fi five years. Yu might get up to 12 months before yu start pay back di loan itself.' },
      match: { sector: ['farming', 'food', 'manufacturing', 'health', 'creative'], need: ['equipment', 'expand', 'energy'] },
      rank: { equipment: 85, expand: 95, energy: 60 },
      checks: [
        { en: 'At least 60% of the loan goes on equipment or machinery.', jam: 'At least 60% a di loan haffi go pon equipment or machine.' },
        { en: 'Your yearly sales are under J$425 million.', jam: 'Yu sales fi di year under J$425 million.' },
        { en: 'Your business can grow or reach new markets.', jam: 'Yu business can grow or reach new market.' }
      ],
      lenders: ['jn', 'jmmb', 'fgb', 'ncb'],
      url: 'https://dbankjm.com/orbit/',
      sources: ['https://dbankjm.com/orbit/', 'https://jis.gov.jm/dbj-unveils-2b-orbit-loan-facility-to-boost-msmes-in-key-growth-sectors/']
    },
    {
      id: 'agribiz',
      name: 'AgriBiz Loan',
      plain: {
        en: 'A loan for farmers and farm businesses, with training and help to get your records ready.',
        jam: 'A loan fi farmer an farm business, wid training an help fi get yu records ready.'
      },
      max: 40000000, rate: null, years: 10, cover: 90,
      rateNote: { en: 'DBJ does not publish the current rate. Ask the lender.', jam: 'DBJ nuh publish di rate right now. Ask di lender.' },
      match: { any: [{ sector: ['farming'] }, { need: ['crops'] }] },
      rank: { crops: 92, equipment: 75, expand: 80, cash: 78, recover: 72, energy: 40 },
      checks: [
        { en: 'You are registered as a farmer with RADA, or your business is registered.', jam: 'Yu register as a farmer wid RADA, or yu business register.' }
      ],
      lenders: ['jn', 'ncb', 'sagicor', 'fgb', 'jmmb'],
      lendersNote: { en: 'Named when AgriBiz launched in 2022. Call first to confirm they still offer it.', jam: 'Dem name dem yah when AgriBiz launch inna 2022. Call first fi mek sure dem still offer it.' },
      url: 'https://dbankjm.com/the-dbj-agribiz-programme/',
      sources: ['https://dbankjm.com/', 'https://dbankjm.com/loan-products/', 'https://jis.gov.jm/dbj-launches-1-billion-loan-programme-for-agriculture-sector/']
    },
    {
      id: 'tool',
      name: 'Tool Loan',
      plain: {
        en: 'A small loan for tradespeople to buy tools: masons, plumbers, electricians, hairdressers, farmers, fisherfolk and more.',
        jam: 'A small loan fi tradespeople buy tools: mason, plumber, electrician, hairdresser, farmer, fisherman an more.'
      },
      max: 500000, rate: 9, years: 2, cover: null,
      rateNote: { en: '9% is the most a lender may charge, as announced in 2024.', jam: '9% a di most weh di lender can charge, as dem announce inna 2024.' },
      match: { need: ['equipment'] },
      rank: { equipment: 98 },
      checks: [
        { en: 'The money is for tools or equipment you use in your trade.', jam: 'Di money a fi tools or equipment weh yu use inna yu trade.' }
      ],
      lenders: ['exim', 'jn', 'lasco'],
      lendersNote: { en: 'Named in September 2024, along with Bull Investments and Regions Financial Services. Call first to confirm.', jam: 'Dem name dem yah inna September 2024, wid Bull Investments an Regions Financial Services. Call first fi mek sure.' },
      url: 'https://dbankjm.com/',
      sources: ['https://dbankjm.com/', 'https://jis.gov.jm/govt-empowering-tradespersons-through-dbj-tool-loan-programme/']
    },
    {
      id: 'sme',
      name: 'DBJ/MOF SME Loan',
      plain: {
        en: 'A general loan for small businesses putting money into equipment, buildings or a project.',
        jam: 'A general loan fi small business weh a put money inna equipment, building or project.'
      },
      max: 30000000, rate: null, years: 10, cover: 90,
      rateNote: { en: 'DBJ does not publish the rate. Ask the lender. You may get up to 2 years before you start paying back the loan itself.', jam: 'DBJ nuh publish di rate. Ask di lender. Yu might get up to 2 years before yu start pay back di loan itself.' },
      match: { need: ['equipment', 'expand', 'energy', 'recover'] },
      rank: { equipment: 50, expand: 60, energy: 45, recover: 40 },
      checks: [
        { en: 'The money goes into something lasting, such as equipment or a building.', jam: 'Di money go inna supmn weh a go last, like equipment or building.' }
      ],
      lenders: [],
      url: 'https://dbankjm.com/loan-products/',
      sources: ['https://dbankjm.com/loan-products/']
    },
    {
      id: 'general',
      name: 'DBJ loan through your bank',
      fallback: true,
      plain: {
        en: 'DBJ money also reaches businesses through ordinary loans at approved banks, credit unions and microfinance lenders. DBJ can fund up to 90% of a small business project.',
        jam: 'DBJ money also reach business chuu regular loan a approved bank, credit union an microfinance. DBJ can fund up to 90% a one small business project.'
      },
      max: null, rate: null, years: null, cover: 90,
      rateNote: { en: 'The lender sets the amount, rate and time to repay.', jam: 'Di lender set di amount, rate an how long yu have fi pay back.' },
      match: {},
      rank: {},
      checks: [
        { en: 'DBJ does not fund overdrafts, buying a business, or building to rent or lease.', jam: 'DBJ nuh fund overdraft, fi buy a business, or fi build place fi rent or lease.' }
      ],
      lenders: ['jn', 'ncb', 'sagicor', 'fgb', 'jmmb', 'vm', 'exim'],
      url: 'https://dbankjm.com/loans/',
      sources: ['https://dbankjm.com/loans/', 'https://dbankjm.com/how-to-apply/']
    }
  ],

  /* DBJ's Credit Enhancement Facility: a part-guarantee, not a loan. */
  guarantee: {
    name: 'Credit Enhancement Facility',
    short: 'CEF',
    feePercent: 2,
    tiers: [
      { id: 'startup', age: ['1to2'], cover: 80, cap: 5000000 },
      { id: 'small', age: ['over2'], loanMax: 10000000, cover: 90, cap: 10000000 },
      { id: 'general', age: ['over2'], cover: 80, cap: 30000000 }
    ],
    url: 'https://dbankjm.com/cef/',
    sources: ['https://dbankjm.com/cef/']
  },

  extras: [
    {
      id: 'audit', match: { need: ['energy'] },
      name: { en: 'Energy Audit Grant', jam: 'Energy Audit Grant' },
      text: {
        en: 'DBJ helps pay for an expert to check how your business uses energy. Its own page gives two amounts, J$200,000 and J$500,000, so ask which applies now.',
        jam: 'DBJ help pay fi a expert check how yu business use energy. Fi dem page gi two amount, J$200,000 an J$500,000, so ask which one a run now.'
      },
      url: 'https://dbankjm.com/energy-audit-grant-programme/'
    },
    {
      id: 'jbdc', match: { age: ['idea', 'under1'] },
      name: { en: 'Jamaica Business Development Corporation', jam: 'Jamaica Business Development Corporation' },
      text: {
        en: 'Just starting? This government agency helps you register, plan and get ready for a loan. Call (876) 928-5161.',
        jam: 'Jus a start? Dis government agency help yu register, plan an get ready fi a loan. Call (876) 928-5161.'
      },
      url: 'https://www.jbdc.net/'
    }
  ],

  lenders: {
    jn: { name: 'JN Bank', tel: '8889914065', telText: '888-991-4065', url: 'https://www.jnbank.com/contact/' },
    ncb: { name: 'National Commercial Bank (NCB)', tel: '8886223477', telText: '888-622-3477', url: 'https://www.jncb.com/support/contact-us/' },
    sagicor: { name: 'Sagicor Bank', url: 'https://www.sagicor.com/en-jm/contact-us' },
    fgb: { name: 'First Global Bank', tel: '8882255342', telText: '888-225-5342', url: 'https://firstglobal-bank.com/contact-us/' },
    jmmb: { name: 'JMMB Bank', tel: '8769985662', telText: '(876) 998-5662', url: 'https://jm.jmmb.com/jmmb-group-contact-us' },
    vm: { name: 'VM Building Society', tel: '8889378627', telText: '888-937-8627', url: 'https://myvmgroup.com/contact-us/' },
    vmil: { name: 'VM Investments', tel: '8889378627', telText: '888-937-8627', url: 'https://myvmgroup.com/contact-us/' },
    exim: { name: 'EXIM Bank Jamaica', tel: '8766301400', telText: '(876) 630-1400', url: 'https://eximbankja.com/contact-us/' },
    barita: { name: 'Barita Merchant Bank', tel: '8769262681', telText: '(876) 926-2681', url: 'https://www.barita.com/' },
    lasco: { name: 'LASCO Microfinance', tel: '8769481224', telText: '(876) 948-1224', url: 'https://www.lascojamaica.com/financial/loans/' }
  },

  /* What lenders usually ask for, from DBJ's "How to apply" and M5 pages. */
  documents: [
    {
      id: 'id', ask: true,
      name: { en: 'ID and TRN', jam: 'ID an TRN' },
      how: { en: 'Driver’s licence, passport or voter’s ID, plus your Taxpayer Registration Number.', jam: 'Driver’s licence, passport or voter’s ID, plus yu Taxpayer Registration Number.' }
    },
    {
      id: 'reg', ask: true,
      name: { en: 'Business registration or RADA farmer number', jam: 'Business registration or RADA farmer number' },
      how: { en: 'Register a business at the Companies Office of Jamaica. Farmers register with RADA: call 888-ASK-RADA.', jam: 'Register business a di Companies Office of Jamaica. Farmer register wid RADA: call 888-ASK-RADA.' }
    },
    {
      id: 'tcc', ask: true,
      name: { en: 'Tax compliance letter', jam: 'Tax compliance letter' },
      how: { en: 'Proof from Tax Administration Jamaica that your taxes are up to date. Call 888-TAX-HELP.', jam: 'Proof from Tax Administration Jamaica seh yu tax dem up to date. Call 888-TAX-HELP.' }
    },
    {
      id: 'bank', ask: true,
      name: { en: 'Bank statements or sales records', jam: 'Bank statement or sales records' },
      how: { en: 'DBJ’s own tip: pass all your income through your business bank account, so the lender can check it.', jam: 'DBJ own tip: run all yu money chuu yu business bank account, so di lender can check it.' }
    },
    {
      id: 'quote', ask: true,
      name: { en: 'Quotes, invoices or photos', jam: 'Quote, invoice or photo' },
      how: { en: 'A written price for what you want to buy or fix. For Melissa damage, add photos.', jam: 'A price pon paper fi weh yu waan buy or fix. If a Melissa damage, add photo.' }
    },
    {
      id: 'cash',
      name: { en: 'Cash flow projection', jam: 'Cash flow projection' },
      how: { en: 'A simple month-by-month list of money you expect in and out. The lender may ask for a business plan too.', jam: 'A simple month-by-month list a di money yu expect fi come in an go out. Di lender might ask fi a business plan too.' }
    },
    {
      id: 'security', collateral: ['yes'],
      name: { en: 'Papers for what you are putting up', jam: 'Papers fi weh yu a put up' },
      how: { en: 'Land title, vehicle title, insurance policy or savings.', jam: 'Land title, vehicle title, insurance policy or savings.' }
    }
  ],

  /* Made-up business for demos. Not a real person. */
  example: {
    answers: { need: 'recover', sector: 'food', melissa: 'yes', amount: 3000000, age: 'over2', collateral: 'no', papers: ['id', 'reg', 'bank'] },
    story: {
      business: 'Miss Pearl’s Bakery', owner: 'Pearl Example', phone: '(876) 555-0142', region: 'St Elizabeth',
      does: 'Bake bread, bulla and buns for shops and schools around Santa Cruz. Three workers.',
      why: 'Hurricane Melissa took the roof and the biggest oven. We need to fix the roof, replace the oven and restock flour.',
      sales: 650000
    }
  }
};
