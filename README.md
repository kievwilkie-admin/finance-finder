# Finance Finder Jamaica

Powered by Development Bank of Jamaica Limited

> Prototype for DBJ to review. DBJ has not yet approved this app or its name.

**The money exists. Here is your path.**

A phone-first guide to Development Bank of Jamaica (DBJ) financing. An owner answers a few quick questions and leaves with the right programme, lenders to call, and a one-page request to send on WhatsApp or print.

- English and Patwa
- Works with no signal after the first visit, and can be saved to the home screen
- No sign-up, no tracking. Answers stay on the phone
- Fixed rules, not AI. Every result says why, and a person at the lender makes the decision

## Try it

Open `index.html` in a browser. To test offline use and saving to a phone, serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. There is nothing to install or build.

## Deployment

The GitHub Actions workflow copies the app to `/var/www/html/finance-finder` over SSH on pushes to `main`. It can also be started manually from the Actions tab. It follows the SCP deployment used by `entrarit-web`; no build or Node.js installation is needed.

**It copies only the files listed on the `source:` line of `.github/workflows/deploy.yml`.** If you add a file the app needs, add it there and to the list in `sw.js`, or the live site will break.

Configure these Actions secrets in this repository (secrets in another repository are not shared automatically):

- `SSH_HOST`: the deployment server hostname or IP address.
- `SSH_USERNAME`: the SSH account with permission to write to `/var/www/html/finance-finder`.
- `SSH_KEY`: the account's private SSH key.
- `SSH_PORT`: optional SSH port; defaults to 22.

Create the destination directory and give the SSH account write access before deploying. Configure the web server to serve that directory; the application uses relative asset paths and can be served under `/finance-finder/`. The deployment overwrites the application files but does not remove other files in the destination.

Serve it over HTTPS. Without it the app still works, but not offline, and it cannot be saved to a phone properly.

## What is where

| File | What it holds |
|---|---|
| `config/jamaica.js` | Programmes, limits, lenders, documents, sources. **Edit this to update facts** |
| `lang/en.js`, `lang/patwa.js` | All wording |
| `engine.js` | Matching rules, payment and guarantee maths |
| `app.js`, `index.html`, `styles.css` | Screens and design. Brand colours are at the top of `styles.css` |
| `sw.js` | Offline copy. Change `VERSION` whenever you change a file |
| `tests/` | Open `tests/index.html`, or run `tests/run.sh` on a Mac |
| `docs/` | [Requirements](docs/REQUIREMENTS.md), [roadmap for DBJ](docs/ROADMAP.md), [demo script](docs/DEMO.md), [brand guide](docs/BRAND.md) |

## Add another country

1. Copy `config/jamaica.js` and replace the programmes, lenders, documents and currency.
2. Copy `lang/en.js` for a new language and translate the values.
3. Load your files in `index.html` and list them in `sw.js`.

The hurricane question and the shopfront sign are specific to this version. Change them in the language file, `app.js` and `index.html`.

## Keep it true

Facts were checked on 2 December 2026 against the pages listed under `sources` in the settings file. Programme terms change. Re-read the sources at least every 60 days and update `checked`. After that, the app warns users on its own.

Built for the DBJ challenge at the Claude Community Caribbean Impact Lab. It does not take applications and does not decide who gets a loan.
