# Chess Clash – GitHub Pages (Version 24)

Dies ist die vollständige zuletzt reparierte Chess-Clash-App mit übersichtlicher Vier-Bereiche-Navigation, Schnellstart und eingebundener **öffentlicher** Firebase-Webkonfiguration für das Projekt `chess-clash-116d4`.

## Hochladen zu GitHub

1. **Bestehende lokale Profile/Partien vorher in der App exportieren.** Ein Wechsel von Domain oder Browser-Speicher kann lokale Daten unsichtbar machen.
2. ZIP entpacken und **den Inhalt**, nicht den umgebenden Ordner oder nur die ZIP, in das GitHub-Repository hochladen. `index.html` muss direkt im Hauptverzeichnis liegen.
3. Unter **GitHub → Repository → Settings → Pages** die Veröffentlichung aus dem Branch `main` und Verzeichnis `/(root)` aktivieren. Wenn du bereits Pages verwendest, den bisherigen Weg unverändert lassen.
4. Commit/Änderungen speichern; die Seite unter deiner GitHub-Pages-Adresse öffnen. Die HTML-Datei nicht direkt im Dateimanager öffnen, um Cloud- und Onlinefunktionen zu testen.
5. Falls nach dem Update das alte Menü erscheint, die Website neu laden und den Browser-Cache der Seite aktualisieren. Vor dem Löschen von Website-Daten unbedingt lokale Partien exportieren.

### Dateien der eigentlichen Website

- `index.html` – gesamte Schach-App inklusive Spielmodi, Menüs und Analysen
- `menu-ui.css` – übersichtliche responsive Navigation
- `menu-ui.js` – Tastaturnavigation und Gegner-Schnellwahl
- `firebase-config.js` – öffentliche Webkonfiguration für `chess-clash-116d4`
- `manifest.webmanifest` – App-Installation
- `service-worker.js` – Offline-Cache und Push-Empfang (nur bei richtiger Server-Einrichtung)
- `icons/icon-192.png`, `icons/icon-512.png` – App-Symbole
- `.nojekyll` – stellt die Dateien bei GitHub Pages unverändert bereit

Die übrigen Dateien sind Dokumentation bzw. Firebase-Betriebsdateien. Auch diese kannst du im Repository ablegen; sie werden aber **nicht** allein durch GitHub Pages aktiviert.

## Nichts aus der bisherigen App entfernt

Die neue Navigation ist eine **Oberflächenänderung**, keine neue abgespeckte Schach-App. **Alle 11 Spielvarianten** (Klassisch, UNO × Schach, Atomschach, Würfelschach, Teamchaos, Figurentausch, Wette vor dem Zug, Nebelkrieg, Vier-Spieler-Schach, Schach-Bingo und „Der Boden bricht weg“) sind weiter unter **Spielen → Neue Partie** vorhanden. Ebenfalls vorhanden sind die bisherigen Bot-/PvP-/Online-Modi, Bullet/Blitz, Fernschach, Training, Puzzle Rush, Analyse, Elo, Profile, Cloud, Freunde, Turniere und Clans. Details: `FUNKTIONEN-UND-SPIELMODI.md`.

Die ursprüngliche Spiellogik und alle benannten JavaScript-Funktionen wurden gegenüber der reparierten Ausgangsversion unverändert beibehalten. Der Prüfbericht dieser Paketversion steht in `TESTERGEBNIS.md`. Das ist ein Vollständigkeits-/Syntaxcheck, **kein** Nachweis für erfolgreich getestete Live-Onlinepartien.

## Firebase fertig einrichten

Die Webkonfiguration in `firebase-config.js` ist bereits eingetragen. Das **allein** aktiviert weder Login noch Online-Datenbank.

1. [Firebase Authentication](https://console.firebase.google.com/project/chess-clash-116d4/authentication/providers) öffnen und **E-Mail/Passwort** aktivieren.
2. Unter Authentication → **Einstellungen** → **Autorisierte Domains** deine genaue GitHub-Pages-Domain freigeben, zum Beispiel `DEINNAME.github.io` (ohne `/Repository`).
3. [Cloud Firestore](https://console.firebase.google.com/project/chess-clash-116d4/firestore) erstellen, wenn noch nicht vorhanden. Keine offene Datenbank in Produktion verwenden.
4. **Firestore Database → Regeln** öffnen. Den Inhalt von `firestore.rules` prüfen und in der Firebase Console als Regeln veröffentlichen. Die Datei im GitHub-Repository zu speichern aktiviert die Regeln **nicht**.
5. In Chess Clash → **Mein Bereich → Online-Konto** die Registrierung/Anmeldung prüfen. Danach einen privaten Online-Raum mit zwei angemeldeten Browsern/Geräten testen.

**Sicherheit:** Niemals Firebase-Admin-SDK-JSON, Service-Account-Schlüssel, Private Keys oder Passwörter ins GitHub-Repository stellen. Der Browser-`apiKey` ist eine öffentliche Web-App-Kennung; Zugriffsschutz erfolgt insbesondere über Authentifizierung und Firestore-Sicherheitsregeln.

## Zusätzliche Funktionen

`push-functions/` enthält die optionale Firebase-Cloud-Function aus der vorherigen Version. Sie muss separat mit Firebase CLI in deinem Projekt veröffentlicht werden; allein durch Hochladen auf GitHub funktioniert sie nicht. Cloud Functions können eine Abrechnungseinrichtung voraussetzen. Stockfish-Engine und einige Online-Funktionen nutzen externe Dienste.

## Grenzen & wichtige Hinweise

Die App basiert auf der früheren reparierten Version (Perft 20/400/8902 und andere frühere Browserprüfungen laut dortigem Reparaturbericht). Mit dieser Version wurde die Menünavigation zusätzlich lokal geprüft. Eine echte Anmeldung oder Online-Partie in deinem Firebase-Projekt ist von hier aus **nicht** möglich und muss nach Einrichtung am veröffentlichten Standort getestet werden. Ein in Firebase veröffentlichter Elo-Wert und die Schachlegalität bei Fernschach sind noch nicht vollständig serverseitig verifiziert; die globale Rangliste ist deshalb kein offizielles fälschungssicheres Ranking.


## Update: Siegeseffekte, Jahresrückblick und Community-Abstimmung (17.12.2026)

- **Einstellungen → Animationen:** Konfetti, Goldregen, Feuerwerk, Sternenregen, Neon-Wellen oder nur Siegesmeldung. Die Auswahl wird lokal mit den Brett-Einstellungen gespeichert. Reduzierte Bewegung wird berücksichtigt.
- **Mein Bereich → Jahresrückblick:** Jahr und Profil auswählen; nur vorhandene Profilpartien (maximal 500 lokal) werden ausgewertet. Elo-Änderungen werden getrennt nach Zeitkategorie angezeigt. Der Rückblick kann über die Teilen-Funktion oder Zwischenablage weitergegeben werden.
- **Community → Community-Abstimmung:** Eine Stimme je angemeldetem Firebase-Konto, änderbar und widerrufbar. Die Ergebnisse werden über Firestore-Serverabfragen ermittelt und enthalten keine erfundenen Stimmen. Die Dokumente enthalten nur Option und Zeitpunkt; angemeldete Nutzer können auch die Konto-IDs der Dokumente abrufen (nicht vollständig anonym).
- **Wichtig:** Die in diesem Update ergänzten Firestore-Regeln in der Firebase-Konsole veröffentlichen, damit Abstimmen und Abrufen der Ergebnisse funktionieren. Wenn andere Regeln bereits live geändert wurden, nur den neuen Block `chessClashFeaturePolls/next-feature-2026-12/votes/{uid}` ergänzen und bestehende Regeln erhalten.

Prüfstatus: JavaScript-Syntax aller Inline-Skripte, Service Worker und eindeutige HTML-IDs geprüft; mit Node und simulierten Daten wurden Jahresfilter/Statistik/Teilen, Auswahl aller Siegeseffekte, reduzierte Bewegung und die Stimmabgabe/Änderung/Rücknahme mit simuliertem Firestore erfolgreich getestet. Eine Live-Browser- und Firebase-End-to-End-Prüfung steht noch aus.


## Update: Eröffnungsfallen-Trainer und Schach-Quiz (17.12.2026)

- **Training → Eröffnungsfallen:** 11 Übungen (Angriff und Verteidigung) mit legalen Zügen auf dem Brett, auswählbaren Trainingsstellungen, gestuften Hinweisen, Musterantworten und Lösungen. Alle vorgegebenen Zugfolgen sowie Mattstellungen wurden mit der vorhandenen Schachengine geprüft. Andere legale Züge können außerhalb der gewählten Musterfortsetzung sinnvoll sein. Der lokale Fortschritt unterscheidet gelöst und ohne Hilfe gelöst.
- **Training → Schach-Quiz:** 30 Fragen in Regeln, Strategie und Taktik; zehn Fragen pro Runde, gemischte Antwortreihenfolge, direkte Erklärungen, Abschlussauswertung und gezielte Wiederholung der Fehler. Bestleistungen und Fallenfortschritt werden pro Profil auf dem Gerät gespeichert; keine zusätzliche Online-Anbindung nötig.


## Update: Sprachauswahl (17.12.2026)

- Auf der Startseite und unter **Einstellungen → Sprache** stehen Deutsch, Englisch, Spanisch, Französisch, Italienisch, Portugiesisch, Polnisch, Türkisch und Niederländisch zur Auswahl. Die Wahl wird lokal gespeichert; Deutsch bleibt die Standardeinstellung.
- Häufige Menütexte, Schachbegriffe, Spielaktionen, Einstellungen und Statusanzeigen haben eingebaute Übersetzungen. Längere Texte und einzelne Spezialbereiche können noch Deutsch sein. Die Schachregeln, Zugnotation, Profile und gespeicherten Partien bleiben unverändert.
- Optional kann ein unterstützter Browser weitere fest vorgegebene Texte mit seinem lokalen Sprachmodell übersetzen. Die Funktion erfordert eine ausdrückliche Aktivierung; Profilnamen und Chat werden nicht automatisch übersetzt. Ohne Sprachmodell funktionieren die eingebauten Übersetzungen weiterhin offline.


## Update: Prüfungen, Matt-Trainer, Elo-Prognose und 2-gegen-2 (18.12.2026)

- **Training → Eröffnungsprüfung:** 9 Eröffnungen mit je 2 Referenzvarianten, interaktivem Brett und legalen Zügen, First-attempt-Punktestand, Lösungszug und Fehlerliste. Mit der Schachengine wurden alle 192 Halbzüge geprüft. Andere legale Züge können gute Alternativen sein. Bestleistung pro Profil und Eröffnung lokal gespeichert.
- **Training → Matt-Trainer:** 14 Aufgaben mit Matt in 1 oder 2 Zügen, 8 unterschiedlichen Mattmotiven, Hinweisen und Lösungen. Der Trainer akzeptiert sämtliche legalen, innerhalb des vorgegebenen Zuglimits erzwungenen Mattlösungen und spielt eine legale Verteidigung. Alle Stellungen und gegnerischen Antworten wurden mit der Engine geprüft. Fortschritt lokal pro Profil.
- **Training / Elo & Ergebnisse → Elo-Prognose:** Performance-Schätzung aus den letzten bis zu 30 gewerteten Partien der gewählten Zeitkontrolle (mindestens 5). Nutzt Gegner-Elo und Partieergebnisse; die geglättete Schätzung ist kein offizieller FIDE-Wert und ändert die echte Elo nicht.
- **Spielen → 2-gegen-2-Schach:** Neuer Teammodus auf dem klassischen 8×8-Brett, zwei Spieler pro Farbe mit abwechselnden Zügen, Beratung erlaubt. Vier Personen lokal oder über einen privaten Online-Raum; optional zwei Personen gegen zwei Bots am Gerät oder allein mit Botpartner. Der bisherige Teamchaos-Modus bleibt separat. Online erfolgt die Sitzreihenfolge Weiß 1, Schwarz 1, Weiß 2, Schwarz 2; der Raumchat ist öffentlich innerhalb des Raums. Der Modus ist ungewertet. Lokale Spielstandspeicherung verwendet die vorhandene Wiederaufnahmefunktion.
- Neue Hauptbeschriftungen sind in die neun Sprachversionen integriert. Längere Trainingsbeschreibungen können ohne optionales lokales Sprachmodell weiterhin auf Deutsch erscheinen.
- Die Tests prüfen Eröffnungszüge, Matzwang, Punktestand, Fortschritt pro Profil, Elo-Schätzung, Team-Sitzrotation und alternative Bot-/Mensch-Partner. Eine echte Ende-zu-Ende-Prüfung mit vier verbundenen Geräten steht noch aus.


### Zeitmanagement, Zugvergleich und Schachmatt-Sound
- **Partieanalyse → Zeitmanagement-Analyse:** Bedenkzeit pro Zug aus den tatsächlichen Uhrabzügen, ohne Zeitbonus. Übersicht je Farbe mit Durchschnitt, längstem Zug, Zeitverteilung und auffälligen Zügen; Auswahl springt zur entsprechenden Stellung. Auch im Partien-Kino neu gespeicherter Partien verfügbar. Alte Aufzeichnungen ohne Zeitwerte, Spiele ohne Uhr und nicht unterstützte Sondervarianten haben keine nachträglich geschätzten Zugzeiten.
- **Partieanalyse → Zugvergleich:** Zwei oder drei unterschiedliche legale Züge aus derselben Ausgangsstellung mit separaten Vorschau-Brettern vergleichen und berechnete Fortsetzungen durchgehen. Die lokale Analyse sucht auf einheitlicher Tiefe von drei Halbzügen (mit taktischer Nachsuche); sie ist keine vollständige Stockfish-Analyse und verändert die Originalpartie nicht. Nur nach der Partie und bei unterstützten klassischen Schachregeln.
- **Einstellungen → Schachmatt-Sound:** Vier neue synthetisierte Klänge, bestehende Sound-Auswahl, Lautstärke, Vorschau und eigene lokale MP3-, WAV-, OGG- oder M4A-Dateien (maximal 300 KB). Bereits gespeicherte Sounds bleiben erhalten.
- Hauptbeschriftungen in allen neun Sprachfassungen; längere Texte können auf Deutsch bleiben. Automatisierte JavaScript- und Logiktests mit Uhr, Premove, Engine, Fortsetzungen, Sound-Auswahl und Speicherung erfolgreich. Tatsächliche Audioausgabe im Browser sowie ein vollständiger Online-Mehrgerätetest wurden nicht geprüft.
