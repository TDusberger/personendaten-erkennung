# Arbeitsregeln für Claude Code in diesem Projekt

Öffentliches Paket: regelbasierte Erkennung personenbezogener Angaben. Hauptnutzer ist der Anonymisierer (Nachbarordner
`../anonymisierer`); Verbesserungen an der Erkennung entstehen nur hier.

## Befehle für den Nutzer (Windows, PowerShell 7)

- Mehrere Befehle als **eine** Zeile mit `&&` verketten, damit bei einem Fehler abgebrochen wird. Dauerläufer separat.
- **Zuweisungen nie in eine `&&`-Kette** – `$env:X = …` oder `$a = …` darin ergeben einen ParserError. Immer als eigene Zeile davor.
- Ausgabeumleitung `>`/`>>` ist in der Kette erlaubt.

## Ablauf

- Berichte gehören nach `docs/berichte/<nr>-<thema>.md`.
- **Nicht committen und nicht pushen** – das macht der Nutzer nach dem Gegenlesen.
- Nach Änderungen an der Erkennung im Anonymisierer messen (`npm run messen`, `npm run verdacht:messen`); Messskripte und Testkorpus liegen dort.
- Änderungen an der Schnittstelle: Version in `package.json` anheben.

## Sicherheit

- Schlüssel/Tokens nie in Dateien, Ausgaben oder Berichte.
- Nur synthetische Testdaten; niemals echte Patientendaten. **Das Repository ist öffentlich.**
- Zurückgehaltene Prüfsets nicht lesen; Messungen darauf laufen nur über den Nutzer.

## Wortlisten

- Erzeugte Dateien in `src/woerterbuecher/` nie von Hand ändern, sondern das Skript in `scripts/`. Rohdaten nur in `.cache/` (gitignored).
- Jede Liste braucht einen Eintrag in `src/quellen.ts` (danach `npm run lizenzen:schreiben`). Quellen mit unklarer Lizenz nicht aufnehmen.
- Die nachgeladenen Listen nur mit `import()` einbinden, damit die Erstladung nicht wächst (Test wacht darüber).
- Regeln allgemein formulieren, keine Einzelwörter aus Testtexten.
