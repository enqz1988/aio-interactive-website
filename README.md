# AIO Interactive website (aio-interactive.com)

Plain HTML pages served by Cloudflare, the same setup as datafortress.cc. Not live yet.

- `content/*.body.html` – the page content. Edit these.
- `build.py` – adds the shared header, menu and footer and writes the finished pages to `public/`. Run `python3 build.py` after editing.
- `public/assets/` – stylesheet, script, fonts (Jost, Inter) and images (logo, product screenshots from the demo data).

Before going live: the enquiry form needs a Web3Forms access key made for sales@aio-interactive.com (replace `WEB3FORMS_KEY_FOR_SALES` in `content/index.body.html`).
