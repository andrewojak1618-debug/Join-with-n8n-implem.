# Feedback 16 – V2-Abnahme

## Stand 08.12.2026

Die manuelle Fortsetzung 8305 der Mail `V2-Endtest-0812-Proton-A` war erfolgreich:
Triage, urgent, Holz und Schrauben, Frist 10.12.2026. Tageszähler 1/10,
keine offene Reservierung. Genau eine Bestätigung mit unveränderter Zustell-ID.
Der ursprüngliche Lauf 8297 war am unveröffentlichten Quota-Helfer gestoppt.
Dies ist kein Nachweis eines frischen automatischen Gesamtlaufs.

## KI-Startzähler

Ursache: `aiAttemptCount` wurde auf 0 initialisiert, aber nie erhöht.
Die neue Quota-Aktion `start-ai` speichert unmittelbar vor dem Modellaufruf:

- `aiAttemptCount`: bisheriger Wert plus eins;
- `aiAttemptExecutionId`: ausführender n8n-Lauf als Wiedererkennungsmerkmal;
- `aiStartedAt`: Zeitpunkt des gespeicherten Startauftrags.

Der Zähler beschreibt einen dauerhaft gespeicherten KI-Startauftrag, nicht die
Anzahl intern vom Provider durchgeführter HTTP-Anfragen. Bei einem Absturz
zwischen Speicherung und Modellaufruf kann ein Startauftrag ohne Modellantwort
vorliegen. Ein KI-Fehler setzt den Zähler nicht zurück.

Versionierte Schreibbedingungen schützen Reservierung und Kontingent.
Nach einer verlorenen Schreibantwort wird derselbe Start erkannt und nicht
nochmals gezählt. Eine ausdrücklich neue Ausführung zählt erneut. Unbestätigte,
freigegebene oder fremde Reservierungen stoppen; Tageslimit und Duplikatpfad
erreichen den KI-Start nicht. Automatische Wiederholung der LLM-Node ist aus.
Bestätigungsfelder und Tageszähler werden dabei nicht verändert.

67 Tests bestanden, einschließlich sechs neuer Zähler-/Ablauftests.
Syntaxprüfung, Export-/Quellengleichheit und `git diff --check` bestanden.
Nachweis: `feedback16-ai-attempt-tests.json`.
Historische Datensätze mit 0 werden nicht rückwirkend als neuer KI-Aufruf gezählt.

## Vorbereiteter automatischer Test B

- Hauptworkflow: `JoinV2AutomaticMailTest`.
- Interner Helfer: `JoinV2AutomaticQuotaTest`.
- Eingang: `join-demo-andre@proton.me` an `jissuecollector@gmail.com`.
- Exakter Betreff: `V2-Automatik-0812-Proton-B`.
- Nativer Gmail-Trigger jede Minute; zusätzlicher exakter Absender-/Betrefffilter.
- Text: Holzregal bauen; Priorität hoch; Lieferfrist in zwei Tagen;
  Unteraufgaben als getrennte Zeilen Holz und Schrauben.

Beide Testworkflows und die aktualisierten ursprünglichen V2-Entwürfe sind
inaktiv importiert und mit den vorbereiteten Daten abgeglichen. Der alte
Collector bleibt pausiert. Aktivierung des automatischen Tests benötigt noch
ausdrückliche Freigabe. Noch keine Testmail B senden.

Nach Freigabe: Helfer veröffentlichen, eng gefilterten Hauptworkflow aktivieren,
Triggerregistrierung und Pausierung des alten Collectors prüfen. Erst dann
Testmail senden. Erwartet: genau eine frühe Bestätigung, genau ein Ticket,
urgent, Holz/Schrauben, korrekte relative Frist, `aiAttemptCount=1`, Tageszähler
um eins erhöht (bei unverändertem Ausgangsstand 2/10), reserviert 0 und Ablage.
Danach Testeingang wieder pausieren. Statusmail, negative Fälle, Startprüfung
und endgültige Umschaltung bleiben getrennte Abnahmepunkte. Feedback 16 und 09
bleiben offen; kein Commit, Push oder Frontend-Deployment in diesem Schritt.

## KI-Fehlerbericht korrigiert – 08.12.2026

Der Abschlussknoten `KI-Verarbeitung fehlgeschlagen` fehlte in der Allowlist.
Er ist jetzt zugelassen und verwendet die konkrete KI-Diagnose zur Prüfung von
Modellverfügbarkeit und Ausführung. Quelle und bereinigter Workflow-Export sind
synchronisiert; 17 gezielte Tests, Syntaxprüfung und Diff-Prüfung bestanden.

Der bestehende Fehlerworkflow wurde gesichert und als Version
`28b3cbdc-925e-45fb-9033-719c4252dee6` veröffentlicht. Retest 8390 verarbeitet
das aufgezeichnete Error-Trigger-Ereignis aus KI-Fehlerlauf 8369 erneut und
sendet genau einen korrigierten Testbericht über Gmail (HTTP 200). Das ist
ein Bericht-Retest, kein neuer vollständiger KI-Fehlerlauf. Richtiger Knoten
und Diagnose sowie fehlende Rohfehlerdaten geprüft. Proton-Empfang vom Nutzer bestätigt: genau eine Mail mit korrektem Knoten.
Nachweis: `feedback16-error-report-retest.json`. Alt-Collector bleibt pausiert.

## Export-/Importabgleich – 08.12.2026

Hauptworkflow (42 Knoten), Quota (8) und Fehlerworkflow (3) stimmen semantisch
mit den entsprechenden n8n-Ständen überein. Abweichungen beschränken sich auf
JSON-Schlüsselreihenfolge und zwei ausgelassene `neverError=false`-Standardwerte.
Alle drei bereinigten Exporte enthalten keine Credential-Zuordnungen und keine
Testpins. Import unter neuen Prüf-IDs erfolgreich; Nodes, Verbindungen und
Einstellungen exakt rückverglichen. Prüfkopien bleiben unveröffentlicht.
Dies bestätigt die Vorlagen, nicht die endgültige Produktivkonfiguration oder
Umschaltung. Nachweis: `feedback16-export-import-proof.json`. Als Nächstes
steht die V2-Startprüfung mit Neustart/Kaltstartmessung aus.

## V2-Startprüfung, Neustart und Modellkaltstart – 09.12.2026

Die bisherige Prüfung war fest an die veröffentlichte Alt-Collector-Version
gebunden. Sie prüft nun explizit JoinV2AutomaticMailTest: bei Veröffentlichung
die veröffentlichte Version, sonst den pausierten Testentwurf. Modellname,
Quota-Referenzen und veröffentlichter Fehlerworkflow werden geprüft. Ein aktiver
Alt-Collector führt zum Abbruch. Die Prüfung aktiviert keine Workflows.
Repository und tatsächlich von der Windows-Startaufgabe verwendete Kopie sind
synchron. 11 Tests sowie Syntax- und Diff-Prüfung bestanden.

n8n-Container und Ollama-Prozess neu gestartet. Vorher keine laufende
n8n-Ausführung; vor Modellprobe 0 geladene Modelle, neue Ollama-Prozess-ID.
Installiertes Startskript: Exit 0; Gesamtdauer 60,421 s. Echter synthetischer
Modellaufruf aus n8n: HTTP 200, 29,161 s, davon 28,707 s Modellladezeit.
Warmprobe: 0,395 s. Nach mehr als fünf Minuten Leerlauf wurde das Modell erneut
geladen (29,463 s); das ist erwartete Ladezeit, kein Verbindungsfehler.
n8n /healthz/readiness meldet ok. Alt-Collector und V2-Test bleiben pausiert,
Quota und Fehlerworkflow behalten exakt ihre veröffentlichten Versionen.

Dies ist ein Diensteneustart und Modellkaltstart, kein Windows-Neustart und
kein neuer Maildurchlauf. Die Startprüfung bestätigt keine Gmail-/Firestore-
Berechtigungen oder Produktionsfreigabe. Nachweis: feedback16-startup-proof.json.
Offen bleiben Produktivkonfiguration, kontrollierte Umschaltung und abschließende
Dokumentation/Übergabe. Feedback 16 bleibt offen; Alt-Collector bleibt pausiert.

## Produktivkonfiguration vorbereitet – 09.12.2026

Ursprünglicher V2-Hauptworkflow und Quota mit aktuellen bestehenden Credential-
Referenzen sowie geprüften Projekt-/Labelwerten konfiguriert und inaktiv importiert.
42/8 Knoten, keine Pins/Platzhalter im lokalen Import; Rückvergleich exakt.
Fehlerworkflow ist bereits exakt an JoinCollectorV2Draft gebunden. Ausführende
Parameter entsprechen dem erfolgreichen Test B, abgesehen vom vorgesehenen
allgemeinen Eingang und der ursprünglichen Quota-ID. 73 Regressionstests bestanden.
Repository-Export bleibt credentialfrei/portabel; Hinweisnotiz aktualisiert.

Gmail-Konto, Labels und STANDARD-Datenbankzugriff erneut rein lesend bestätigt.
Sechs gezielte lokale Sicherungen vorhanden. Umschalt- und Rückkehrplan samt
zustandsabhängiger Behandlung älterer Mails: feedback16-v2-cutover.md.
Konfigurationsnachweis: feedback16-production-config-proof.json.

Noch keine Aktivierung und keine Verarbeitung alter Mails. Original-Quota noch
unveröffentlicht; Startprüfung bleibt bis zur Umschaltung auf Test B eingestellt.
Alt-Collector und V2-Hauptworkflow pausiert. Feedback 16 bleibt offen.

## Rückstandsinventur – 09.12.2026

Rein lesende Gmail-Suche ab 06.12.2026 00:00 MEZ bis zum im JSON festgehaltenen
Stichtag; vorsorglich der gesamte Pausentag, einschließlich archivierter Mails,
Spam und Papierkorb, ohne Gesendet/Entwürfe. Neun Suchtreffer, keine weitere
Ergebnisseite. Eine Google-Systemmail hat trotz Suchtreffer ein internalDate
vom 22.11.; Suchzugehörigkeit belegt hier nicht den tatsächlichen Pauseneingang.

- Sieben Vorgänge: Ticket und Reservierung vorhanden, completed, Bestätigung
  sent mit passender Gmail-ID; erledigt markiert und archiviert. Kein Replay.
- Feedback11-Eingang-vor-KI-0612-A: keine produktive Reservierung/kein Ticket,
  wie für den isolierten Test vorgesehen. Separater Nachweis in
  issue-collector-feedback11-tests: processing, confirmationStatus sent,
  executionId 7879. Genau eine passende Bestätigung vorhanden. Test durfte
  ausdrücklich kein produktives Ticket erzeugen; nicht nachverarbeiten.
- Google-Systemmail: keine Reservierung, kein Ticket, keine Bestätigung;
  tatsächlicher V2-Filter schließt sie aus.

Acht menschliche Mails haben jeweils genau eine Eingangsbestätigung. Zwei
zusätzliche gesendete Nachrichten sind passende Statusmails (Test B und
Neustart-Endtest); keine doppelten Bestätigungen. Das ist Gmail-Versandnachweis,
keine neue unabhängige Proton-Empfangsbestätigung. Historischer aiAttemptCount=0
bei Test A bleibt erhalten und ist kein Anlass für einen neuen KI-Aufruf.

Gesamter aktueller Posteingang: fünf Einträge, davon die beiden obigen offenen
Einträge und drei ältere außerhalb der Suchauswahl. Metadaten: zwei weitere
Google-Systemmails und Feedback04-Final-2311-D vom 23.11. Dessen Verarbeitungs-
zustand wurde in diesem Pausenabgleich nicht abgenommen; nicht blind nachholen.
Keine neue unverarbeitete menschliche Anfrage in der geprüften Auswahl gefunden.

Ein Metadatenlauf (8467) scheiterte am Verbindungsabbruch; begrenzte Wiederholung
nur der GET-Prüfung erfolgreich. Keine Mails versendet, keine Labels oder
Firestore-Dokumente geändert. Alle Leseprüfungen inaktiv. Alt-Collector und
V2-Eingänge weiterhin pausiert. Nachweis: feedback16-backlog-proof.json.
Feedback 16 bleibt offen; vor Aktivierung Testmail-Ausschluss/Nachbearbeitung
konkret festlegen, Quota veröffentlichen und Startprüfung auf endgültige ID
umstellen. Kein pauschaler Rückstandslauf und kein Zurücksetzen des Cursors.

## Älterer Feedback-04-Test – 09.12.2026

Feedback04-Final-2311-D vom 23.11.2026 ist kein unberührter Eingang:
Die Reservierung steht auf manual_review, quotaState auf released, aiAttemptCount auf 1.
Das zugehörige Ticket fehlt (404). Gmail trägt weiter zu bearbeiten/INBOX.
Die gespeicherte Rückmeldung 1a208fed083ea20c ist vorhanden (200/SENT),
Betreff „Join - Nachricht erhalten“. Sie kündigt eine Teamprüfung an, kein Ticket.
Die Suche nach der Ticketreferenz lieferte keinen Versandtreffer; der direkte
Abruf der gespeicherten manualReplyMessageId belegt jedoch die Rückmeldung.

Inhaltlicher Befund: Die Originalmail fordert klar eine Namenssuche in der
Kontaktübersicht. Die historische Begründung „Kein belegbares fachliches Anliegen“
ist damit nicht plausibel. Ausführung 6245 ist in der aktuellen n8n-Historie nicht
mehr vorhanden; genaue damalige Ursache nicht rekonstruierbar. Der Fall bleibt
als manuell zu entscheidender Altfall offen, nicht als erfolgreiches Ticket.
Vor Umschaltung gezielt entscheiden, ob dieser historische Test abgeschlossen
oder kontrolliert weiterbearbeitet werden soll; kein blindes Replay.

Rein lesend geprüft: kein Versand, keine Label-/Firestore-Änderung. Alt-Collector,
V2-Hauptablauf und ursprünglicher Quota-Helfer sind weiterhin inaktiv, ohne
aktive Version. Nachweis: feedback16-feedback04-proof.json. Feedback 16 bleibt offen.

## Historischer Abschluss und Umschaltvorbereitung – 09.12.2026

Auf ausdrückliche Nutzeranweisung Feedback04-Final-2311-D abgeschlossen:
status historical_test_closed, previousStatus manual_review, closedAt und
Abschlussgrund ergänzt. Versionsgesicherter PATCH erfolgreich. Vergleich mit
Sicherung: Von vorhandenen Feldern nur status geändert; Quota released und
Zustellnachweis unverändert. Gmail erledigt (Label_1), nicht mehr INBOX/Label_2.
Kein Mailversand, kein Ticket angelegt. Historische Fehlklassifikation bleibt
als Nachweis erhalten. Bestehende Reservierung schützt weiterhin vor Duplikaten.

Ursprünglichen Quota-Helfer gezielt gesichert und veröffentlicht:
410718bd-c845-45fc-9b8b-9bb6f256818b. Vorher keine laufenden/wartenden
Ausführungen; n8n für Wirksamkeit neu gestartet. Alt-Collector, V2-Hauptablauf
und Test-B-Eingang bleiben pausiert; Fehler- und Statusworkflow weiter aktiv.
Startprüfung im Repository und tatsächlich verwendeter Betriebskopie auf
JoinCollectorV2Draft umgestellt. 11/11 Tests bestanden. Echte Ollama-Probe
mit qwen3:4b-instruct erfolgreich, 35,026 Sekunden, inklusive Modellladen.
Keine neue Mailabnahme behauptet.

Nächster Schritt: Kontrollierte Aktivierung des V2-Hauptablaufs und frischer
automatischer Proton-Endtest. Vor Aktivierung aktuellen Eingang erneut abgrenzen;
isolierten Feedback-11-Test nicht produktiv verarbeiten. Feedback 16 bleibt offen.
Nachweis: feedback16-cutover-preparation-proof.json.

## V2-Hauptablauf aktiviert – 09.12.2026

Nach ausdrücklicher Nutzerfreigabe JoinCollectorV2Draft veröffentlicht:
f680d8e5-8bf9-4739-a721-7f69f566cb24. Frische Sicherung lokal; Nodes,
Verbindungen und Einstellungen exakt wie geprüfter vorbereiteter Import.
Seit letzter Inventur keine neuen Mails. Vier bekannte Inbox-Einträge:
isolierter Feedback-11-Test und drei Systemmails; keine Rückstandsverarbeitung.
Vor Aktivierung staticData null; nach n8n-Neustart Gmail-Cursor initialisiert
(1796842411). Genau ein aktiver Gmail-Workflow: JoinCollectorV2Draft.
Alt-Collector und Test-B-Eingang bleiben pausiert.

Veröffentlichte Version deckte Prüfskriptfehler auf: workflow_history besitzt
keine settings-Spalte. Korrigiert: veröffentlichte Nodes aus Historie, aktuelle
Workflow-Einstellungen aus workflow_entity. Testmock bildet reales Schema nun
ab. 11 Tests bestanden; echte Probe anschließend erfolgreich (29,153 Sekunden).
Dies bestätigt nicht den noch ausstehenden vollständigen Maildurchlauf.

Proton-Endtest vorbereitet: V2-Produktiv-Endtest-0912-Proton-A. Aufgabe Holzregal
bauen, Priorität hoch, Lieferfrist in zwei Tagen, Unteraufgaben Holz/Schrauben.
Erwartet: genau eine frühe Bestätigung, genau ein Triage-Ticket mit urgent,
zwei offenen Unteraufgaben, Frist 11.12. bei Eingang 09.12. Europe/Berlin,
aiAttemptCount 1, Tageszähler +1 und reservedCount 0, erledigt/archiviert.
Noch keine neue Testmail gesendet oder abgenommen. Feedback 16 bleibt offen.
Nachweis: feedback16-v2-activation-proof.json.

## Automatischer Produktiv-Endtest bestanden – 09.12.2026

V2-Produktiv-Endtest-0912-Proton-A: Ausführung 8526, mode trigger, success.
19:57:47,858 bis 19:59:38,247 MEZ, 110,389 Sekunden. Mail eingegangen
19:57:30; Versandantwort der frühen Bestätigung 19:57:48,848 (ca. 18,85 s
ab Eingang, 0,99 s ab Laufstart), vor LLM-Start 19:57:51,627.
Genau ein Gmail-Versandtreffer zur Referenz, gespeicherte ID 1a25c2b413367397
direkt als SENT geprüft. Nutzer bestätigt genau eine passende Proton-Mail;
Screenshot zeigt richtige Referenz und 19:57.

Ticket mail-b1ee38f94e0cacadaf83b4052067d2f7f6b04afc1768c73f82da2c99bca9a072
frisch aus Firestore gelesen: Bau eines Holzregals, triage, urgent, exakt
Holz und Schrauben (beide offen), dueDate 2026-12-11. aiAttemptCount 1,
aiAttemptExecutionId 8526. Reservierung und quotaState completed. Tagesdokument
09.12. im Lauf neu angelegt, danach completedCount 1, reservedCount 0, Limit 10.
Gmail erledigt/archiviert: Label_1 und UNREAD, kein INBOX. Alt-Collector pausiert.

Nachweis: feedback16-production-mail-proof.json. Feedback 16 bleibt offen;
dieser Test ersetzt nicht den abschließenden Dokumentations-/Gesamtabgleich.

## Unteraufgaben im Fließtext – 09.12.2026

Ausdrücklich beschriftete Unteraufgaben nach einer Satzgrenze werden nun auch
bei leerer KI-Unteraufgabenliste übernommen. Folgesätze werden nicht als Teil
der Liste erfasst; Dezimalmaße sowie nummerierte und unnummerierte Listen
bleiben erhalten. Zitatzeilen, negierte Überschriften und bloße Materialnennungen
erzeugen keine automatische Liste. Keine allgemeine freie Sprachinterpretation
behauptet: der ergänzende Parser verarbeitet explizit beschriftete Listen.

16 neue Tests, gesamte lokale Regression 341/341. Nach Veröffentlichung 24/24
isolierte Nachtests gegen den tatsächlich veröffentlichten Node-Code, einschließlich
Schreibplan für urgent sowie Holz/Schrauben. Kein echter Mailversand oder Write.
Ein Export-Standardwert neverError=false fehlt in n8n erwartungsgemäß; der lokale
Nachtest berücksichtigt diesen Standard, ohne die Versandkonfiguration zu ändern.

V2 über die Oberfläche veröffentlicht: bf2ed46f-9acd-4283-861e-c4577f9b3d36.
Vorherige Version gesichert. Nur Ticketdaten prüfen geändert; Quelle, Export und
veröffentlichter Code exakt gleich. Verbindungen und Einstellungen unverändert.
V2 aktiv und einziger aktiver Gmail-Eingang; Alt-Collector weiterhin pausiert.

README auf kurze Funktions-/Umsetzungsübersicht reduziert. Strukturprüfung über
67 Browser-/Workflow-Quellen bzw. Code-Nodes: keine unzulässigen Längen oder
Produktionslogs; getBoardTaskTemplate fällt unter die HTML-Template-Ausnahme.
Dokumentation von fünf bestehenden Validierungshelfern vervollständigt. Syntax,
Publikationswortlaut und unveränderter IC-01-Nachweis geprüft. Keine neue visuelle
oder vollständige Mailabnahme; kein Commit/Push. Feedback 16 bleibt offen.
Nachweis: feedback16-inline-subtasks-proof.json.

## Dokumentations- und Versionsabgleich – 11.12.2026

Knotenplan auf 42 Knoten einschließlich Quota-Aufrufen, KI-Zähler, Fristauflösung
und Fehlerabzweigen aktualisiert. Umschaltdokument beschreibt die bereits erfolgte
Aktivierung und spätere Fließtext-Korrektur; historische Zwischenbelege bleiben erhalten.
341/341 lokale Tests erneut bestanden; Diff ohne Whitespacefehler. V2-Version
bf2ed46f-9acd-4283-861e-c4577f9b3d36 aktiv, alter Collector pausiert (rein lesend geprüft).
Versionierungsplan und Dateimanifest vorbereitet; kein Staging, Commit oder Push.
Neuer Proton-Gesamttest nach Korrektur und abschließende Inhalts-/Stagingprüfung offen.
Siehe feedback16-versioning-plan.md. Feedback 16 bleibt offen.

## Automatischer Fließtext-Gesamttest – 11.12.2026

Lauf 8653 (trigger) erfolgreich, 20:43:48,003–20:46:12,390 MEZ, 144,387 s.
Frische Firestore-GETs bestätigen Triage-Ticket mit urgent, Holz und Schrauben
(beide offen), Frist 13.12., aiAttemptCount 1; Reservierung und quotaState completed.
Vor Abschluss completedCount 0/reservedCount 1, danach frisch 1/0 bei Limit 10.
KI lieferte eine gemeinsame Unteraufgabe „Holz und Schrauben“; die Validierung
übernahm die zwei ausdrücklich benannten Einträge getrennt. Folgesatz nicht übernommen.
Genau eine passende Gmail-Bestätigung als SENT und Empfänger Proton geprüft;
Versandantwort 20:43:48,880, vor Modellstart 20:43:51,386. Proton-Empfang noch
ausstehend. Originalmail erledigt/archiviert. V2 aktiv; Alt-Collector pausiert.
Kein manueller Replay, keine produktiven Schreibzugriffe durch den Leseaudit.
Nachweis: feedback16-inline-mail-proof.json. Versionsmanifest vor Commit erneuern.

## Proton-Empfang und Nachweiskonsolidierung – 11.12.2026

Nutzer bestätigt genau eine passende Bestätigung für Lauf 8653. Damit ist der
aktuelle positive Mailtest auch empfangsseitig belegt. Fünf bisher lokale JSON-
Nachweise und der ergänzte Emulator-Test übernommen; historische Zeitstände und
Testgrenzen erhalten. Absolute Testpfade portabel gemacht, keine neue Emulator-
Abnahme behauptet. Siehe feedback16-evidence-index.md. V2/Alt-Collector unverändert.
