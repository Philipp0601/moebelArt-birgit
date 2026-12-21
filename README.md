# MoebelART Birgit Horn (`moebelArt-birgit`)

1:1 statischer Nachbau von [moebelart-horn.de](https://moebelart-horn.de/) inkl. sämtlicher Fotos, Webfonts (`Fahkwang`, `Montserrat`, Font Awesome, eicons), Stylesheets, Bildergalerien mit Lightbox, Hero-Slideshow und responsivem Mobile-Menü – gehostet auf **Firebase Hosting** (`moebelart-birgit-dev`).

## Live-URL (Dev)

- **Firebase Hosting:** [https://moebelart-birgit-dev.web.app](https://moebelart-birgit-dev.web.app)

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

## Automatisches Deployment (GitHub Actions)

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

- Trigger: `push` auf `main` oder `dev` (sowie manuell über `workflow_dispatch`)
- Schritt 1: Automatische Integritätsprüfung (`node scripts/verify_site.js`)
- Schritt 2: Automatisches Firebase-Hosting-Deployment auf `moebelart-birgit-dev` via `FirebaseExtended/action-hosting-deploy@v0`

### Erforderliches GitHub Secret

- `FIREBASE_SERVICE_ACCOUNT_MOEBELART_BIRGIT_DEV`: JSON-Schlüssel des Firebase-Hosting-Service-Accounts für das Projekt `moebelart-birgit-dev` (wird in GitHub unter *Settings → Secrets and variables → Actions* hinterlegt).

## Lokale Prüfung & Manuelles Deployment

```bash
# Integrität aller Seiten & Assets prüfen
node scripts/verify_site.js

# Lokal testen
firebase serve --only hosting

# Manuell deployen
firebase deploy --only hosting --project moebelart-birgit-dev
```
