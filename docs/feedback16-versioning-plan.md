# Feedback 16: Versionsvorbereitung

Stand: 11.12.2026. Vorbereitet, nicht committed oder gepusht. Feedback 16 bleibt offen.
Ausgangscommit: ba3a7537e0f458178d4197d5204e4fb8b41fba9a.

## Geplanter Umfang

1. V2-Hauptworkflow, Quota-, Recovery- und Fehlerexport sowie n8n/code und zugehörige Tests.
2. V2-Startprüfung samt Tests; README, Knotenplan, Umschaltdokument und Abnahmenachweise.
3. Bereits vorhandene Darstellungs-/Navigationskorrekturen aus Feedback 15 einschließlich
   HTML-Cachebehandlung und ihren Deployment-Nachweisen als getrennt prüfbarer Änderungssatz.

Die genaue Kandidatenliste mit SHA-256 steht in feedback16-versioning-manifest.json.
Sie umfasst auch ältere, bisher unversionierte Nachweise. Ein Hash belegt den Inhalt,
nicht dessen vollständige fachliche Prüfung. Frühere Rohprotokolle und Screenshots
vor dem finalen Staging nochmals auf erforderlichen Umfang/personenbezogene Inhalte prüfen.
Nicht verwenden: pauschales git add . oder git add -A.

Ausgeschlossen: feedback07-summary-preview.html, feedback07-width-preview.html,
private Betriebsdateien außerhalb des Repositorys, lokale Credentials und Konfiguration.
IC-01 bleibt als historischer Nachweis unverändert erhalten. Historische Zwischenstände
in Nachweisen bleiben datiert bestehen; aktuelle Einordnung erfolgt im Umschaltdokument.

## Prüfungen am 11.12.

- 341/341 lokale Tests bestanden (tests/*.test.js, tests/*.test.cjs und Startprüfungstest).
- git diff --check bestanden; Index leer. Keine Dateien gestaged, kein Commit/Push.
- Kandidaten auf typische private Schlüssel und ausgefüllte OAuth-Tokenfelder geprüft:
  keine Treffer. Dies ersetzt nicht die abschließende Inhaltsprüfung.
- Knotenplan gegen 42 Exportknoten und Verbindungen abgeglichen.
- V2-Veröffentlichung bf2ed46f-9acd-4283-861e-c4577f9b3d36 aktiv;
  Alt-Collector pausiert. Am Betriebszustand wurde nichts verändert.

## Vor Abschluss

Automatik-, Duplikat-, Status- und Fehlernachweise sowie ergänzte Negativtests
sind übernommen; Einordnung siehe feedback16-evidence-index.md. Fließtext-Mailtest 8653 am 11.12.
vollständig einschließlich genau einem bestätigten Proton-Empfang bestanden.
Dateimanifest nach neuen Nachweisen aktualisieren. Danach genaue
Kandidatenliste prüfen, bewusst stagen und staged Diff kontrollieren, Commit erstellen
und erst anschließend die Einreichungsreferenz auf dessen ID aktualisieren.
Der bestandene Lauf 8526 vom 09.12. liegt vor der Fließtext-Korrektur; lokale Tests
ersetzen den erneuten Mailtest nicht. Feedback 09/Testfenster bleiben separat offen.

## Abschließende Prüfung — 11.12.2026

Die oben genannte leere Stagingfläche beschreibt die Vorbereitung. Die finale Inhaltsprüfung ist in [Stagingprüfung](feedback16-staging-review.md) dokumentiert. Der freigegebene Umfang wird jetzt exakt nach Manifest gestaged; Commit/Push folgen separat.
