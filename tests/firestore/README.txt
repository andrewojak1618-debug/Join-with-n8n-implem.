Firestore-Schreibtests – Feedback 09 (01.12.2026)

Ziel
Prüft echte SDK-Schreiboperationen ausschließlich gegen 127.0.0.1:8787,
Projekt demo-join-feedback09. initializeTestEnvironment lädt die Regeln;
clearFirestore löscht NUR den synthetischen Emulatorbestand vor dem Lauf.
Keine Admin-Zugangsdaten oder produktiven Projekt-IDs verwenden.

Voraussetzungen
Node.js, Docker Desktop, Firestore-Emulator-JAR 1.22.0 und Java 21 im Container.
Test-Abhängigkeiten getrennt vom Browser-SDK (App weiterhin 12.15.0):
  npm install --prefix tests/local/firestore --no-audit --no-fund @firebase/rules-unit-testing@6.0.0 firebase@13.4.0
Das Verzeichnis tests/local/ ist bereits gitignoriert.

Emulator-JAR herunterladen (Firebase CLI):
  npx -y firebase-tools@latest setup:emulators:firestore
Den tatsächlich ausgegebenen Cachepfad verwenden. Für den geprüften JAR-Namen:
  docker run -d --name join-feedback09-firestore --publish 127.0.0.1:8787:8787 --mount "type=bind,source=<ABSOLUTER-EMULATOR-CACHE>,target=/emulators,readonly" eclipse-temurin:21-jre java -jar /emulators/cloud-firestore-emulator-v1.22.0.jar --host 0.0.0.0 --port 8787 --project_id demo-join-feedback09 --single_project_mode true --single_project_mode_error true
  docker logs join-feedback09-firestore
Erst nach erfolgreichem Emulatorstart aus dem Repository ausführen:
  node --test tests/firestore/collector-edit.rules.cjs

Optionale PowerShell-Variablen
JOIN_RULES_TEST_MODULES: absoluter Pfad zum Paketverzeichnis mit package.json/node_modules.
JOIN_RULES_FILE: absoluter Pfad zu einer anderen Regeldatei, etwa der heruntergeladenen Live-Fassung.
Ohne Variablen werden tests/local/firestore und die Repository-firestore.rules verwendet.

Ergebnis des geprüften Laufs
135/135 Node-Tests inklusive Elternsuite; 134 Untertests:
132 Abnahmefälle und 2 ausdrücklich benannte Charakterisierungen einer bekannten
Lücke (Listeneinträge werden wie bisher nicht einzeln validiert). Diese beiden
Tests erwarten erlaubtes Schreiben eines formal ungültigen inneren Listeneintrags;
sie belegen keine erfolgreiche Detailvalidierung.
Mitglied und anonymer Firebase-Gast dürfen gemäß gemeinsamer Demo-Board-Vorgabe
bearbeiten. Ein nicht authentifizierter Client darf nicht schreiben.

Aufräumen (nur den eigens gestarteten Testcontainer)
  docker stop join-feedback09-firestore
  docker rm join-feedback09-firestore

Nicht enthalten
Keine produktiven Schreibvorgänge, Browser-Speicherprüfung, Zustelltests,
Mandantentrennung oder vollständige Validierung innerer Listeneinträge.
Die bestehende semantische Datumsvalidierung des Frontends wird nicht durch neue
Kalenderregeln ergänzt. Beschreibungen über 1000 Zeichen müssen gekürzt werden.
