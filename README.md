# Letterpot – iPhone-App (PWA)

## Online stellen mit Netlify (ca. 2 Minuten)
1. https://app.netlify.com/drop öffnen und anmelden.
2. Den ganzen Ordner `letterpot-app` (oder den entpackten ZIP-Inhalt) ins Fenster ziehen.
3. Netlify gibt dir eine Adresse wie `https://xyz.netlify.app`. Unter "Site configuration" kannst du den Namen ändern.

## Auf dem iPhone installieren
1. Die Netlify-Adresse in **Safari** öffnen.
2. Teilen-Symbol → **"Zum Home-Bildschirm"** → Hinzufügen.
3. Letterpot startet danach im Vollbild wie eine App.

## Offline
Nach dem Hinzufügen zum Home-Bildschirm die App **einmal mit Internet** vom Home-Bildschirm aus starten.
Dabei werden App und Wortliste (rund 51.800 englische Wörter: 17.400 gängige Rätselwörter und 34.400 Bonuswörter,
dazu gut 4.100 Grundwörter für Rätsel) auf dem iPhone gespeichert. Danach laufen Tagesrätsel, Zufallsrätsel,
Trophäen und Einstellungen komplett ohne Internet. Spielstand, Name und Einstellungen liegen lokal auf dem Gerät.

## Sprache und Design
Die App folgt automatisch der iPhone-Sprache (Deutsch, sonst Englisch) und dem Hell/Dunkel-Modus des iPhones.
Unter Trophäen → Einstellungen lässt sich beides manuell festlegen.

## Dateien
- `index.html` – die App
- `words.json` – Rätselwörter (`words`), Bonuswörter (`extra`), Grundwörter mit 6 (`b6`) und 7 (`b7`) Buchstaben
- `sw.js` – Service Worker für den Offline-Betrieb. Bei Änderungen `CACHE` hochzählen (aktuell `letterpot-v3`).
- `manifest.webmanifest`, `icons/` – App-Name und Icons
- `netlify.toml` – Netlify-Einstellungen
