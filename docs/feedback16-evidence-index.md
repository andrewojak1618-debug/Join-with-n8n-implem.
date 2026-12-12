# Feedback 16: Abnahmenachweise

Stand 12.12.2026 · [Übergabe an Feedback 09](feedback09-uebergabe-2026-12-12.md) · [Mail- und Statusnachweis](feedback16-mail-status-2026-12-12.json)

Die Läufe 8894, 8899, 8903 und 8904 belegen Ticketanlage, Zähler und Statuswechsel. Der Tester bestätigte beide Mails jeweils einmal in Proton. [Hauptworkflow V2](../n8n/issue-collector-v2.json). Einreichung, Testfenster und Freigabe bleiben offen.

## Historischer Prüfstand vor dem Push vom 11.12.2026

Stand: 11.12.2026. Historische Ergebnisse sind keine erneuten Testläufe.

| Prüfung | Nachweis | Einordnung |
| --- | --- | --- |
| Automatik B, 8329 | [Automatik](feedback16-automatic-proof.json) | 08.12., vor späterer Fließtext-Korrektur |
| Duplikat, 8344 | [Duplikat](feedback16-duplicate-proof.json) | Sequenzieller Replay, keine unbegrenzte Zustellgarantie |
| Statusmail, 8349 | [Status](feedback16-status-proof.json) | Genau einmal in Proton bestätigt; damaliges Testticket |
| Limit/KI/Speicherung | [Negativtests](feedback16-negative-proof.json) | 72 lokale und 14 Emulatorprüfungen vom 08.12.; nicht heute erneut ausgeführt |
| Vollständige Fehlerläufe | [Fehlerläufe](feedback16-fault-proof.json) | Synthetische Eingänge, deterministische Fehler, Emulator, echte Mails; Proton bestätigt |
| Korrigierter Betreiberbericht, 8390 | [Retest](feedback16-error-report-retest.json) | Behebt den im vorigen historischen Beleg noch offenen unbekannten Knoten |
| Produktiv-Endtest, 8526 | [Produktivtest](feedback16-production-mail-proof.json) | 09.12., vor Fließtext-Korrektur |
| Fließtext-Korrektur | [Regression](feedback16-inline-subtasks-proof.json) | 341 lokale und 24 Prüfungen veröffentlichten Codes vom 09.12. |
| Aktueller Fließtext-Gesamttest, 8653 | [Mailtest](feedback16-inline-mail-proof.json) | 11.12., Ticket/Zähler frisch geprüft und genau ein Proton-Empfang bestätigt |

Die fünf zuvor nur lokal liegenden JSON-Nachweise sind nun in docs übernommen.
Ihre damaligen offenen Punkte bleiben historisch erhalten; spätere Belege ergänzen
sie, insbesondere Betreiberbericht-Retest und Produktivumschaltung.

Der ergänzte Emulator-Test liegt unter tests/integration/feedback16/quota-negative.test.cjs.
Lokale absolute Pfade wurden durch repository-relative Pfade ersetzt. Er enthält
12 übernommene Fälle und zwei zusätzliche Fehlerfälle (14 insgesamt, nicht 14 neue).
Er benötigt den Firestore-Emulator auf 127.0.0.1:8793 und verwendet ausschließlich
ein zufälliges demo-Projekt. Aufruf bei laufendem Emulator:

    node --test tests/integration/feedback16/quota-negative.test.cjs

Heute: Syntax und Pfadauflösung geprüft; keine neue Emulator-/Fehlerinjektion,
keine Mails ausgelöst und keine Produktionsdaten verändert. Private Rohläufe bleiben
außerhalb des Repositorys. Die Inhalts-/Stagingprüfung ist separat in [Stagingprüfung](feedback16-staging-review.md) dokumentiert. Commit/Push und
Übergabe an Feedback 09/Testfenster bleiben offen.
