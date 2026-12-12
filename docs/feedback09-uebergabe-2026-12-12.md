# Übergabe von Feedback 16 an Feedback 09 · 12.12.2026

**Stand** · Technische Nachweise liegen vor. Die erneute Einreichung, das Testfenster und die Gesamtfreigabe stehen aus. Beide Karten bleiben offen.

- [Prüfansicht mit V2-Importdatei](https://andre-wojak.developerakademie.net/collector-v2.html) · [Join live](https://andre-wojak.developerakademie.net/) · [Feedback 16](https://trello.com/c/2okbraH8)
- [Join – Issue Collector V2 – Neuaufbau](../n8n/issue-collector-v2.json) · [Knotenplan](collector-v2-main-path.md) · [Feedback 09](https://trello.com/c/VCJgdf6R)
- [Messwerte und Ticketreferenz](feedback16-mail-status-2026-12-12.json) · [Frühere Prüfungen](feedback16-evidence-index.md) · [Umschaltung und Rückkehrweg](feedback16-v2-cutover.md)

## Live-Test am 12. Dezember

V2 verarbeitete den Maileingang. Lauf 8894 dauerte 174,373 Sekunden. Der Versand der Eingangsbestätigung endete um 00:41:55,514 MEZ. Ollama startete um 00:41:58,785 MEZ. Der Tester bestätigte genau eine passende Eingangsbestätigung in Proton.

Das Ticket „Neue Aufgabe für Bau eines Holzregals“ erschien in Triage mit hoher Priorität (urgent), zwei getrennten offenen Unteraufgaben „Holz“ und „Schrauben“ und Fälligkeit am 14.12.2026. Ein KI-Versuch. Firestore bestätigte in Lauf 8899 drei atomare Schreibvorgänge. Der Tageszähler stieg von 0 auf 1 von 10, die offene Reservierung wurde aufgelöst.

Nach dem Wechsel zu „To do“ blieb der Status beim Neuladen erhalten. Lauf 8903 versandte eine Statusmail „Join: Neuer Ticketstatus – Offen“. Der Tester bestätigte genau einen Empfang. Im Folgelauf 8904 gab es keinen weiteren Versand.

Die Gastprüfung umfasste Anmeldung, Summary, Board, Suche, Kartendetails, Kontakte, Pflichtfelder, Hilfs- und Rechtsseiten sowie Abmeldung. Vor dem Mailtest lagen bei 25 Karten auf 320, 390, 1440, 2560 und 3840 px alle geprüften Footer und Symbole innerhalb der Karten.

## Testgrenzen und nächste Schritte

Die Zeitmessung beginnt beim n8n-Lauf. Die genaue Zustellzeit in Proton wurde nicht gemessen. Der Folgelauf belegt nur das beobachtete Zeitfenster. Duplikat-, Limit-, KI- und Speicherfehler sowie Neustart und Kaltstart sind frühere Prüfungen. Die Fehlerläufe nutzten kontrollierte Fehler und den Emulator. Es gab heute keine vollständige Wiederholung der Mitglieds- oder Regeltests.

Vor der Einreichung die Abgabereferenz nach der Versionierung des Nachtrags prüfen. Mit der Akademie Datum, Uhrzeit, Zeitzone und Dauer vereinbaren. Vor dem Termin n8n, Ollama, den einzigen V2-Eingang und das verfügbare Tageskontingent prüfen. Gesamtfreigabe in Feedback 09 dokumentieren.
