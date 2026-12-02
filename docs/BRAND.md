# Brand guide

**Idea: a Jamaican morning.** The sun is coming up, the path is laid, the door is open. Each answer lays one slab and lifts the sun. It should feel bright, airy and hopeful, never like a bank form.

## Name

> **Finance Finder Jamaica**
> Powered by Development Bank of Jamaica Limited

- Always both lines together, the second line smaller, in plain text.
- Do not use DBJ's logo unless DBJ supplies it.
- **DBJ has not yet approved this wording.** Until it does, the app shows "Prototype for DBJ to review" on the home screen and a note in the footer. When DBJ agrees in writing, set `approved: true` in `config/jamaica.js` and both disappear.
- The one-page request that goes to lenders does not carry the "Powered by" line. A lender could read it as DBJ having checked the applicant.

**Tagline:** The money exists. Here is your path.
**Shop sign and footer:** Good ideas deserve room to grow.
Neither line is translated.

## Logo

A doorway with the sun rising inside it and a path leading in: `icons/mark.svg`. Keep clear space around it equal to the width of the path at its base. Smallest size 24px. Do not recolour it, tilt it or put it on a dark background.

## Colour

One colour in lighter steps: **Pantone 14-4812 TCX Aqua Splash**. Each lighter tone is the same colour mixed with white.

| Name | Code | Use |
|---|---|---|
| **Aqua Splash** | `#85CED1` | Main buttons, progress, the key figure, the shop |
| Aqua 60 | `#B6E2E3` | First card, second figure, nearer hills |
| Aqua 40 | `#CEEBED` | Top of every screen, the answer you picked, thin lines |
| Aqua 25 | `#E1F3F4` | Amount buttons, speech bubble, guarantee panel |
| Aqua 12 | `#F0F9F9` | Large calm panels |
| White | `#FFFFFF` | Main background |
| Deep aqua | `#0F6B70` | Ticks, small labels, link lines |
| Edge aqua | `#458A8F` | Borders of buttons and boxes |
| Navy | `#1B2A6B` | All words and the logo outline. Never black. Chosen to sit well beside DBJ's own navy |

**Pictures and logo only:** soft sun `#FFD56B` for the sun, coral `#FF7F72` for the door. Never use them for buttons, panels or text.

There is no dark version. The app stays bright on every phone, which also helps in sunlight.

**Screen and print:** `#85CED1` is the screen value given by colour references. Pantone's own page names the colour but did not show us a screen code. For print, give the printer the Pantone number, not the screen code.

**Readability** (4.5 is the accessibility minimum for text): navy on white 13.2, navy on Aqua Splash 7.4, navy on Aqua 40 10.5, small grey-blue text 5.6 to 7.1, deep aqua on Aqua 25 5.5. White text on Aqua Splash fails, so never use it.

## Type

- **Gabarito** for headings and big numbers. Round and open, like hand-painted lettering without the weight.
- **Hanken Grotesk** for reading. 17px on phones, never under 13px.

## Voice

Talk like a helpful neighbour who knows the bank. Short words, one idea per sentence, no promises. Say "could" for estimates. Say "a person at the lender decides".

## Where it lives in the code

Colours and fonts: the top of `styles.css`. Names: `brand` in `config/jamaica.js`. Logo: `index.html` (`#mark`) and `icons/`. Change them there and every screen follows.
