REVIEW SERVICE START CHECK — 2026-12-06

These three files are the exact operational scripts tested on 6 December.
They are not a cross-platform installer. Inspect the paths and configuration
before use on another computer; do not copy credentials or the n8n database.

Requirements for the tested Windows/Docker Desktop setup:
- Node with node:sqlite inside the existing n8n container (tested Node 26).
- Container name n8n; persistent database /home/node/.n8n/database.sqlite.
- Collector workflow ID iYkvPWWluNJv2Vid and node name Ollama Chat Model.
  Change the workflow lookup in ollama-model-preflight.cjs for another import.
- Published fixed model qwen3:4b-instruct installed in Ollama.
- User environment variable OLLAMA_MODELS points to an accessible model folder.
- Docker Desktop and OllamaArm64 installed under LOCALAPPDATA/Programs,
  matching the executable paths at the top of start-review-services.ps1.
- Local ports 5678 (n8n) and 11434 (Ollama); Docker can resolve
  host.docker.internal. No remote model endpoint is used by this check.

Run from PowerShell after Windows sign-in:
  & ./scripts/review-services/start-review-services.ps1
Offline regression tests, no services or credentials required:
  node --test scripts/review-services/ollama-model-preflight.test.cjs

The script starts stopped services and waits for readiness; it does not restart
an already running service, install software, create containers or register a
Windows scheduled task. Existing local scheduled-task configuration is not
changed by adding this versioned copy. Keep the three files together.

Ready requires n8n health, installed model and a real completed, non-empty
synthetic model answer from inside n8n. Failure exits 1 and must block the test
mail. Output includes model, HTTP status, duration and timestamp, not tokens or
mail contents. startup.log is local and Git-ignored. Use only a trusted local
Ollama instance. This is a readiness check, not an OAuth/Firestore authorization
check or a replacement for the complete mail acceptance test.

The successful service restart test is not a Windows reboot/autostart test.
See docs/feedback09-nachtrag-2026-12-06.txt for evidence and remaining limits.
