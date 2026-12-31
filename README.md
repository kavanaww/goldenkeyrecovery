# Golden Key Recovery

Website for Golden Key Recovery LLC, Troy, Missouri. Plain HTML, CSS and JS, hosted on GitHub Pages.

- `index.html`, `program.html`, `who-its-for.html`, `about.html`, `admissions.html` — the main pages
- `css/style.css` — styles and brand colors
- `js/main.js` — admissions form: checks the fields and sends the request (the background video loader is unused; no video on the site)
- `assets/` — logo, fonts, photos

The admissions form posts to a Google Apps Script web app (the `data-endpoint` on the form in `admissions.html`), which adds a row to the Golden Key admissions sheet and emails a short heads-up. The thank-you only shows after the sheet confirms the save.

Preview build: the pages are still hidden from search engines.
