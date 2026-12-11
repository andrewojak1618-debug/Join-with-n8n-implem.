# Feedback 12: separater Fehlerworkflow

> Historischer Prüfverlauf. Aussagen zu offenen Punkten und Aktivierung gelten zum jeweiligen Abschnittsdatum. Aktueller V2-Stand: [Abnahmenachweise](feedback16-evidence-index.md) und [Umschaltung](feedback16-v2-cutover.md).

Stand: 06.12.2026. **Implementiert und isoliert getestet; reguläre Übernahme offen.**
Trello: https://trello.com/c/cZde4qlk

Drei Nodes: Error Trigger → Bericht bereinigen → Betreiberbericht senden.
Der Empfänger ist auf Nutzerwunsch fest `join-demo-andre@proton.me`.
Die Adresse wird niemals aus der eingehenden Anfrage übernommen.

Der lokale V2-Export verweist über `settings.errorWorkflow` auf
`JoinCollectorV2Errors`. Der Export bleibt inaktiv und credentialfrei.
Die reguläre n8n-Instanz wurde nicht aktualisiert: Die automatische
Freigabeprüfung lehnte den Import mit Credential-Zuordnung und Änderung des
V2-Verweises ab. Dafür ist eine ausdrückliche Freigabe zur Übernahme erforderlich.
Der alte Collector bleibt unverändert pausiert.

## Bericht und Grenzen

Enthalten sind bekannter Workflow/Knoten, Berichtszeit in UTC, numerische
Ausführungsreferenz, optional validierter HTTP-Status und eine verständliche
Fehlerkategorie mit Prüfhilfe. Rohe Fehlermeldung, Stack, URLs, Credentials und
Mailinhalte werden nicht übernommen. Die Berichtszeit ist nicht als exakter
Zeitpunkt der ursprünglichen Fehlerentstehung bezeichnet.

Nur Fehler des zugeordneten V2 werden gemeldet. Eigene Fehler und fremde
Workflows werden ausgeschlossen. Das erwartete Ergebnis „Validierung
fehlgeschlagen“ erzeugt keinen technischen Bericht; dessen fachlicher Ablauf
bleibt separat im Hauptworkflow zu vervollständigen.

Kein automatischer Retry, kein weiterer Fehlerworkflow am Fehlerworkflow.
Fehler beim Berichtsversand bleiben als fehlgeschlagene n8n-Ausführung sichtbar.
Der Bericht gibt keine Reservierung frei und löst keine Wiederholung aus.
Die sichere Unterscheidung abgelehnt/unklar und Freigabe gehört zu Feedback 13.

## Nachweise

Echte Webhook-Ausführungen und automatische Error-Trigger-Weiterleitung in
separater temporärer n8n-Datenbank ohne Credentials; Versand nur an lokalen Mock.
Die n8n-Version verlangt einen veröffentlichten Fehlerworkflow. Die zunächst
unveröffentlichte Variante wurde nachweislich nicht aufgerufen. Nach
Veröffentlichung ausschließlich in der Testinstanz:

- Simulierter KI-Fehler → genau ein bereinigter Bericht (Fehlerlauf 4).
- Simulierter Speicherfehler → genau ein bereinigter Bericht (Fehlerlauf 6).
- Fachliches Ergebnis → kein Bericht (Fehlerlauf 8).
- HTTP 503 beim Berichtsversand → sichtbarer Fehler am Versandnode, kein Retry
  und keine rekursive Berichtskette (Fehlerlauf 10).
- Eingebaute Geheimnis-/Mailtext-Testwerte fehlen in allen Berichten.

Fünf neue Unit-Tests; gesamte Projektsuite 261/261 bestanden.
Integrationsergebnis: `feedback12-test-result.json`. Testserver und Mock beendet.
Kein tatsächlicher Betreiberbericht an Proton verschickt.

## Vor Done offen

1. Übernahme freigeben, Fehlerworkflow in regulärer n8n-Instanz veröffentlichen
   und V2-Verweis importieren; V2 und Alt-Collector dabei pausiert lassen.
2. Echten Betreiberbericht und Empfang prüfen, ohne produktive Tickets anzulegen.
3. Reservierung/Freigabe/unklaren Versand mit Feedback 13 abstimmen und abnehmen.
4. Gesamtlauf mit realem Modell und Speicheranbindung in Feedback 16 prüfen.

## Übernahme am 07.12.2026

Nach ausdrücklicher Nutzerfreigabe in die reguläre n8n-Instanz importiert.
Nur `JoinCollectorV2Errors` veröffentlicht, Version
`6f4a029e-4dc7-4a13-8f0b-efa83dc02c4c`; n8n danach neu gestartet.
V2 verweist auf diesen Fehlerworkflow und bleibt inaktiv. Der alte Collector
bleibt inaktiv, Nodes und Verbindungen entsprechen weiterhin seiner Sicherung.
Damit sind die oben beschriebenen Importblockade und Freigabeanforderung erledigt.

Einmaliger, unveröffentlichter manueller Versandtest `JoinFeedback12DeliveryTest`:
Ausführung **7923**, success; Gmail HTTP 200, Nachricht `1a25171a97aee0a8`, SENT.
Synthetisches Fehlerereignis, gleiche Bereinigung und Gmail-Versandparameter;
Betreff ausschließlich im Test: `TEST Feedback 12 - technischer Fehlerbericht`.
Keine Tickets, Reservierungen oder Tageszähler im Testpfad verändert.
Dies prüft den realen Versandweg; die automatische Error-Trigger-Verknüpfung
wurde zuvor isoliert geprüft. Proton-Empfang noch beim Nutzer angefragt.
Feedback 12 bleibt offen, insbesondere wegen der Abstimmung mit Feedback 13.
