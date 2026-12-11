# Collector V2: Knotenplan

Stand: 11.12.2026. V2 ist aktiv; der bisherige Collector bleibt pausiert.
Aktuelle Veröffentlichung: bf2ed46f-9acd-4283-861e-c4577f9b3d36 (09.12.2026).
42 Knoten: 39 Ablaufknoten, zwei KI-Anbindungen und eine Hinweisnotiz.
Der portable Export heißt weiterhin issue-collector-v2-draft.json; sein inaktiver
Importzustand ist kein Abbild des Aktivierungszustands der Installation.

## Hauptpfad

| Abschnitt / tatsächliche Knoten | Datenfluss und Verantwortung |
| --- | --- |
| Gmail Trigger → Automatische Mails ausfiltern | Originalmail lesen; eigene/automatische Antworten und Schleifen aussortieren |
| Mail eindeutig kennzeichnen → Mail reservieren HTTP → Reservierung erfolgreich? | Stabile Mailidentität reservieren; vorhandene Reservierungen nicht erneut annehmen |
| Maildaten wiederherstellen → Eingangsbestätigung vorbereiten → Eingangsbestätigung senden → Bestätigung als versendet speichern | MIME-Bestätigung vor der KI senden; Versandnachweis speichern, noch kein Ticket versprechen |
| Maildaten nach Bestätigung bereitstellen → Tageslimit vorbereiten → Reservierung anfordern → Tagesplatz reservieren → Tageskontingent frei? | Kontext erhalten und Quota-Helfer aufrufen; Tagesplatz unter Limit 10 reservieren |
| KI-Start anfordern → KI-Start speichern → Maildaten mit Tagesplatz bereitstellen | KI-Versuch vor dem Modellaufruf nachvollziehbar zählen |
| Basic LLM Chain + Ollama Chat Model + Structured Output Parser | Originalmail in strukturierte Ticketdaten umsetzen |
| Ticketdaten vorbereiten → Lieferfrist auflösen → Ticketdaten prüfen → Ticketdaten gültig? | Relative Frist am ursprünglichen Eingang ausrichten; Felder, ausdrückliche Priorität und Unteraufgaben prüfen |
| Tageszähler für Abschluss lesen → Ticketabschluss vorbereiten → Ticket und Tageszähler speichern | Quota-Helfer schließt Ticket, Reservierung und Tageszähler atomar ab |
| Eingangsmail als erledigt markieren → Eingangsmail archivieren | Gmail-Ablage erst nach erfolgreichem Speicherabschluss |

## Abzweige und Helfer

- Kein Tagesplatz: Tageslimit erreicht speichern → Limitantwort vorbereiten →
  Limitantwort senden → Limitantwort als versendet speichern → Mail wegen Tageslimit markieren.
  Kein KI-Aufruf und kein Ticket.
- KI-Fehler: KI-Fehler freigeben → Tagesplatz nach KI-Fehler klären →
  KI-Verarbeitung fehlgeschlagen. Der separate Fehlerworkflow meldet den technischen Fehler.
- Ungültige Daten: Validierung freigeben → Tagesplatz nach Validierung klären →
  Mail zur manuellen Prüfung markieren → Validierung fehlgeschlagen.
- JoinCollectorV2Quota übernimmt Reservierung, KI-Start, Freigabe und atomaren Abschluss.
  Firestore-Dokumentversionen schützen vor konkurrierenden Schreibvorgängen.
- JoinCollectorV2Errors verarbeitet technische Fehler separat; Betreiberberichte gehen
  an die fest konfigurierte Adresse, nicht an den Absender einer Anfrage.
- Recovery ist ein gesonderter, inaktiver Ablauf für gezielt geprüfte Fälle.
  Unklare Speicher-/Versandergebnisse dürfen nicht blind wiederholt werden.
- Statusbenachrichtigungen gehören zum separaten Statusworkflow.

HTTP wird für versionierte Firestore-Schreibvorgänge und MIME-Versand mit
Anti-Schleifen-Headern verwendet; Gmail-Labels nutzen native Nodes.
Die Hinweisnotiz „Freigabe und offene Arbeitspakete“ enthält noch historischen
Entwurfstext. Maßgeblich für den Betrieb sind veröffentlichte Version und Aktivstatus.

## Validierung und Nachweise

Explizit beschriftete Unteraufgaben werden auch nach Satzgrenzen im Fließtext
übernommen, wenn die KI-Liste leer ist. Folgesätze, Zitatzeilen und unbeschriftete
Materialnennungen werden nicht als neue Liste interpretiert.

- [Produktiv-Mailtest](feedback16-production-mail-proof.json): Lauf 8526 erfolgreich,
  urgent, Holz/Schrauben, Frist 11.12., KI-Versuch 1, Tageszähler 1/10; Proton bestätigt.
- [Fließtext-Korrektur](feedback16-inline-subtasks-proof.json): danach veröffentlicht;
  341 lokale Tests und 24 isolierte Prüfungen des veröffentlichten Codes bestanden.
- [Umschaltung und Rückkehrweg](feedback16-v2-cutover.md).
- [Abnahmehistorie](feedback16-v2-acceptance.md).

Der frühere Produktiv-Mailtest liegt vor der Fließtext-Korrektur. Der neue automatische
[Fließtext-Mailtest 8653](feedback16-inline-mail-proof.json) vom 11.12. bestand die
Verarbeitung einschließlich frischer Ticket-/Zählerprüfung und Gmail-Versandnachweis.
Genau ein passender Proton-Empfang wurde am 11.12. vom Nutzer bestätigt. Feedback 16 bleibt offen.
