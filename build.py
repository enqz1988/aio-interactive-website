#!/usr/bin/env python3
"""Builds the AIO Interactive website: one shared header, footer and stylesheet for every page.

Edit the page bodies in content/*.body.html, then run:  python3 build.py
The finished pages are written to public/, which Cloudflare serves.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "content"
OUT = ROOT / "public"

PHONE = "+65 9670 9917"
WA = "6596709917"
EMAIL = "sales@aio-interactive.com"
ADDRESS = ("2 Kallang Avenue, #07-11", "CT Hub", "Singapore 339407")
SITE = "https://aio-interactive.com"

PAGES = {
    # file: (title, description, menu key)
    "index.html": ("AIO Interactive | CRM and HR software for Singapore SMEs",
                   "AIO Interactive makes AIO CRM and AIO Software: simple CRM and HR systems for Singapore SMEs, set up for you and supported locally since 2014.",
                   "home"),
    "aio-crm.html": ("AIO CRM | Leads, quotations, PayNow invoices and campaigns for Singapore SMEs",
                     "AIO CRM brings leads, customers, quotations, PayNow and InvoiceNow invoices, email campaigns and GST reports into one simple system, set up for you in Singapore.",
                     "crm"),
    "aio-software.html": ("AIO Software | Hiring, leave, claims and payroll with CPF for Singapore SMEs",
                          "AIO Software covers hiring with a careers page and AI CV reading, contracts signed online, MOM leave, claims and payroll with CPF and SDL, with free staff self-service.",
                          "software"),
    "about.html": ("About us | AIO Interactive",
                   "AIO Interactive Pte Ltd makes AIO CRM and AIO Software in Singapore, and sets each one up for every client.",
                   "about"),
    "security.html": ("Security | AIO Interactive",
                      "How AIO CRM and AIO Software keep your data safe: each company kept apart, two-step sign-in, encryption, Singapore hosting, nightly backups and testing before release.",
                      "security"),
    "privacy.html": ("Privacy notice | AIO Interactive",
                     "How AIO Interactive Pte Ltd collects, uses and protects personal data under Singapore's PDPA.",
                     "privacy"),
    "404.html": ("Page not found | AIO Interactive",
                 "We couldn't find that page.",
                 "404"),
}

THEME = {"software": "t-sw", "crm": "t-crm"}
# on a product page, "Book a demo" opens the form with that product already chosen
DEMO = {"software": "/?product=software&amp;request=demo#contact", "crm": "/?product=crm&amp;request=demo#contact"}

MENU = [("crm", "/aio-crm", "AIO CRM|Sales and invoicing"), ("software", "/aio-software", "AIO Software|HR and payroll"),
        ("about", "/about", "About"), ("contact", "/#contact", "Contact")]


def head(title: str, desc: str, key: str = "home") -> str:
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{SITE}/assets/img/og.jpg">
<meta name="theme-color" content="#FFFFFF">
<link rel="icon" href="/assets/img/favicon.png">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/jost-latin-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
</head>
<body class="page-{key} {THEME.get(key, '')}">
<a class="skip" href="#main">Skip to content</a>"""


def label_html(label: str) -> str:
    name, _, what = label.partition("|")
    return f'<span class="nl">{name}</span><small>{what}</small>' if what else name


def nav(active: str) -> str:
    items = "\n".join(
        f'      <li><a href="{href}"{" aria-current=\"page\"" if key == active else ""}>{label_html(label)}</a></li>'
        for key, href, label in MENU)
    return f"""
<div class="topbar">
  <div class="wrap nav">
    <a class="brand" href="/" aria-label="AIO Interactive home"><img src="/assets/img/logo.png" alt="AIO Interactive" width="640" height="434"></a>
    <button class="menu-btn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    <ul id="menu">
{items}
      <li class="menu-cta"><a class="btn primary" href="{DEMO.get(active, '/#contact')}">Book a demo</a></li>
    </ul>
  </div>
</div>"""


def footer() -> str:
    a1, a2, a3 = ADDRESS
    return f"""
<footer>
  <div class="wrap foot">
    <div class="foot-brand">
      <a class="brand plate" href="/" aria-label="AIO Interactive home"><img src="/assets/img/logo.png" alt="AIO Interactive" width="640" height="434"></a>
      <p class="foot-line">Run the business, not the paperwork.</p>
      <p>Made in Singapore for SMEs, with a real team a WhatsApp away. Since 2014.</p>
    </div>
    <div><h4>Products</h4><ul><li><a href="/aio-crm">AIO CRM</a></li><li><a href="/aio-software">AIO Software</a></li><li><a href="/#how">How we set you up</a></li><li><a href="https://crm.aio-interactive.com/guide/">AIO CRM user guide</a></li><li><a href="https://hr.aio-interactive.com/guide/">AIO Software user guide</a></li><li><a href="/#faq">FAQ</a></li></ul></div>
    <div><h4>Company</h4><ul><li><a href="/about">About us</a></li><li><a href="/security">Security</a></li><li><a href="/#contact">Contact us</a></li><li><a href="/#contact">Book a demo</a></li><li><a href="/privacy">Privacy notice</a></li></ul></div>
    <div><h4>Visit us</h4><p>{a1}<br>{a2}<br>{a3}</p><p class="foot-contact"><a href="tel:+{WA}">{PHONE}</a><br><a href="mailto:{EMAIL}">{EMAIL}</a></p></div>
  </div>
  <div class="wrap legal"><span>© 2026 AIO Interactive Pte Ltd, Singapore</span><a href="/privacy">Privacy notice</a></div>
</footer>

<a class="wa" href="https://wa.me/{WA}?text=Hi%20AIO%20Interactive%2C%20I%27d%20like%20to%20know%20more%20about%20your%20software." target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4a.5.5 0 0 0 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg><span>WhatsApp us</span></a>
<script src="/assets/site.js" defer></script>
</body>
</html>
"""


def fill(text: str) -> str:
    return (text.replace("{{PHONE}}", PHONE).replace("{{WA}}", WA).replace("{{EMAIL}}", EMAIL)
            .replace("{{ADDRESS}}", ", ".join(ADDRESS)))


def build() -> None:
    for name, (title, desc, key) in PAGES.items():
        body = fill((SRC / name.replace(".html", ".body.html")).read_text())
        html = head(title, desc, key) + nav(key) + '\n<main id="main">\n' + body.strip() + "\n</main>\n" + footer()
        if key in DEMO:
            html = html.replace('<a href="/#contact">Book a demo</a>', f'<a href="{DEMO[key]}">Book a demo</a>')
        (OUT / name).write_text(html)
        print("built", name, len(html) // 1024, "KB")


if __name__ == "__main__":
    build()
