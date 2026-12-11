# Feedback 11: frühe Eingangsbestätigung

> Historischer Prüfverlauf. Aussagen zu offenen Punkten und Aktivierung gelten zum jeweiligen Abschnittsdatum. Aktueller V2-Stand: [Abnahmenachweise](feedback16-evidence-index.md) und [Umschaltung](feedback16-v2-cutover.md).

Stand: 06.12.2026. **In Arbeit; echte Versand- und Empfangsmessung ausstehend.**
Karte: https://trello.com/c/w4pgPMwQ

## Umgesetzt und isoliert geprüft

Der V2-Entwurf sendet den Empfangsbescheid nach Filterung und einmaliger
Reservierung, vor Tagesplatzreservierung und KI. Er verspricht kein angelegtes
Ticket und nennt eine stabile Vorgangsreferenz. Automatische MIME-Header bleiben
erhalten. Ohne gültigen Empfänger oder Referenz wird nicht versendet.

Ein bekannter Reservierungskonflikt endet vor dem Versand. Unerwartete HTTP-Fehler
stoppen; der Sendeschritt hat keinen automatischen Wiederholungsversuch.
Ein unklarer Versand darf auch bei späterer Wiederaufnahme nicht blind wiederholt
werden. Dessen vollständige Behandlung bleibt Teil von Feedback 12/13.

Acht V2-Tests bestanden; insgesamt 254 Projekttests bestanden.
Der historische IC-01-Nachweis ist unverändert.

## Getrennter Live-Test vorbereitet

In n8n: `JoinFeedback11ReceiptTest`, manueller Start, inaktiv.
Der Test liest ausschließlich die passende Nachricht des Demo-Absenders.
Er verwendet den Bestätigungsabschnitt aus V2 und eine getrennte Sammlung
`issue-collector-feedback11-tests` für Reservierung und Zustellnachweis.
Produktive Tickets, Tageszähler und Mailablage werden nicht verändert.

Nach Versand und gespeichertem Nachweis folgt ein kontrollierter 30-Sekunden-
Warteschritt und anschließend ein absichtlicher Fehler. Das simuliert einen
langsamen/fehlerhaften KI-Schritt; es ist **kein realer Modell-Lauf**.

Zugriffstest, Ausführung 7874: erfolgreich, Gmail-Abfrage 1212 ms, null Treffer.
Keine Bestätigung versendet. Alter Collector, V2 und Testworkflow alle inaktiv.

## Noch zu messen

- Eingang bzw. Abruf → Versandstart → Gmail-Annahme → nachgelagerter Testschritt.
- Tatsächlicher Empfang in Proton und passende Referenz.
- Wiederholung derselben Mail: keine zweite Bestätigung.
- Reale Poll-Latenz und reale KI-Dauer in einem späteren konfigurierten Lauf.

Manuelle Wartezeit bis zum Teststart zählt nicht als gemessene Poll-Latenz.
Gmail-Annahme ist noch kein Beleg für den tatsächlichen Proton-Empfang.

Testbetreff: `Feedback11-Eingang-vor-KI-0612-A`
Testtext: `Bitte prüft die frühe Eingangsbestätigung. Diese Testmail darf kein produktives Ticket erzeugen.`

## Git-Hinweis aus dem Review

Das Transkript bei etwa 2:28 ist unklar ("Cloud … auf Ignore"). Ein Bezug auf
`CLAUDE.md` ist eine Interpretation, kein sicherer Wortlaut.
In der erreichbaren Historie enthält `.gitignore` diesen Eintrag seit 38e84a2;
spätere Änderungen ergänzen Ausschlüsse. Keine Entfernung der Datei gefunden.
`git check-ignore -v` bestätigt die aktuellen Regeln für `CLAUDE.md`, `.env`
und `scripts/review-services/startup.log`. `CLAUDE.md` ist nicht getrackt.
Damit ist eine fehlende `.gitignore` im untersuchten Stand nicht belegt.
Aus dieser Prüfung lässt sich keine Aussage über unerreichbare frühere Commits
oder einen anderen vom Prüfer betrachteten Stand ableiten.

## Getrennter Mailtest am 06.12.2026

Ausführung 7879, manueller Start 22:13:07,540 Uhr (Europe/Berlin).
Gmail-Abfrage: 750 ms. Versandstart: 22:13:08,776 Uhr.
Gmail-Annahme (HTTP 200): 22:13:09,252 Uhr, also 1712 ms nach Laufbeginn.
Versanddauer: 476 ms. Zustellnachweis gespeichert vor Start der Simulation.
Simulation gestartet: 22:13:09,572 Uhr; Wartezeit 29999 ms; erwarteter Fehler
um 22:13:39,572 Uhr. Der Fehlerstatus dieses Testlaufs ist beabsichtigt.

Referenz: mail-4c79ea78dbb50fdb3f57e4bbed312b5ce2372b37671b0b7a93629e85786016e6
Gmail-Versand-ID: 1a24d3414a27c94a.

Wiederholung 7881: dieselbe Mail gelesen, bei bestehender Reservierung gestoppt;
Bestätigungsversand und Simulation nicht erneut ausgeführt.

Proton-Empfang: Nutzer bestätigt genau eine passende Bestätigung zu dieser Referenz. Die gemessenen 1712 ms
beginnen mit dem manuellen Lauf, nicht mit dem Versand aus Proton. Reale Poll-
Latenz und reale Modell-Laufzeit wurden durch diesen Test nicht gemessen.
Alt-Collector weiterhin unverändert pausiert; V2 und Testworkflow ebenfalls inaktiv.


Abnahmeabgleich: Noch offen sind reale Poll-/KI-Zeiten, negative V2-Filtertests, gezielte Versandfehler und unklare Annahme mit Wiederaufnahme (Feedback 12/13) sowie die Referenzzuordnung zu Ticket und Statusmail im Gesamtlauf (Feedback 16). Feedback 11 bleibt in Arbeit. Eine sekundengenaue Zustellzeit in Proton wurde nicht erhoben.

## Negative Filter- und Versandtests – 06.12.2026

Sechs Szenarien wurden mit echten n8n-Nodes in einer separaten temporären
n8n-Datenbank ohne Credentials ausgeführt. Nur der HTTP-Endpunkt wurde auf
127.0.0.1 umgestellt; Authentication war für den Mock deaktiviert, Timeout auf
1000 ms begrenzt. Fail-stop und fehlender Retry entsprechen dem V2-Entwurf.
Es wurden keine echten Mails versendet und keine produktiven Daten verändert.

| Szenario | Ergebnis |
| --- | --- |
| 15 automatische/ausgeschlossene Mails | 0 Filterausgaben, 0 Versandaufrufe |
| Menschliche Anfrage mit Auto-Submitted: no | 1 Aufruf, Erfolgsfortsetzung erreicht |
| HTTP 400 | 1 Aufruf, Fehler am Versandknoten, keine Erfolgsfortsetzung |
| HTTP 503 | 1 Aufruf, Fehler am Versandknoten, keine Erfolgsfortsetzung |
| Mock nimmt Anfrage an und trennt Verbindung | 1 Aufruf, Fehler am Versandknoten, keine Erfolgsfortsetzung |
| Timeout | 1 Aufruf, Abbruch nach 1047 ms, keine Erfolgsfortsetzung |

Die Filterfälle decken Auto-Submitted, X-Autoreply/X-Autorespond, Bulk/List,
leeren Return-Path, Zustellberichte, eigene Gmail-Aliase, konfigurierte
Systemabsender, Mailer-Daemon/Postmaster und unterschiedliche Headerformen ab.
Eine gemischte Eingabe erhält die korrekte Zuordnung der menschlichen Anfrage.

Nachweis: feedback11-negative-test-result.json. Zwei zusätzliche Filtertests;
Gesamtsuite 256/256 bestanden. Der lokale Mock wurde beendet. Alter Collector
weiterhin unverändert pausiert, keine laufenden Ausführungen.

Aktuell noch offen: reale Poll-/KI-Zeiten, dauerhafte Unterscheidung zwischen
abgelehntem und unklarem Versand sowie sichere Wiederaufnahme/Fehlerbericht
(Feedback 12/13), Referenzzuordnung zu Ticket/Statusmail im Gesamtlauf (16).
Der Test belegt keinen tatsächlichen Versand bei Verbindungsabbruch und keine
Neustartsicherheit; er belegt genau einen HTTP-Aufruf ohne automatischen Retry.
Feedback 11 bleibt in Arbeit.
