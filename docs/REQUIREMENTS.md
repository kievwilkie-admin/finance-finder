# Finance Finder Jamaica: requirements

Version 1.2, 2 December 2026. Built for the DBJ challenge at the Claude Community Caribbean Impact Lab.

> **The money exists. Here is your path.**

## 1. The problem

The Development Bank of Jamaica (DBJ) has money for small businesses, but it lends through banks and other lenders. An owner has to find the right programme, find a lender that offers it, and then tell the same story at each counter. Many never hear about the programme meant for them.

## 2. Who it is for

A small business owner in Jamaica, on a phone, possibly on weak signal. The test case is a baker in St Elizabeth who lost a roof and an oven to Hurricane Melissa.

**One workflow, one user, one outcome:** a few questions in; the right programme, the right lender and a ready-to-send page out.

## 3. What it must do

| # | Requirement | Status |
|---|---|---|
| F1 | Ask no more than 7 questions, one per screen. Skip the hurricane question when the owner already said they are recovering from it. | Done |
| F2 | Recommend one programme to start with, and say why it fits | Done |
| F3 | Say why each other programme was ruled out | Done |
| F4 | Show what to check before going (conditions we cannot confirm) | Done |
| F5 | Estimate the monthly payment and total interest, let the owner change the years, and show the maths | Done |
| F6 | Never invent a rate. If DBJ does not publish one, say so and give the question to ask | Done |
| F7 | Explain DBJ's guarantee with figures: what it could cover, what is left, the yearly fee | Done |
| F8 | List named lenders with tap-to-call numbers, plus words to say on the call | Done |
| F9 | Turn the answers into one page: send on WhatsApp, copy, print or save as PDF | Done |
| F10 | Document checklist that remembers what is ready and says how to get the rest | Done |
| F11 | Export the request in an open format (JSON) that a lender's system could read | Done |
| F12 | English and Patwa throughout. The page for the lender stays in English | Done. Patwa needs a fluent reviewer |
| F13 | Made-up example business for demos, clearly labelled | Done |
| F14 | Delete everything from the phone in two taps | Done |

## 4. How well it must do it

| # | Requirement | Status |
|---|---|---|
| N1 | Phone first. No sideways scrolling from 320px to desktop | Tested at 320, 360, 390, 768, 920 and 1280px in both languages |
| N2 | Works with no signal after the first visit | Tested with the server switched off |
| N3 | Light: under 100KB to download, before fonts | Met (about 37KB compressed) |
| N4 | Private: no account, no tracking, no answers sent to us | Met. Fonts come from Google, so Google sees a font request |
| N5 | Same answers always give the same result. Rules, not AI | Met |
| N6 | Easy to read and tap: large text, 44px main buttons, keyboard use | Text contrast measured: lowest 5.5 against a minimum of 4.5. No formal accessibility audit yet |
| N7 | Programme rules are settings, not code, so another country can plug in its own | Met: `config/jamaica.js` |
| N8 | Nothing to install, build or license | Met |
| N9 | Bright, airy and hopeful on every screen, in sunlight and on phones set to dark mode | Met: Pantone Aqua Splash and its lighter tones. See [brand guide](BRAND.md) |
| N10 | Show the name as "Finance Finder Jamaica, Powered by Development Bank of Jamaica Limited" | Built. Marked as a prototype until DBJ approves the wording |

## 5. The rules it follows

| Programme | Shown when | Up to | Rate | Years |
|---|---|---|---|---|
| M5 Business Recovery | Affected by Melissa, already trading, and needs recovery, equipment, cash or crops | J$50m | 8% | 10 |
| M5 Energy Loan | Needs solar, backup or efficient equipment | J$50m | 8% | 10 |
| ORBIT Loan | Farming, food, manufacturing, health or creative, and needs equipment, growth or energy saving | J$30m | 8% | 10 |
| AgriBiz Loan | Farmer, or needs crops or livestock | J$40m | Not published | 10 |
| Tool Loan | Needs tools or equipment | J$500,000 | 9% at most | 2 |
| DBJ/MOF SME Loan | Needs equipment, growth, energy or recovery | J$30m | Not published | 10 |
| DBJ loan through your bank | Nothing else fits, or as a second option | Lender decides | Lender decides | Lender decides |

When several fit, the most specific programme for the need comes first. The order is our judgement and sits in `rank` in the settings file. **DBJ should confirm it.**

**Payment:** level monthly payment on a reducing balance. J$3,000,000 at 8% over 10 years = J$36,398 a month, J$1,367,793 total interest.

**Guarantee (Credit Enhancement Facility):** we take the lower of the programme's cover and the facility's own limit, so we never overstate it. J$3,000,000 M5 loan × 80% = J$2,400,000 covered, J$600,000 left to secure, 2% yearly fee = J$48,000 plus GCT.

**Affordability note:** a warning shows when the payment is over 25% of monthly sales. That figure is our assumption, not a DBJ rule.

## 6. What it must not do

- Decide, score or predict who gets a loan. A person at the lender does that.
- Take an application or contact a lender for the user.
- Present itself as an approved DBJ service before DBJ agrees in writing. The prototype notice stays until then.
- Put DBJ's name on the page sent to lenders in a way that suggests DBJ has checked the applicant.

## 7. Questions for DBJ

Public sources disagree on these points. The app takes the cautious reading or tells the user to ask.

1. **M5 rate:** DBJ's M5 page says "8% fixed" in one place and "fixed for 3 year" in another. We show 3 years.
2. **M5 guarantee:** up to 80% in the features, 80–90% in the FAQ. We use 80%.
3. **Energy Audit Grant:** J$500,000 and J$200,000 on the same page. We show both.
4. **Size of a small business:** the homepage says sales up to J$150m, the Loans and CEF pages say J$425m. We use J$425m.
5. **M5 lenders:** the homepage says 6 partners. JIS and DBJ releases name 9. DBJ's logo strip includes Cornerstone and leaves out JMMB and Barita. We list the 9.
6. **ORBIT:** the press called it "collateral-free". DBJ's page offers a guarantee of up to 90%. We do not say collateral-free.
7. **AgriBiz and Tool Loan lenders:** the latest lists we found are from 2022 and 2024. Who is active now?

## 8. Needed to run it

- **Users:** any current phone or computer browser.
- **Hosting:** any static web host with HTTPS. No server, database or keys.
- **Upkeep:** one person re-reads the source pages at least every 60 days and updates `checked` in the settings file. After 60 days the app warns users by itself.

## 9. Before public launch

- [ ] DBJ approves the "Powered by" wording in writing. Then set `approved: true` in `config/jamaica.js`
- [ ] DBJ confirms section 7 and the programme order
- [ ] Fluent speaker reviews the Patwa
- [ ] Five real owners try it on their own phones, at least two outside Kingston
- [ ] Call every lender number once
- [ ] Choose an open-source licence and add it to the repo
