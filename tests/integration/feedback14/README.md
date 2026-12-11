# Historischer isolierter Integrationstest

`verify_main.cjs` gehört zum damaligen Feedback-14-Testaufbau, nicht zum normalen Unit-Testlauf. Er benötigt Node mit node:sqlite innerhalb des n8n-Testcontainers, das dort installierte flatted, die isolierte Datenbank `/tmp/feedback13-runtime/.n8n/database.sqlite`, den Testworkflow `JoinFeedback14MainTest` mit Webhook auf Port 5693 und einen Firestore-Emulator über host.docker.internal:8793. Projekt: demo-feedback14-main.

Keinen Produktionsworkflow an diesen Webhook anbinden. Der Test sendet synthetische Eingänge an den isolierten Testworkflow. Der heutige Stagingcheck prüft nur Syntax; der historische Lauf wurde nicht erneut ausgeführt.
