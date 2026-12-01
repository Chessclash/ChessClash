# Chess Clash – Funktionen und Spielmodi
Stand: 01.12.2026 · Basis: zuletzt reparierte vollständige Version vom 01.12.2026

## Alle 11 Spielvarianten sind weiterhin in der Auswahl „Neue Partie“ enthalten

1. Klassisches Schach
2. UNO × Schach
3. Atomschach
4. Würfelschach
5. Teamchaos
6. Figurentausch
7. Wette vor dem Zug
8. Nebelkrieg
9. Vier-Spieler-Schach
10. Schach-Bingo
11. Der Boden bricht weg

Alle 11 bisherigen Auswahl-IDs, verknüpften Event-Funktionen und die vorhandene Schachlogik wurden aus der alten Version beibehalten. Welche Varianten mit Bots, lokal oder online spielbar sind, bestimmen weiterhin die bereits vorhandenen Spielmodus-Beschränkungen der App.

## Weitere erhaltene Funktionen

- Gegen Bot, zu zweit an einem Gerät und online mit privaten Räumen spielen
- Öffentliche Gegnersuche und Herausforderungen
- Schachuhren mit klassischen, Blitz- und Bullet-Einstellungen; Fernschach
- Verschiedene Bot-Stärken, Eröffnungsvariation, einstellbare Bot-Reaktionszeit
- Testzüge/Premoves, Analysen, Zugliste, Partien sichern und teilen
- Schachregeln inklusive Rochade, En passant, Bauernumwandlung, Schach/Schachmatt/Patt
- Profile, Anmeldung, Cloud-Speichern, lokale Speicherstände und Exportfunktionen
- Elo-Wertung, persönliche Statistiken, globale Rangliste
- Freundesliste, Einladungen, Turniere, Clans
- Schachtraining: Taktik, Tagesaufgabe, Puzzle Rush, Eröffnungen, Endspiele und persönliche Eröffnungsbücher
- Online-Räume, Beobachten/Zuschauen, Wiederherstellen laufender Räume
- PWA / als App installierbar, responsive Navigation, Zurück und Startseite
- Vorhandene optionale Push-Mitteilungen und Begleitdateien

## Neue Menüstruktur – KEINE entfallenen Spielvarianten

- **Spielen**: Partie, Online, Gegnersuche, Fernschach
- **Training**: Übungen, Puzzle Rush, Eröffnungen, Endspiele
- **Community**: Turniere, Weltrangliste, Freunde, Clans
- **Mein Bereich**: Profile, Statistiken, gesicherte Partien, Online-Konto, Einstellungen

Weitere Unterbereiche bleiben über die jeweiligen Seiten erreichbar. Die Spielvarianten selbst sind weiterhin im Bereich **Spielen → Neue Partie → Spielmodus** aufgelistet.

## Was nach der Veröffentlichung noch unabhängig getestet werden muss

Die Quellcode-Vollständigkeit wurde lokal statisch geprüft. Eine **echte** Zwei-Geräte-Onlinepartie, Anmeldung am produktiven Firebase-Projekt, Cloud-Funktionen und App-Installation können erst nach Veröffentlichung und korrekter Firebase-Einrichtung zuverlässig getestet werden. GitHub Pages richtet Firebase Authentication, Firestore-Regeln oder Cloud Functions nicht automatisch ein. Die globale Elo-Rangliste ist weiterhin nicht vollständig serverseitig gegen Manipulation abgesichert.
