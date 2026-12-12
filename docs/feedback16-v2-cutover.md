# V2: Konfiguration und kontrollierte Umschaltung

Stand 12.12.2026 · [Join – Issue Collector V2 – Neuaufbau](../n8n/issue-collector-v2.json) ist der einzige aktive Join-Maileingang.

Aktuelle Veröffentlichung: bf2ed46f-9acd-4283-861e-c4577f9b3d36.
Der Editor und der Export enthalten 41 Knoten. Die veröffentlichte Version enthält zusätzlich eine historische Notiz ohne Ausführungslogik.

## Geprüfte Konfiguration

| Bestandteil | Festgelegter Stand |
| --- | --- |
| Hauptworkflow | JoinCollectorV2Draft, 41 ausführende Knoten, aktiv |
| Kontingent | JoinCollectorV2Quota, 8 Knoten, veröffentlicht |
| Fehlerworkflow | JoinCollectorV2Errors, bereits veröffentlicht |
| Fehlerquelle | exakt JoinCollectorV2Draft |
| Gmail | jissuecollector@gmail.com; vorhandene OAuth-Zuordnung |
| Firestore | join-n8n-andre-2026 / (default), STANDARD |
| Labels | erledigt = Label_1; zu bearbeiten = Label_2 |
| Modell | qwen3:4b-instruct; vorhandene Ollama-Zuordnung |
| Tageslimit / Zeitzone | 10 / Europe/Berlin |

Gmail-Konto, Labels und Datenbankzugriff am 09.12. erneut rein lesend geprüft.
Die ursprünglichen V2-Entwürfe sind mit vorhandenen Credential-Referenzen
konfiguriert und inaktiv importiert. Nodes, Verbindungen und Einstellungen
exakt rückverglichen; keine Pins, keine Konfigurationsplatzhalter im lokalen
betriebsfertigen Import. Der Repository-Export bleibt credentialfrei und
enthält portable Projekt-/Label-Platzhalter. Lokale private Importe und
Sicherungen gehören nicht ins Repository.

Die ausführenden Node-Parameter stimmen mit dem bestandenen Mailtest B überein,
ausgenommen der beabsichtigte allgemeine Gmail-Eingang und die ursprüngliche
Quota-ID. Der ausschließlich für Test B verwendete Zusatzfilter entfällt.
Der Schutzfilter gegen automatische Mails bleibt erhalten. 73 Regressionstests
bestanden. Das ist keine neue automatische Mailabnahme des allgemeinen Eingangs.
Nachweis: feedback16-production-config-proof.json.

## Durchgeführte Umschaltung und Verfahren für spätere Wechsel

Die Freigabe und Aktivierung erfolgten am 09.12. (feedback16-v2-activation-proof.json).
Der anschließende automatische Lauf 8526 bestand einschließlich Proton-Empfang
(feedback16-production-mail-proof.json). Am selben Tag wurde ausschließlich die
Ticketvalidierung aktualisiert (feedback16-inline-subtasks-proof.json).
Die folgenden Schritte dokumentieren das Verfahren, nicht eine neue Aktivierungsfreigabe.

1. Wartungszeitpunkt festhalten; aktuelle gezielte Workflow-Sicherungen und
   veröffentlichte Versionskennungen erfassen. Keine laufenden Collector-
   Ausführungen. Sämtliche Mail-Testeingänge bleiben pausiert.
2. Eingangsmails bis zu diesem Zeitpunkt rein lesend inventarisieren: Gmail-ID,
   RFC-Message-ID, Empfangszeit, Labels und vorhandener Verarbeitungsnachweis.
   Liste lokal privat halten; noch keine Mails verarbeiten oder umetikettieren.
3. Ursprünglichen internen Quota-Helfer veröffentlichen, Fehlerworkflow und
   dessen exakte Quellenzuordnung prüfen. Noch keinen Hauptworkflow aktivieren.
4. Startprüfung für JoinCollectorV2Draft und Modellprobe ausführen.
5. Erst nach Freigabe den Hauptworkflow veröffentlichen. Trigger und effektive
   veröffentlichte Version kontrollieren; nur ein Collector-Maileingang aktiv.
6. Eine neue, eindeutig bezeichnete Proton-Mail über den automatischen Eingang
   testen: frühe Bestätigung, genau ein Ticket, Priorität/Unteraufgaben/Frist,
   KI-Versuchszähler, Tageszähler und Ablage. Fehlerbericht und Statusworkflow
   gehören weiterhin zum Gesamtabgleich. Zeiten und Proton-Empfang festhalten.
7. Bei Erfolg Beobachtungszeitraum/Testfenster vereinbaren. Erst danach die
   freigegebenen älteren Mails gezielt nachbearbeiten. Bei Fehler sofort den
   neuen Eingang pausieren und den Rückkehrweg verwenden.

## Während der Pause eingegangene Mails

Die installierte Gmail-Trigger-Implementierung initialisiert lastTimeChecked
bei einem neuen automatischen Start mit der aktuellen Zeit und setzt diese als
receivedAfter. Deshalb ist die Aktivierung kein vollständiger Rückstandslauf.
Bei einem bestehenden Cursor können dagegen ältere Fenster erneut gelesen
werden. Trigger-Cursor niemals pauschal zurücksetzen, um einen Rückstand zu
verarbeiten; nicht allein auf UNREAD oder INBOX als Verarbeitungsstatus vertrauen.

| Vorhandener Zustand | Vorgehen |
| --- | --- |
| Ticket / Reservierung completed | Nicht neu verarbeiten; bei fehlender Ablage nur diese separat prüfen |
| Keine Reservierung und kein Zustellnachweis | Nach Freigabe genau diese Originalmail regulär verarbeiten |
| Bestätigung bereits sent, Verarbeitung offen | Gezielte Fortsetzung ab belegtem Zustand; Bestätigungsnodes überspringen |
| Versand pending oder Ausgang unklar | Zuerst Gmail-Zustellung abgleichen; kein blindes erneutes Senden |
| Speicherabschluss unklar / Platz reserviert | Ticket, Reservierung, Dokumentversionen und ursprünglichen Zählertag abgleichen; gezielte Recovery |
| limit_reached / manual_review | Fachliche Entscheidung und separaten Wiederaufnahmeplan festhalten |
| Automatische Antwort / Systemmail | Durch vorhandenen Filter ausschließen |

Originale Message-ID und Empfangszeit beibehalten, damit Duplikatschlüssel und
relative Frist nicht verändert werden. Bestehende Reservierungen, Tageszähler
und Zustellnachweise nicht löschen oder zurücksetzen. Bereits reservierte
Vorgänge behalten ihren ursprünglichen Zählertag. Neue Annahmen unterliegen dem
aktuellen Tageslimit. Rückstandsinventur abgeschlossen (feedback16-backlog-proof.json). Älterer
Feedback-04-Test auf Nutzeranweisung historisch abgeschlossen, ohne Neuversand.
Feedback-11 bleibt isolierter Bestätigungstest ohne Produktionsticket. Bei einem späteren Wechsel neue Eingänge seit dem jeweiligen Inventurstichtag erneut abgrenzen.

## Rückkehrweg

- V2-Hauptworkflow zuerst pausieren; laufende Ausführungen erfassen und geordnet
  beenden lassen bzw. einzeln untersuchen. Nicht während unklarer Writes neu senden.
- Gesicherte V2-Version bei Bedarf inaktiv wiederherstellen und gezielt vergleichen;
  veröffentlichte Helferversionen nur ohne laufende abhängige Ausführung ändern.
- Bereits erzeugte Tickets, Reservierungen, Zähler und Zustellnachweise behalten.
  Workflow-Rollback ist kein Datenbank-Rollback.
- Eine spätere erneute Aktivierung erst nach Korrektur und gezieltem Wiederholungstest.

## Sicherung und Übergabe

Vor einem Wechsel den aktuellen V2-Stand und die Helfer lokal sichern. Private Sicherungen gehören nicht ins Repository.

[Übergabe und aktuelle Testgrenzen](feedback09-uebergabe-2026-12-12.md)
