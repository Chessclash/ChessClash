# Chess Clash – Prüfprotokoll der GitHub-Paketversion
Stand: 01.12.2026

## Erfolgreiche Prüfungen dieser Paketversion (statisch)

- Alle 19 ursprünglichen, direkten Menüpanels sind weiterhin vorhanden.
- Alle 690 ursprünglich benannten HTML-IDs sind weiterhin vorhanden.
- Alle elf ursprünglichen Spielmodus-Schaltflächen sind unverändert vorhanden.
- Alle 653 ursprünglichen benannten JavaScript-Funktionen sowie sämtliche ursprünglichen Inline-Klickaktionen sind vorhanden.
- Der komplette bestehende Inline-JavaScript-Code wurde im Vergleich zur reparierten Ausgangsdatei unverändert übernommen – mit der einzigen Ausnahme der Menüzuordnung für die Kategorien „Mein Bereich“ und „Training“.
- Alle Inline-JavaScript-Blöcke und die externen JS-Dateien einschließlich Service Worker und optionaler Push-Funktion bestehen `node --check`.
- Webmanifest und optionale Push-Paketangaben sind gültiges JSON.
- Alle referenzierten lokalen Menü-/Firebase-/Icon-Dateien sind im Paket enthalten.

## Grenzen dieser Prüfung

Die aktuelle Laufzeit blockiert das Öffnen lokaler Seiten in einem Browser. Daher wurde kein neuer interaktiver Browser-/Mobilgeräte-/Firebase-Livetest dieser Paketversion durchgeführt. Die älteren Browser- und Schach-Perft-Prüfungen stehen im übernommenen `REPARATURBERICHT.txt`; sie sind keine neuen Live-Prüfungen. Nach dem GitHub-Upload sollten Menüs, Spielstarts und zwei echte Online-Geräte getestet werden.
