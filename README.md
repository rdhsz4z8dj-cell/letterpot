# Letterpot – iPhone-App (PWA)

## Online stellen mit Netlify
1. https://app.netlify.com öffnen und anmelden.
2. Das Repository über **Add new site → Import an existing project → GitHub** verbinden.
3. Build-Einstellungen kommen aus `netlify.toml` (Publish: `public`, Functions: `netlify/functions`). Netlify installiert die Pakete aus `package.json` selbst.
4. Jeder Push auf `main` wird automatisch veröffentlicht.

## Auf dem iPhone installieren
1. Die Netlify-Adresse in **Safari** öffnen.
2. Teilen-Symbol → **"Zum Home-Bildschirm"** → Hinzufügen.
3. Letterpot startet danach im Vollbild wie eine App.

## Offline
Nach dem Hinzufügen zum Home-Bildschirm die App **einmal mit Internet** vom Home-Bildschirm aus starten.
Dabei werden App und Wortliste (rund 46.000 englische Wörter: 19.200 gängige Rätselwörter und 27.000 Bonuswörter (jedes Wort steht sowohl in SCOWL als auch in ENABLE),
dazu rund 4.800 Buchstabensätze für Rätsel) auf dem iPhone gespeichert. Danach laufen Tagesrätsel, Zufallsrätsel,
Trophäen und Einstellungen komplett ohne Internet. Spielstand, Name und Einstellungen liegen lokal auf dem Gerät.

## Sprache und Design
Die App folgt automatisch der iPhone-Sprache (Deutsch, sonst Englisch) und dem Hell/Dunkel-Modus des iPhones.
Unter Trophäen → Einstellungen lässt sich beides manuell festlegen.

## Tägliche Erinnerung (Push-Mitteilungen)
- In der App unter Trophäen → Einstellungen → „Tägliche Erinnerung“ einschalten und Uhrzeit wählen. „Testen“ schickt sofort eine Mitteilung.
- Auf dem iPhone geht das nur in der App vom Home-Bildschirm (ab iOS 16.4), nicht in Safari.
- Technik: Web Push. `netlify/functions/push.mjs` (API unter `/api/push/...`) speichert die Anmeldungen in Netlify Blobs,
  `netlify/functions/reminders.mjs` läuft alle 15 Minuten und verschickt fällige Erinnerungen in der Zeitzone des Geräts.
  Die VAPID-Schlüssel erzeugt die App beim ersten Aufruf selbst und legt sie in Netlify Blobs ab, es sind keine Umgebungsvariablen nötig.
- Die Texte stehen in `netlify/lib/push.mjs` (Deutsch und Englisch, mit Spielernamen).

## Dateien
- `public/index.html` – die App (alle Web-Dateien liegen in `public/`)
- `words.json` – Rätselwörter (`words`), Bonuswörter (`extra`), Grundwörter mit 6 (`b6`) und 7 (`b7`) Buchstaben
- `sw.js` – Service Worker für den Offline-Betrieb. Bei Änderungen `CACHE` hochzählen (aktuell `letterpot-v12`).
- `manifest.webmanifest`, `icons/` – App-Name und Icons
- `netlify.toml` – Netlify-Einstellungen
