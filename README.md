# Join – Issue Collector V2 – Neuaufbau

[Live-Demo](https://andre-wojak.developerakademie.net/) · [Repository](https://github.com/andrewojak1618-debug/Join-with-n8n-implem.)

**[V2-Prüfansicht öffnen](https://andre-wojak.developerakademie.net/collector-v2.html)** · [n8n-Importdatei](n8n/issue-collector-v2.json) · [Knotenplan](docs/collector-v2-main-path.md)

Join verbindet ein gemeinsames Kanbanboard mit einem KI-gestützten E-Mail-Eingang.
Mitglieder und Gäste arbeiten mit denselben Aufgaben und Kontakten.

## Funktionen

- **Aufgaben:** erstellen, bearbeiten, zuweisen und zwischen Triage, To do, In progress, Await feedback und Done verschieben.
- **Details:** Priorität, Kategorie, Fälligkeit und Unteraufgaben mit Fortschritt anzeigen; Aufgaben nach Titel und Beschreibung suchen.
- **Kontakte:** Kontakte anlegen, bearbeiten und Aufgaben zuordnen.
- **Summary:** Aufgabenstände und nächste Fälligkeit überblicken.
- **Your Request:** Namen, E-Mail, Betreff und Nachricht in einen vorbereiteten Entwurf der eigenen Mail-App übernehmen. Der Nutzer versendet die Mail selbst.
- **E-Mail-Tickets:** eingehende Anliegen automatisch auswerten, validieren und als KI-generierte Karten in Triage ablegen.
- **Rückmeldungen:** frühzeitig den Eingang bestätigen und bei gespeicherten Statuswechseln den ursprünglichen Ersteller benachrichtigen.
- **Responsive Ansicht:** mobile Bedienung und begrenzte Inhaltsbreite auf großen Bildschirmen; öffentlich erreichbare Rechtsseiten.

## Umsetzung

| Bereich | Technik und Aufgabe |
| --- | --- |
| Oberfläche | HTML, CSS und JavaScript als Multi-Page-Anwendung mit gemeinsamen Templates und Komponenten |
| Anmeldung | Firebase Authentication für Mitglieder und anonymen Gastzugang |
| Daten | Firestore; UI, Stores und Firebase-Adapter sind getrennt |
| E-Mail-Eingang | n8n Collector V2 mit Gmail-Trigger und Filter gegen eigene bzw. automatische Antworten |
| KI | Ollama mit `qwen3:4b-instruct`; strukturierte Ticketdaten, anschließend fachliche Validierung |
| Kontingent | Separater Quota-Unterworkflow mit versionierten, atomaren Schreibvorgängen |
| Fehler | Separater Error-Workflow mit begrenzten technischen Berichten an die konfigurierte Betreiberadresse |
| Statusmails | Eigener Workflow verarbeitet gespeicherte Statusereignisse und deren Versandnachweise |

## Collector V2

1. Nachricht filtern und anhand ihrer Identität einmalig reservieren.
2. Eingangsbestätigung senden und Zustellnachweis speichern. Die Bestätigung verspricht noch kein Ticket.
3. Einen Tagesplatz reservieren: maximal zehn E-Mail-Tickets pro Tag, Zeitzone `Europe/Berlin`.
4. KI-Start zählen und die Nachricht auswerten. Ausdrückliche Priorität und benannte Unteraufgaben werden zusätzlich aus dem Originaltext übernommen.
5. Relative Lieferfristen anhand des Maileingangs auflösen; unbelegte oder widersprüchliche Angaben zur manuellen Prüfung aussteuern.
6. Ticket, Tageszähler und Reservierungsabschluss atomar speichern; danach die Mail als erledigt markieren und archivieren.

Vorhandene Reservierungen verhindern eine erneute Annahme derselben Nachricht.
Bei ausgeschöpftem Limit erfolgt keine KI-Auswertung. Unklare Speicher- oder
Versandergebnisse benötigen einen gezielten Abgleich statt eines blinden Neuversands.

## Projektstruktur

- `components/`: wiederverwendbare HTML-, CSS- und JavaScript-Bausteine.
- `n8n/collector-v2-quota.json`: Tageskontingent und atomarer Ticketabschluss.
- `n8n/collector-error-workflow.json`: technische Fehlerberichte.
- `n8n/collector-v2-recovery.json`: gezielte Wiederherstellung nach geprüftem Verarbeitungszustand.
- `n8n/status-notification-workflow.json`: Statusbenachrichtigungen.
- `n8n/code/`: separat lesbare Workflow-Logik; die Exporte enthalten den ausführbaren Code.
- `scripts/prepare-hosting.mjs`: erstellt die freigegebenen statischen Hosting-Dateien.
- `scripts/review-services/`: Startskript und Modell-/Workflow-Prüfung für den lokalen Betrieb.

## Betrieb

Die Website ist statisch gehostet. E-Mail-Verarbeitung benötigt zusätzlich laufendes
n8n und Ollama sowie gültige Gmail- und Firestore-Verbindungen. Beim Import werden
Projekt-/Label-Platzhalter und Credential-Zuordnungen lokal eingerichtet; die
Exporte enthalten keine Zugangsdaten. Quota- und Fehlerworkflow müssen vor dem
Hauptablauf verfügbar sein. Im Hauptworkflow die fünf Kontingent-Aufrufe und den
Fehlerworkflow den importierten IDs zuordnen. Erst dann den einzigen Gmail-Trigger
aktivieren. Private Konfiguration bleibt lokal.
