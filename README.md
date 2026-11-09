# riera.co.uk

Single-page professional portfolio for [riera.co.uk](https://riera.co.uk/), the hub
of the family: this hub plus `cv.riera.co.uk` and `blog.riera.co.uk`. Served by GitHub Pages from the `main` branch root.

## Quick start

No build step required. To test locally:

```bash
# Serve the site (Python 3 built-in)
python3 -m http.server 8000

# Then visit http://localhost:8000
```

Push changes to `main` branch; the site deploys automatically within minutes.

## Structure

- `index.html`: the homepage (hero, work, advisory, record, credentials, built,
  contact).
- `home.css`: the homepage stylesheet.
- `styles.css`: the older visual system, still used by `credentials/` (light sections
  with dark `scope-dark` bands).
- `app.js`: builds the Index switcher (⌘K / Ctrl+K) on both pages and the family footer
  on `credentials/`, from the three-entry `SITES` array.
- `credentials/index.html`: the credentials page (titles, issuers and years only).
- `CNAME`: custom domain binding.
- `assets/documents/`: public publications and articles only.

## Site family

The family is the hub plus two sites. The former microsites redirect to the hub.

- `riera.co.uk`: this hub and entry point
- `cv.riera.co.uk`: curriculum vitae
- `blog.riera.co.uk`: Lab notes

## Deployment

GitHub Pages serves from the `main` branch root. Edit, commit, and push; the change
is live within a few minutes.
