# Feedback 15 – Board-Darstellung

> Historischer Prüfverlauf. Aussagen zu offenen Punkten und Aktivierung gelten zum jeweiligen Abschnittsdatum. Aktueller V2-Stand: [Abnahmenachweise](feedback16-evidence-index.md) und [Umschaltung](feedback16-v2-cutover.md).

Stand: 08.12.2026. Lokal korrigiert und geprüft; noch keine Live-Übernahme und keine Done-Freigabe.
Trello: https://trello.com/c/A7QdalkN

## Befund und Korrektur

Das Loom-Video (a32953a3223c4d92b87a3965eaee55ec, ca. 0:19; Hinweis erneut 6:26) zeigt überstehende Inhalte im unteren Kartenbereich. Die ursprüngliche CSS-Viewportgröße und der Zoom des Prüfers sind nicht bekannt; 1280 × 720 ist die Videoauflösung, kein belegter CSS-Viewport.

Am Live-Board bei 1440 × 900 CSS-px reproduziert: Karten mit Unteraufgaben sind 220 px breit, ihr Inhalt erreicht 231 px. Unteraufgabenzeile und Prioritätssymbol ragen 11 px rechts heraus. Ursache ist die automatische Mindestbreite der impliziten Grid-Spalte innerhalb der Karte. Der Seitenfooter ist nicht die Ursache.

Gezielte Änderung in `components/css/pages/board.css`: `.board-card` erhält `grid-template-columns: minmax(0, 1fr)`. Dadurch kann die vorhandene flexible Fortschrittsanzeige schrumpfen, während der Text sichtbar bleibt. Keine neue Layoutstruktur, kein Abschneiden durch `overflow: hidden`.

Figma im Browser visuell verglichen: Desktop-Widescreen-Hinweis und Board-Übersicht, Datei bkDYTKOuVDhLjVZAOdEwa7, Board-Frame 20069:13586. Die Vorlage hält die unteren Elemente innerhalb der Karten. Der Connector verweigerte Designkontext wegen fehlender Bearbeitungsrechte; daher kein behaupteter pixelgenauer API-Abgleich. Die historische Feedback-07-Umsetzung bleibt unverändert.

## Darstellungstest

Isolierte Vorschau der tatsächlichen Projektdateien mit 15 synthetischen Karten, allen fünf Statusspalten, allen drei Prioritäten und 2 bzw. 50 Unteraufgaben. Firebase-Loader ausschließlich im lokalen Testserver unterdrückt; keine produktiven Tickets, Kontakte, Zähler oder Workflows geändert. Testserver: `operations/join-review/feedback15_preview.cjs` im Arbeitsordner, nicht Teil des Uploads.

| CSS-Viewport | Kartenbreite | Kartenüberläufe | Rechter Innenabstand |
| --- | ---: | ---: | ---: |
| 1440 × 900 | 220 px | 0/15 | 16 px |
| 3400 × 1440 | 220 px | 0/15 | 16 px |
| 3840 × 2160 | 220 px | 0/15 | 16 px |
| 390 × 844 | 248 px | 0/15 | 16 px |
| 320 × 568 | 248 px | 0/15 | 16 px |

Kein horizontaler Überlauf des Dokuments; mobile Kartenreihen scrollen innerhalb ihrer Spalte. Die klassische vertikale Scrollbar reduziert die nutzbare Breite um 15 px, wenn nötig. Bei 3400 px bleibt das Board links bei x=256 px, die Headerleiste ist 3400 px breit.

Summary-Inhaltsbreite bei 1440/3400/3840: jeweils 1128 px; Email-Requests-Karte jeweils 212 px. Bei 320 px vorhanden und 124,5 px breit. Ihr Link öffnet das Board.

## Bedienung und unterer Bereich

- Öffnen per Enter (320 px) und Mausklick (1440 px) erfolgreich.
- Mobiler Dialog: x/y=16 px, 288 × 536 px bei 320 × 568; Inhalt 669 px, intern scrollbar, Text bricht um.
- Escape schließt den Dialog und gibt den Fokus an die auslösende Karte zurück.
- Desktop-Fokusbegrenzung: Shift+Tab vom Schließen-Button springt zum letzten Dialogbutton „Edit“.
- Am mobilen Seitenende endet die letzte Kartenreihe bei y=440 px; Navigation beginnt bei y=488 px. Keine Überlagerung, 48 px Abstand.
- Legal notice über das mobile Benutzermenü geöffnet; Navigation zurück zum Board erfolgreich.
- 20 vorhandene Board-Tests bestanden (EditValidation, Move, Search, TextWrapping); `git diff --check` ohne Fehler.

## Nachweise und Grenzen

Vorher: `feedback15-images/before-1440.jpg` (Live-Daten).
Nachher: `feedback15-images/after-1440.jpg`, `after-3400.jpg`, `after-3840.jpg`, `after-390.jpg`, `after-320.jpg` (synthetische lokale Daten).
Zusätzlich: `bottom-320.jpg`, `dialog-320.jpg`, `measurements.json`, `summary-measurements.json` im selben Ordner.
Vorher/Nachher zeigen unterschiedliche Datenbestände; die gemessene identische Kartenkomponente ist die Vergleichsgrundlage.

Noch offen: Live-Übernahme der CSS-Datei mit anschließendem Live-Nachtest; Touch-/Wischtest auf einem echten Mobilgerät. Browser-Viewportprüfungen sind kein Hardware- oder Touchtest. Der bisherige Collector wurde nicht verändert oder aktiviert und bleibt pausiert. Feedback 15 bleibt bis zur restlichen Abnahme offen.

## Live-Übernahme und Nachtest am 08.12.2026

Die Korrektur ist auf https://andre-wojak.developerakademie.net/board.html veröffentlicht. Vorherige Serverdateien wurden lokal gesichert und mit dem Ausgangsstand verglichen; anschließend HTTPS-Rücklesung mit identischem SHA-256 (siehe feedback15-deployment.json).

Beim ersten Browserlauf blieb die alte importierte CSS-Datei im Cache. Deshalb wurde zusätzlich die Versionskennung `v=20261208-feedback15` am Board-CSS-Import in base.css und am base.css-Link der neun produktiven HTML-Einstiegseiten ergänzt. Alle zehn Cache-Einbindungsdateien wurden vorab mit Live verglichen, gesichert und nach Upload bytegenau über HTTPS bestätigt. Nach normalem Neuladen zeigt der Browser die neue Einbindung und die korrigierte Grid-Spalte (188 px).

Live-Nachtest mit 21 bestehenden Karten, davon drei mit Unteraufgaben: bei 1440×900, 3400×1440, 3840×2160, 390×844 und 320×568 jeweils null Karten- und Dokumentüberläufe. Desktopkarten bleiben 220 px, mobile Karten 248 px; rechter Innenabstand der drei betroffenen Karten jeweils 16 px. Die Summary bleibt auf Desktop 1128 px breit, Email-Requests 212 px (mobil bei 320 px: 124,5 px).

Live-Dialog mit Holz/Schrauben und Urgent per Enter geöffnet: bei 320×568 px 288×536 px, 16 px Rand, intern scrollbar; Escape schließt. Es wurden keine Tickets geändert. Neue Nachweise: feedback15-images/live/ einschließlich measurements.json, summary.json, fünf Bildschirmbildern, dialog-320.jpg und baumhaus-1440.jpg.

Damit ist die zuvor offene Live-Übernahme samt Browser-Nachtest erledigt. Für die vollständige Abnahme bleibt ausschließlich der echte Touch-/Wischtest auf Mobilgerät offen. Kein Commit/Push in diesem Schritt. Der alte Collector wurde nur angesehen (Publish-Schaltfläche), weder veröffentlicht noch ausgeführt; er bleibt pausiert.

## Struktur- und Dokumentationsnachprüfung am 08.12.2026

Die drei im anschließenden Review festgestellten Abweichungen sind lokal korrigiert:

- Alle 29 Funktionen in deadline-resolver.js, quota-context.js, quota-planner.js und quota-reconcile.js besitzen Parameter- und Rückgabedokumentation. Die identischen Code-Blöcke in den lokalen Workflow-Exporten wurden synchronisiert. Der Vergleich ohne JSDoc-Kommentare bestätigt unveränderten ausführbaren Helfercode.
- Vier neue Helferdateien und die zwei Exporte collector-v2-quota.json / collector-v2-recovery.json verwenden kebab-case. Referenzen in Tests und Unterlagen sind angepasst; keine alten Dateiverweise mehr in n8n, tests und docs gefunden. Bestehende andere Dateinamen wurden nicht pauschal geändert.
- Hauptnavigation sowie öffentliche Navigation auf Datenschutz und Impressum verwenden nav > ul > li > a. Listenabstände und Marker werden in appShell.css zurückgesetzt; die bestehenden responsiven Regeln bleiben erhalten.

Prüfung: 66/66 isolierte Tests bestanden (Fristauflösung, Exportparität, Quota-Verträge, Fehlerberichte und V2-Filter/Hauptablauf), siehe feedback15-structure-tests.txt. Erneute statische Prüfung von 55 JS-Quelldateien und insgesamt 87 Quell-/Exportblöcken: keine Überschreitung von 400 Zeilen; keine Überschreitung von 14 Körperzeilen bei den erfassten benannten Nicht-Template-Funktionen. Die vier geänderten Helfer sind vollständig dokumentiert. appShell.css: 386 Zeilen. git diff --check bestanden.

Isolierter Browser-Nachtest mit lokalen Testdaten, ohne Firebase-Lader: Board bei 1440×900, 3400×1440, 3840×2160, 390×844 und 320×568 ohne horizontalen Dokumentüberlauf. Auf Desktop bleiben die vier Navigationslinks bei x=23 px und 186 px Breite; mobil sind sie in der unteren 80-px-Leiste sichtbar. Die Accessibility-Ansicht erkennt eine Liste. Add Task und Contacts per Link geöffnet; aktive Markierung korrekt. Bei 320 px Add Task ohne Überlauf, vier Listeneinträge; Enter auf Board führt zurück zum Board. Dies ist eine lokale Browserprüfung, kein neuer Live- oder Hardwaretest.

IC-01 unverändert erhalten (SHA-256: 2765245b887d621078bae87a9e392ba90b9d7f951cbac18aa08d603792ee546b). Kein n8n-Import, keine Veröffentlichung oder Ausführung und keine Änderung am bisherigen pausierten Collector. Kein Commit/Push und kein FTP-Upload in diesem Schritt. Diese neuen Strukturänderungen sind noch nicht live übernommen; die zuvor dokumentierte Live-Kartenkorrektur bleibt davon getrennt. Feedback 15 bleibt offen: Veröffentlichung/Nachtest dieser Ergänzung und echter Touch-/Wischtest stehen noch aus.

## Live-Nachprüfung der Navigationsstruktur am 08.12.2026

Die Navigationskorrekturen sind auf der Live-Seite übernommen: appShell.css, appSidebar.html sowie die Datenschutz-/Impressumsbausteine. Alle Serverdateien wurden vorab per FTPS gesichert und mit dem erwarteten Ausgangsstand verglichen; anschließend HTTPS-Rücklesung mit identischem SHA-256. Cache-Version für appShell.css und den base.css-Link der Einstiegseiten ergänzt. Nachweis: feedback15-navigation-deployment.json.

Der Browser zeigte zunächst trotz aktualisierter Dateien noch den alten HTML-Baustein. Deshalb revalidiert fetchHtml jetzt per cache: "no-cache" den HTTP-Cache; der vorhandene Promise-Cache innerhalb einer Seiteninstanz bleibt bestehen. Der Include-Lader erhält in den Einstiegseiten die Version v=20261208-feedback15-nav. Auch diese Veröffentlichung wurde gesichert und bytegenau über HTTPS bestätigt (feedback15-html-cache-deployment.json). Nach normalem Neuladen erscheinen vier Listeneinträge und die neue Loader-/CSS-Version. Die sechs bestehenden HTML-Ladetests bestehen weiterhin (gemeinsamer Abruf, Erfolgs-Cache, HTTP-/Netzfehler mit Retry, sichere Fehlermeldung); Syntaxprüfung und git diff --check bestanden.

Live-Prüfung mit vollständig geladenen 21 Karten: 1440×900, 3400×1440, 3840×2160, 390×844, 320×568. Jeweils null Karten- und Dokumentüberläufe. Navigation auf Desktop unverändert x=23 px und 186 px Linkbreite; mobil unten 80 px hoch. Summary-Link und Email-Requests-Karte vorhanden; Add Task und Contacts per Navigation geöffnet, aktive Markierung vorhanden, Enter auf Board führt zurück. Datenschutz und Impressum in der angemeldeten Ansicht bei 1440 und 320 px ohne Dokumentüberlauf und mit sichtbarer Listennavigation. Öffentliche Varianten wurden als ausgelieferte Dateien geprüft, nicht zusätzlich in einer abgemeldeten Browser-Sitzung visuell abgenommen.

Nachweise: feedback15-images/navigation-live/measurements.json, legal-pages.json, board-320.png und board-1440.png. Der vorherige lokale Testlauf mit 66 bestandenen Tests bleibt gültig; zusätzlich sechs HTML-Ladetests nach der Cache-Korrektur bestanden. Keine Änderung von Tickets oder Kontakten, kein n8n-Import und keine Aktivierung des bisherigen Collectors. Die Helfer-/Exportdateien gehören nicht zum FTP-Frontend und wurden nicht öffentlich hochgeladen. IC-01 unverändert (SHA-256 weiterhin 2765245b887d621078bae87a9e392ba90b9d7f951cbac18aa08d603792ee546b). Kein Commit/Push.

Die Live-Übernahme dieser Ergänzung ist damit erledigt. Feedback 15 bleibt offen: echter Touch-/Wischtest auf Mobilgerät sowie ergänzende visuelle Abnahme der öffentlichen Rechtsseiten in abgemeldeter Sitzung. Der bisherige Collector bleibt pausiert.

## Öffentliche Rechtsseiten ohne Anmeldung — 08.12.2026

Über das Benutzermenü regulär abgemeldet; anschließend Datenschutz über die Login-Seite geöffnet. Öffentliche Ansicht sichtbar, interne Ansicht hidden; keine Gastanmeldung verwendet. Beide Seiten bei 1440×900, 3400×1440, 3840×2160, 390×844 und 320×568 geprüft. Kein horizontaler Dokumentüberlauf. Öffentliche Navigation enthält die Listenstruktur und Log-In-Link. Wechsel Datenschutz → Impressum → Datenschutz, DE/EN-Sprachwechsel und Rückkehr über Log In (390 px) funktionieren. Inhalte am Seitenende bleiben erreichbar; beim Datenschutz liegt das letzte Absatzende bei y≈376 vor der unteren Navigation ab y=488 (320×568). Sitzung abschließend abgemeldet belassen.

NEUER OFFENER FEHLER bei 320×568 auf beiden Seiten: Klickflächen von Log In (x=16…96) und Privacy Policy (x≈55,13…178,71) überlappen sich um ≈40,87 px. Beide liegen bei y=490…566. DOM-Treffertest bei x=75/y=525 liefert Privacy Policy vor Log In. Dadurch kann ein Tipp im Login-Bereich zum Datenschutz führen. Bei 390 px sowie den drei Desktopgrößen keine solche Überlappung. Kein Fix/Deployment in dieser reinen Prüfung. Feedback 15 bleibt offen; vor Done muss diese öffentliche mobile Navigation korrigiert und erneut geprüft werden.

Nachweise: feedback15-images/public-legal/measurements.json, legal-320-bottom.png und privacy-320-bottom.png. Diese Prüfung betrifft Darstellung und Bedienung, keine juristische Prüfung der Texte. Collector nicht verändert oder aktiviert; bleibt pausiert. IC-01 erhalten.

### Manueller Touch-/Wischtest auf echtem Smartphone

Live-Seite im normalen Smartphone-Browser bei Standardzoom öffnen. Gerät/Browser, Hoch-/Querformat und Ergebnis notieren. Ohne Anmeldung Datenschutz und Impressum öffnen, vollständig nach unten/oben wischen, DE/EN umschalten und die drei unteren Links einzeln antippen. Bekannten 320-px-Überlappungsfehler separat notieren; volle Abnahme erst nach Korrektur.

Danach als Gast oder Mitglied das Board öffnen. Vertikal bis zur letzten Spalte/Zeile scrollen; innerhalb einer mobilen Kartenreihe horizontal zu weiteren Karten wischen. Erwartung: Nur die Kartenreihe scrollt seitlich, keine ungewollte Seitwärtsbewegung der ganzen Seite und keine versehentliche Kartenöffnung beim Wischen. Karte mit langem Text/Unteraufgaben antippen, den Dialoginhalt scrollen und schließen. Erwartung: alle Inhalte erreichbar, Schließen bedienbar, Hintergrund bewegt sich nicht ungewollt. Untere Navigation testen; letzten Inhalt oberhalb der Leiste erreichen. Hoch- und Querformat prüfen, gegebenenfalls den vorgesehenen Drehhinweis beachten. Keine Tasks verschieben, Unteraufgaben abhaken oder Inhalte speichern. Ergebnis je Schritt mit bestanden/Fehler; bei Fehler Screenshot/kurzes Video und Reproduktionsschritte.

Offen für Done: Korrektur und Nachtest der öffentlichen 320-px-Linküberlappung sowie echter Touch-/Wischtest. Die öffentliche Browserprüfung selbst ist abgeschlossen und hat diesen Fehler aufgedeckt.

## Öffentliche mobile Navigation korrigiert und live geprüft — 08.12.2026

Die Überlappung ist behoben. Die öffentliche mobile Leiste nutzt ein gemeinsames Grid (80 px für Log In, verbleibende Breite für zwei gleich breite Rechtslinks), statt den Footer absolut über die Navigation zu legen. Beschriftungen dürfen umbrechen. Der mobile Breakpoint wurde mit dem App-Shell-Breakpoint bei 1023 px abgestimmt; dadurch besteht auch im Übergang 1024–1279 px kein Konflikt zwischen Seitenleiste und Bottom-Navigation.

Lokal an Mobil-/Desktopgrößen sowie Breakpoints geprüft, dann privacyPolicy.css nach Backup und Vergleich gegen den Live-Ausgangsstand per FTPS veröffentlicht. Cache-Version v=20261208-feedback15-public-nav am CSS-Import und base.css-Link der Einstiegseiten ergänzt. Alle übertragenen Dateien über HTTPS bytegenau bestätigt: feedback15-public-nav-deployment.json. git diff --check bestanden. Keine Änderungen an JavaScript oder Collector in diesem Schritt.

Live ohne Anmeldung: Datenschutz bei 320, 360, 375, 390, 768, 1023, 1024, 1279, 1280, 1440, 3400 und 3840 px; Impressum bei 320, 390, 1023, 1024, 1279, 1280, 1440, 3400 und 3840 px. Höhen: unter 768 px jeweils 568 px, sonst 900 px. In allen 21 Messungen null Linküberlappungen, kein horizontaler Dokumentüberlauf und keine überlaufenden Linktexte. Bei 320 px: Log In x=8…88; Privacy Policy x=92…194,5; Legal notice x=194,5…297 (klassische Scrollbar berücksichtigt). Links jeweils 76 px hoch. Der zuvor fehlerhafte Punkt x=75/y=525 trifft ausschließlich Log In; tatsächlicher Klick öffnet die Login-Seite. Wechsel zurück zum Impressum und von dort zum Datenschutz erfolgreich.

Nachweise: feedback15-images/public-nav-fixed/measurements.json, privacy-320.png und legal-320.png. Der zuvor dokumentierte 320-px-Fehler ist damit erledigt. Für die vollständige Abnahme bleibt der echte Touch-/Wischtest offen; Browserklicks und Viewport-Emulation ersetzen ihn nicht. Feedback 15 bleibt offen. IC-01 erhalten; bisheriger Collector unverändert pausiert. Kein n8n-Import, Commit oder Push.

## Abschließende Einordnung — 11.12.2026

Der Nutzer hat den echten Touch-/Wischtest im anschließenden Chat als bestanden bestätigt und den Abschluss von Feedback 15 beauftragt. Die oben stehenden offenen Punkte sind historische Zwischenstände. Diese Bestätigung ist eine Nutzerbeobachtung, kein neuer automatisierter Test.
