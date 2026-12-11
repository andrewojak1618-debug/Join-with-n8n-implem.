# Feedback 13 – Kontingent und Wiederaufnahme

> Historischer Prüfverlauf. Aussagen zu offenen Punkten und Aktivierung gelten zum jeweiligen Abschnittsdatum. Aktueller V2-Stand: [Abnahmenachweise](feedback16-evidence-index.md) und [Umschaltung](feedback16-v2-cutover.md).

Stand: 08.12.2026. Implementiert und isoliert geprüft; reguläre Workflows nur als
pausierte, credentialfreie Entwürfe importiert. Keine Aktivierung des Collectors.

Bestehende Standard-Firestore-Datenbank: join-n8n-andre-2026/(default).
Produktive Bestände bleiben unangetastet. Tests verwenden demo-feedback13 im Emulator.

## Kleine gemeinsame Lösung

Ein Unterworkflow mit drei benannten Aufträgen: reserve, complete, release.
Er liest Mailreservierung, datierten Tageszähler und stabile Ticket-ID zusammen.
Alle Änderungen verwenden aktuelle Dokumentversionen in einem atomaren Commit.
Bei Konflikt oder unklarem Schreibresultat wird erneut gelesen, nicht blind gesendet.
Nach höchstens acht Schreibversuchen bleibt der Fall sichtbar zur Nachbearbeitung.

Freigabe prüft atomar die Abwesenheit des Tickets und aktualisiert Mail und Zähler.
Damit kann ein verspäteter Abschluss nach einer Freigabe nicht mehr durchkommen.
Ein bereits abgeschlossener Commit wird als abgeschlossen erkannt, nicht freigegeben.
Eine Freigabe setzt manual_review/released und erhält Zustellnachweise.
Andere Reservierungen und abgeschlossene Tagesplätze bleiben erhalten.

Der ursprüngliche Reservierungstag bleibt auch nach Mitternacht maßgeblich.
Neue Anfragen verwenden Europe/Berlin. Ein Neustart löscht keine Zustände.
Bestehende Mails stoppen weiterhin vor der Bestätigung. Unklare Mailzustellungen
werden nicht automatisch wiederholt; die Versandentscheidung bleibt beim Betreiber.

KI- und Validierungsfehler sollen den gemeinsamen Freigabeauftrag verwenden.
Für Verbindungsabbrüche/Neustarts ist derselbe Auftrag gezielt mit gespeicherter
Reservierungsidentität, ursprünglichem Tag und Besitzer ausführbar. Er darf kein
neues Ticket erzeugen und keine Mail erneut senden. Keine pauschale Bereinigung.

## Abnahme

- konkurrierende unterschiedliche Mails am Limit zehn; Duplikat derselben Mail;
- atomarer Abschluss und Erhalt aller fremden Felder/Nachweise;
- KI/Validierung ohne Ticket: einmalige Freigabe, auch bei Wiederholung;
- Commit angenommen, Antwort verloren: Abschluss erkennen statt freigeben;
- Freigabe gegen verspäteten Abschluss: genau ein Gewinner;
- Tageswechsel und erneuter Prozessstart gegen gespeicherte Dokumente;
- n8n-Verknüpfung und begrenzte Konfliktbehandlung tatsächlich ausführen;
- vollständiger konfigurierter Gesamtlauf bleibt Feedback 16 vorbehalten.

## Prüfergebnisse

- 12/12 REST-Integrationstests gegen echten lokalen Firestore-Emulator bestanden.
  Darunter zwölf konkurrierende Anfragen auf den letzten Platz, doppelte Reserve- und
  Abschlussaufrufe, Freigabe gegen verspäteten Commit, angenommener Commit mit verlorener
  Antwort, Erhalt fremder Reservierungen und Wiederaufnahme aus einem neuen Node-Prozess.
- Tatsächlicher n8n-Unterworkflow: Reserve → Complete sowie Reserve → Release bestanden
  (isolierter Hauptlauf 7, Unterläufe 8–11). Expliziter Ergebnisknoten erforderlich.
- Vollständiger isolierter V2-Hauptweg: Erfolg 16, Duplikat 19, KI-Fehler 20,
  Validierung 23, Tageslimit 26, Limit-Wiederholung 28. Keine zusätzliche Bestätigung
  bei Wiederholung; bei Limit einmalige Limitantwort und kein KI-Aufruf. Nach den
  Fehlerfällen reservedCount=0, completedCount=1. Gmail und KI waren Test-Doubles;
  Firestore-Schreibvorgänge liefen tatsächlich gegen den Emulator. Keine echte Mail.
- Acht Tagesgrenzenprüfungen am tatsächlichen n8n-Ausdruck mit Luxon bestanden:
  Berliner Mitternacht im Sommer/Winter sowie beide Zeitumstellungen.
- Neue produktive Code-Dateien: 18/162/15 Zeilen; benannte Funktionskörper 1–12 Zeilen.
  Keine zusätzlichen Credentials oder Geheimnisse in den Exporten.

## Bedienung nach Abbruch

`JoinCollectorV2Recovery` ist ein inaktiver manueller Entwurf. Zunächst den ursprünglichen
n8n-Lauf beenden bzw. dessen Ende feststellen. Im Eingabeknoten Projekt, Reservierungshash,
gespeicherte executionId und quotaDate eintragen. Platzhalter schlagen vor einem Zugriff fehl.
Fehlt quotaDate, wurde kein Platz eindeutig zugeordnet: keine pauschale Zähleränderung;
den Fall anhand der Ausführung prüfen. Der gezielte release-Auftrag kann auch eine
Mail ohne Platz sperren; hierfür ist ein explizit geprüfter Kontext erforderlich.

Ergebnis completed erhält Ticket und Zähler; released gibt nur diesen Platz frei und
markiert die Mail zur manuellen Prüfung; limit verändert nichts. Bei Inkonsistenz oder
Verbindungsfehler bleibt der Fall offen. Weder Löschung noch pauschaler Reset ist vorgesehen.
Bestätigungsstatus sending bedeutet Versandabsicht oder unklaren Ausgang, nicht garantiert
versendet. Vor jedem manuellen erneuten Versand den Gmail-Zustellnachweis prüfen.

## Noch offen vor produktiver Freigabe

Die regulären V2-/Kontingent-/Recovery-Entwürfe bleiben inaktiv und unkonfiguriert.
Für die gemeinsame Live-Abnahme müssen vorhandene Credentials und Projekt-/Labelwerte
zugeordnet, der Kontingent-Unterworkflow veröffentlicht und der vollständige Lauf mit
realer KI/Gmail geprüft werden (Feedback 16). Ein echter API-Ausfall oder erneuter
Proton-Mailtest wurde in Feedback 13 nicht ausgelöst. Feedback 13 bleibt bis zur
gemeinsamen Abnahme offen; der Alt-Collector bleibt unverändert pausiert.

Reproduktion: Emulator auf 127.0.0.1:8793 starten und
`node --test tests/integration/feedback13/quota_emulator.test.cjs` ausführen.
Die Integrationssuite verwendet ausschließlich Projekte mit Präfix demo-feedback13-.
Nachweise: feedback13_emulator_results.txt und feedback13_main_results.json.
