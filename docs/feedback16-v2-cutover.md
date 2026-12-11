# V2: Konfiguration und kontrollierte Umschaltung

Stand: 11.12.2026. **V2 seit 09.12. aktiv; bisheriger Collector pausiert. Feedback 16 bleibt offen.**

Aktuelle Veröffentlichung: bf2ed46f-9acd-4283-861e-c4577f9b3d36.
Aktivzustände am 11.12. rein lesend in n8n bestätigt; keine Umschaltung vorgenommen.

## Geprüfte Konfiguration

| Bestandteil | Festgelegter Stand |
| --- | --- |
| Hauptworkflow | JoinCollectorV2Draft, 42 Knoten, aktiv |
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
   Ausführungen. Alt-Collector und sämtliche Mail-Testeingänge bleiben pausiert.
2. Eingangsmails bis zu diesem Zeitpunkt rein lesend inventarisieren: Gmail-ID,
   RFC-Message-ID, Empfangszeit, Labels und vorhandener Verarbeitungsnachweis.
   Liste lokal privat halten; noch keine Mails verarbeiten oder umetikettieren.
3. Ursprünglichen internen Quota-Helfer veröffentlichen, Fehlerworkflow und
   dessen exakte Quellenzuordnung prüfen. Noch keinen Hauptworkflow aktivieren.
4. Startprüfung gezielt von JoinV2AutomaticMailTest auf JoinCollectorV2Draft
   umstellen, Regression sowie echte Modellprobe ausführen. Die installierte Startprüfung prüft seit 09.12. die endgültige V2-ID;
   11 Tests und echte Modellprobe bestanden.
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
- Kein automatischer Rückfall auf den alten Collector. Er bleibt pausiert.
- Gesicherte V2-Version bei Bedarf inaktiv wiederherstellen und gezielt vergleichen;
  veröffentlichte Helferversionen nur ohne laufende abhängige Ausführung ändern.
- Bereits erzeugte Tickets, Reservierungen, Zähler und Zustellnachweise behalten.
  Workflow-Rollback ist kein Datenbank-Rollback.
- Eine spätere erneute Aktivierung erst nach Korrektur und gezieltem Wiederholungstest.

## Sicherung und verbleibende Schritte

Sechs gezielte Exporte liegen lokal unter operations/join-review als
feedback16-config-<Workflow-ID>-private.json. Sie sichern Alt-Collector,
ursprünglichen V2-Hauptworkflow/Quota/Fehlerworkflow und beide Test-B-Workflows.
Der vorbereitete lokale Import heißt feedback16-production-prepared-private.json.
Keine entschlüsselten Credentials exportiert. Bei späterer Umschaltung erneut
frisch sichern; diese Sicherungen sind keine vollständige n8n-Datenbanksicherung.

Erledigt: Rückstandsinventur, historischer Feedback-04-Abschluss, ursprünglicher
Quota-Helfer, Startprüfung, kontrollierte V2-Aktivierung und Produktiv-Mailtest 8526.
Die spätere Fließtext-Korrektur ist veröffentlicht; 341 lokale Tests sowie 24
isolierte Prüfungen des veröffentlichten Codes bestanden am 09.12.

Neuer Fließtext-Mailtest 8653 am 11.12. erfolgreich einschließlich Ticket-/Zählerprüfung
und Gmail-Versandnachweis (feedback16-inline-mail-proof.json).
Proton-Empfang am 11.12. vom Nutzer genau einmal bestätigt.
Offen: abschließende
Versionierung der gesammelten Änderungen und Übergabe an Feedback 09/Testfenster.
Knotenplan und dieses Dokument wurden am 11.12. aktualisiert. Der Aktivierungsbeleg
enthält bewusst den damaligen Zwischenstand „pending“; der spätere Mailbeleg
belegt den Abschluss. Historische Nachweise werden nicht rückwirkend umgeschrieben.

Die lokale Sicherung v2-inline-before-private.json hält den Stand vor der
Fließtext-Korrektur fest. Sie ersetzt keine vollständige n8n-Datenbanksicherung.
Vor einem zukünftigen Wechsel frisch sichern. Versionierungsumfang und Grenzen:
[Versionsvorbereitung](feedback16-versioning-plan.md).
