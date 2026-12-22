# Developer & Agent Guidelines for MoebelART Birgit Horn (`moebelArt-birgit`)

Dieses Repository ist ein **eigenständiges Projekt** (getrennt von `birgitHorn`) für die Website **MoebelART Birgit Horn** (`https://moebelart-horn.de`).

---

## Wichtigste Regeln

### 1. Strikt PHP-frei (100 % statisches HTML, CSS & Vanilla JavaScript)
- **Keine `.php`-Dateien und keine `<?php`-Tags** im gesamten Repository.
- Alle interaktiven Funktionen (Hero-Slideshow, Galerie-Lightbox, mobiles Off-Canvas-Menü, Scroll-to-Top, Scroll-Fade-In, Kontaktformular) laufen clientseitig über [`public/assets/js/site.js`](public/assets/js/site.js) und [`public/assets/css/site-runtime.css`](public/assets/css/site-runtime.css).
- Die Integritätsprüfung [`scripts/verify_site.js`](scripts/verify_site.js) prüft bei jedem Push automatisch auf 0 PHP-Dateien, 0 PHP-Tags, alle 7 Pflichtseiten und alle lokalen Assets.

### 2. Umgebungen & Automatisches CI/CD-Deployment (GitHub Actions)
- **Branch `dev`**: `git push origin dev` deployt über [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatisch auf **`moebelart-birgit-dev`** (`https://moebelart-birgit-dev.web.app`).
- **Branch `main` (Prod)**: `git push origin main` (bzw. PR-Merge `dev` → `main`) deployt automatisch auf **`moebelart-birgit`** (`https://moebelart-horn.de` / `https://moebelart-birgit.web.app`).
- **Standard-Arbeitsbranch**: Änderungen immer zuerst auf `dev` entwickeln, testen und anschließend nach `main` übernehmen.
- **Kein manuelles CLI-Deployment nötig** im Normalbetrieb (GitHub Actions übernimmt das vollständige Hosting-Deployment).

### 3. Projektstruktur
```text
moebelArt-birgit/
├── .firebaserc                      # Aliase: dev (default) -> moebelart-birgit-dev, prod -> moebelart-birgit
├── firebase.json                    # Firebase Hosting Config (cleanUrls, Cache- & Security-Header)
├── .github/workflows/deploy.yml     # Dual-Environment CI/CD (dev & main)
├── scripts/verify_site.js           # Automatische Asset-, Seiten- & Zero-PHP-Prüfung
├── AGENTS.md                        # Projekt-Richtlinien für Entwickler & KI-Agenten
├── README.md                        # Projektdokumentation
└── public/
    ├── index.html                   # Startseite (/)
    ├── ueber-mich/index.html        # /ueber-mich
    ├── deko-objekte/index.html      # /deko-objekte
    ├── einrichtung/index.html       # /einrichtung
    ├── das-tv-projekt/index.html    # /das-tv-projekt
    ├── kontakt/index.html           # /kontakt
    ├── 404.html                     # Fehlerseite
    └── assets/
        ├── css/                     # Originale Stylesheets + site-runtime.css
        ├── fonts/                   # Lokal gehostete Webfonts (Fahkwang, Montserrat, Font Awesome, eicons)
        ├── images/                  # Alle Fotos in Original- & responsiven Auflösungen
        └── js/site.js               # Vanilla-JS Runtime
```

### 4. Lokale Prüfung & Cache-Busting
- Vor jedem Push ausführen: `node scripts/verify_site.js`
- Bei Änderungen an `public/assets/js/site.js` oder `public/assets/css/site-runtime.css` ggf. den Query-Parameter (`?v=2` → `?v=3`) in den HTML-Dateien erhöhen, um sofortige Browser-Aktualisierung zu garantieren.
