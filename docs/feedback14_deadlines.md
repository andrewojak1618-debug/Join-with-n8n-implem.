# Feedback 14 – relative Lieferfristen

> Historischer Prüfverlauf. Aussagen zu offenen Punkten und Aktivierung gelten zum jeweiligen Abschnittsdatum. Aktueller V2-Stand: [Abnahmenachweise](feedback16-evidence-index.md) und [Umschaltung](feedback16-v2-cutover.md).

Stand: 08.12.2026. Trello: https://trello.com/c/U94OEoPu

## Befund und Korrektur

Der bisherige V2-Entwurf ließ die KI alle Kalenderdaten bestimmen. Die nachfolgende
Zuordnung wandelte mehrere Kandidaten ohne Prüfhinweis in `deadline: null` um.
Das ist ein nachgewiesener Fehler im Entwurf. Ob genau dieser Fehler den gezeigten
Videofall verursacht hat, bleibt ohne Originalmail und Empfangsdatum unbewiesen.

Ein eigenständiger Code-Knoten `Lieferfrist auflösen` berechnet belegte Fristen
vor der bestehenden Validierung. Die KI bleibt für die fachliche Ticketbeschreibung
zuständig; ihre Datumsvermutung kann eine eindeutige Frist nicht überschreiben.
Basis ist Gmail `internalDate`, ersatzweise ein Received-Header mit expliziter
Zeitzone. Verarbeitungszeit und vom Absender gesetztes Date-Feld werden nicht benutzt.
Der Empfangstag wird nach Europe/Berlin umgerechnet; danach werden Kalendertage
gerechnet, keine festen 24-Stunden-Intervalle.

Unterstützt: heute/morgen/übermorgen, in 1–366 Tagen bzw. entsprechend begrenzten
Wochen, ausgeschriebene Zahlen eins bis zehn, vollständige ISO- und deutsche Daten.
Lieferung, Beginn/Ereignis, eindeutige Ersatzformulierungen und konkurrierende
Lieferfristen werden unterschieden. Dieser bewusst begrenzte Parser ist kein
allgemeines Sprachverständnis: unklare erkannte Angaben wie Werktage, Wochentage,
Monatsnamen oder widersprüchliche Rollen erfordern manuelle Prüfung.

Konflikte erzeugen kein Ticket mit irreführendem „No deadline“. Der vorhandene
Freigabeweg gibt den eigenen Tagesplatz frei, speichert begrenzte `reviewReasons`
an der Reservierung und leitet zur Gmail-Markierung `YOUR_LABEL_MANUAL_REVIEW` aus.
Der abschließende n8n-Fehler nennt den konkreten Prüfgrund. Das Label muss vor der
Live-Abnahme auf die vorhandene Nachbearbeitungskennung konfiguriert werden.
Die dauerhaften Prüfgründe bleiben auch erhalten, wenn die Gmail-Markierung fehlschlägt.

## Prüfnachweise

- 43 Kalenderfälle: relative Fristen, Jahres-/Monatswechsel, Schaltjahr, Berliner
  Mitternacht im Sommer/Winter, Zeitumstellungen, Received-Fallback, fehlende
  Metadaten, Beginn/Fertigstellung, Ersatztermin, Konflikte, unbekannte Ausdrücke,
  falsche oder ausgelassene KI-Daten. Alle bestanden.
- Gesamte Regression einschließlich Export-/Validierungs-/Kartenvertrag: **312/312**.
- Kontingent-Integration gegen Firestore-Emulator: **12/12**, einschließlich
  Parallelität, unklarer Commit-Antwort und Neustart. Keine verlorenen/fremden Plätze.
- Vollständiger isolierter n8n-Hauptweg: **10/10** erwartete Ergebnisse.
  Sechs gültige Fälle wurden tatsächlich im Emulator gespeichert; vier fachlich
  ungültige Fälle endeten erwartungsgemäß im Fehlerzweig mit Prüfgrund und ohne Ticket.
  Endstand: sechs abgeschlossene Tickets, null reservierte Plätze.
- Gmail und KI waren Test-Doubles; die separate n8n-Datenbank enthielt null Credentials.
  Keine echte Mail und keine produktive Firestore-Änderung.
- Hohe Priorität und Unteraufgaben Holz/Schrauben wurden an allen sechs gespeicherten
  Tickets geprüft und in der Kartenansicht unverändert angezeigt.

| Isolierter Fall | Gespeichertes dueDate | Tatsächliche Kartenanzeige |
| --- | --- | --- |
| morgen, Eingang 08.12.2026 Berlin | 2026-12-09 | 09/12/2026 |
| in zwei Tagen | 2026-12-10 | 10/12/2026 |
| morgen, Eingang 31.12.2026 23:30 UTC = 01.01.2027 Berlin | 2027-01-02 | 02/01/2027 |
| morgen beginnen, in zwei Tagen fertig | 2026-12-10 | 10/12/2026 |
| neuer Liefertermin in zwei Tagen ersetzt morgen | 2026-12-10 | 10/12/2026 |
| keine Frist | null | No deadline |

Die Seitenansicht verwendete die echten HTML-, CSS- und JavaScript-Kartenbausteine
des Projekts mit aus dem Emulator ausgelesenen Tickets. Keine nachgebaute Datumsanzeige,
keine Verbindung zur Live-Datenbank. Sämtliche sechs Auswahlfälle wurden geprüft.

Maschinenlesbare Nachweise: `feedback14_main_results.json`, `feedback14_stored_tickets.json`.
Testausgaben: `feedback14_regression.txt`, `feedback14_quota_results.txt`.
Quellcode: `n8n/code/deadline-resolver.js`; Tests: `tests/deadline_resolver.test.cjs`
und `tests/deadline_contract.test.cjs`. Die Nachbearbeitungsgründe ergänzt
`n8n/code/quota-planner.js`; Quellcode und Workflow-Exporte stimmen überein.

## Stand und verbleibende Abnahme

V2 und Kontingent werden ausschließlich als inaktive Entwürfe übernommen. Vorher
wurde der reguläre Stand gesichert und die Fachlogik mit Feedback 13 verglichen.
Zwischenzeitlich geänderte Editorpositionen und generierte Gmail-Node-IDs bleiben
erhalten. Der bisherige Collector bleibt pausiert; Fehler- und Statusworkflow
werden nicht geändert. Kein Commit oder Push in diesem Arbeitsschritt.

Feedback 14 bleibt bis zur gemeinsamen Live-Abnahme bei Feedback 16 offen:
Credentials/Projekt/Labels zuordnen und realen Mail-/KI-/Speicherdurchlauf prüfen.
Die Originalmail des Prüfers liegt nicht vor; die Videoreproduktion ist daher
ausdrücklich synthetisch und keine nachträgliche Behauptung über den konkreten Eingang.
