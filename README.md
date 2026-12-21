# MoebelART Birgit Horn (`moebelArt-birgit`)

1:1 statischer Nachbau von [moebelart-horn.de](https://moebelart-horn.de/) (100 % ohne PHP – reines HTML, CSS & Vanilla JavaScript) inkl. sämtlicher Fotos, Webfonts (`Fahkwang`, `Montserrat`, Font Awesome, eicons), Stylesheets, Bildergalerien mit Lightbox, Hero-Slideshow und responsivem Mobile-Menü – gehostet auf **Firebase Hosting**.

## Umgebungen & Automatisches Deployment (CI/CD)

| Umgebung | Git Branch | Firebase Projekt-ID | Live-URL | GitHub Secret |
| :--- | :--- | :--- | :--- | :--- |
| **Development** | `dev` | `moebelart-birgit-dev` | [https://moebelart-birgit-dev.web.app](https://moebelart-birgit-dev.web.app) | `FIREBASE_SERVICE_ACCOUNT_MOEBELART_BIRGIT_DEV` |
| **Production** | `main` | `moebelart-birgit` | [https://moebelart-birgit.web.app](https://moebelart-birgit.web.app) | `FIREBASE_SERVICE_ACCOUNT_MOEBELART_BIRGIT` |

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

1. **`verify` Job:** Prüft automatisch über `node scripts/verify_site.js`, dass alle 7 Seiten und lokalen Assets intakt sind und garantiert **keine PHP-Dateien oder PHP-Tags** im Repository liegen.
2. **`deploy` Job:**
   - `git push origin dev` &rarr; deployt automatisch auf **`moebelart-birgit-dev`**
   - `git push origin main` (bzw. PR-Merge `dev` &rarr; `main`) &rarr; deployt automatisch auf **`moebelart-birgit`**

## Seitenstruktur

| Route | Seite |
| :--- | :--- |
| `/` | Home (Hero-Slideshow, Über mich, Atelier, Deko-Objekte, Einrichtung, Malerei-Galerie) |
| `/ueber-mich` | Über mich |
| `/deko-objekte` | Deko-Objekte (Texttafeln, Kerzenständer, Vasenobjekte, Dies & Das) |
| `/einrichtung` | Einrichtung (Stühle, Tische, Leuchtobjekte, Sonst so) |
| `/das-tv-projekt` | „Schätze aus Schrott“ – Das TV-Projekt |
| `/kontakt` | Kontaktformular & Google Maps |
| `/404.html` | 404-Fehlerseite |

## Lokale Prüfung & Manuelles Notfall-Deployment

```bash
# Integrität aller Seiten, Assets & PHP-Freiheit prüfen
node scripts/verify_site.js

# Lokal testen
firebase serve --only hosting

# Manuell deployen (Dev / Prod)
firebase deploy --only hosting --project dev
firebase deploy --only hosting --project prod
```
