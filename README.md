<div align="center">

<img src="./components/assets/img/icons/join-request.svg" height="96" alt="Join logo" />

# Join – Issue Collector

</div>

<div align="center">

![Learning project](https://img.shields.io/badge/Learning_Project-Frontend-4589FF?style=for-the-badge)
![Project status](https://img.shields.io/badge/Status-ready_for_review-1268FF?style=for-the-badge)
![Backend](https://img.shields.io/badge/Backend-Firebase-FFCA28?style=for-the-badge)

</div>

<div align="center">

<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" height="40" alt="HTML5 logo" />
<img width="12" />
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" height="40" alt="CSS3 logo" />
<img width="12" />
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" height="40" alt="JavaScript logo" />
<img width="12" />
<img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-original.svg" height="40" alt="Firebase logo" />

</div>

<div align="center">

Join is a responsive Kanban project management application for organizing tasks,
tracking progress and collaborating through a shared Firebase data store.
It provides authenticated and guest access to the same board, contacts and task workflow.
The Issue Collector extends Join with a public request form and an n8n pipeline
that turns incoming emails into validated, AI-assisted tickets in Triage.

</div>

## Live Demo

[Open Join – Issue Collector (reviewed FTP deployment)](https://andre-wojak.developerakademie.net/)

[Earlier Firebase Hosting deployment](https://join-n8n-andre-2026.web.app/)

[Project repository](https://github.com/andrewojak1618-debug/Join-with-n8n-implem.)

## Latest Collector acceptance — 2026-12-06

Production test **Feedback09-Abgabestand-0612-B**, execution **7631**, passed
on code commit **d7a219c**: urgent priority, open subtasks **Holz** and **Schrauben**,
daily count **4 → 5/10**, zero remaining reservations, and the matching confirmation
read directly in Proton. The exact new ticket was verified in the live member board.
After a temporary hosting outage, **194/194** allowlisted files were restored and
verified byte-identical over HTTPS. The cause of the missing FTP files is unknown.

Collector version: 6a15b8fd-d16d-49ac-b328-8106ff0f00c7.
Regression: **246/246** tests; published Collector checks: **55/55**.
[Final release evidence and limits](docs/feedback09-final-release-2026-12-06.txt) ·
[Latest mail evidence](docs/feedback09-final-mail-2026-12-06.json) ·
[Hosting verification](docs/feedback09-hosting-restored-2026-12-06.json).

The original reviewer email is unavailable; an earlier invalid model classification
was rejected and remains documented. No new status-mail, replay or full device test
is claimed. [Feedback 09](https://trello.com/c/VCJgdf6R) remains open pending the agreed
test window, actual submission and final approval. Earlier dated sections are history.

## Feedback round acceptance — 2026-12-01

Feedback 08 is complete; Feedback 09 is preparing the updated submission evidence.
The reviewed public address is the FTP deployment linked above. The earlier
Firebase Hosting deployment has not been reverified against the December changes.

Evidence combines the November 23 production intake/confirmation and single
status-mail delivery, November 24 isolated duplicate/error/quota checks, and
December 1 desktop/mobile member/guest UI checks and manual Gmail draft handoff.
The draft preserved its recipient, subject, line breaks, umlauts and special
characters. It was not sent again. The email entered in the form does not select
the sending mail account; the actual sender must be checked in the mail app.

The December 1 description mapping uses the validated AI description plus the
AI-generated notice and preserves the original message in `emailBody`. Export
and prepared live-definition regression runs each passed 90 tests; the published
node was verified after restart. No fresh full delivery run after that change
and no migration of historical tickets is claimed.

The two UI findings were corrected on FTP and rechecked at 1440 × 1000 and
390 × 844: the desktop detail title fits without splitting the reported word,
and mobile validation messages occupy their own layout space. Mobile checks
are viewport emulation, not real-device tests. Safari remains separately deferred.
The n8n/Ollama services and configured connections must be running for intake
and status delivery; the static FTP site alone cannot process requests.

Acceptance details and test boundaries: [Feedback 08](https://trello.com/c/ENCDRAVS).
Submission preparation: [Feedback 09](https://trello.com/c/VCJgdf6R).
The historical snapshots below remain dated evidence rather than claims that
the current working tree, GitHub and both deployments are identical.

## Current submission audit — 2026-12-01

[Version, export and live evidence](docs/feedback09-abgabenachweis-2026-12-01.txt) and
[SHA-256 live-file manifest](docs/feedback09-live-manifest.json).
All 193 public allowlisted files returned HTTP 200 and matched the prepared package:
40 byte-identical, 153 differing only in CRLF/LF line endings. Initial regression baseline: 221/221 passed; final regression: 223/223 passed.
Current n8n 2.45.4, container Node v26.12.1, Docker 29.9.2, Compose v5.6.1,
host Node v24.18.0, Git 2.53.0.windows.1, Firebase SDK 12.15.0 and Ollama 0.32.11.
The configured and installed model remains qwen3:4b-instruct; digest is in the evidence.

**Targeted corrections completed on 2026-12-01:** the active Collector now stores
issueType for all three supported classifications, matching the export. The former
personal mailbox was removed from OWN_MAILBOXES in both live and exported filters;
only the configured Collector mailbox remains. Additional own service mailboxes
may be configured there if needed; ordinary personal accounts should not be listed.
Automatic-reply/header and Gmail-alias protection remains covered by tests.

Project regression: 223/223 passed. The two affected Code nodes were tested with
synthetic inputs against both the candidate and the actual published definition:
51/51 passed in each run, without sending mail or writing test tickets.
Published Collector version: de31036e-734a-40ba-a36d-1776e89d4be6; only the filter
and ticket-finalization nodes changed. Connections, settings and status workflow
were verified unchanged; n8n health returned HTTP 200 after restart.
The targeted export marker scan now has zero hits; this is not a universal secret scan.

Parameter review and a fresh isolated import/roundtrip of both exports are complete:
97 Collector / 16 status nodes, exact node/connection/settings match, inactive,
zero credentials and zero executions. The finalizer matched in 72 cases; configured
status-cursor behavior matched in three cases. Live rules match the repository;
compilation and 22 synthetic access-policy tests passed.

**Collector edit finding resolved — 2026-12-01:** a bounded edit path is now live.
Title, description, deadline, priority, category, assignees and subtasks can be edited;
creator, source, issueType, original-mail fields and all other metadata are immutable.
Status changes still require a matching new event in the same atomic batch.
The downloaded published rules match the local source and pass 132 acceptance
cases plus two explicit characterizations of the existing list-entry validation gap
(135 Node tests including the parent). The 223 project regressions and 22 access
policy tests pass. No production test tickets or status mails were created.
See [write-test evidence](docs/feedback09-edit-rules-result.json),
[reproduction instructions](tests/firestore/README.txt) and the
[remaining rule assessment](docs/feedback09-regelpruefung-2026-12-01.json).
Per-entry list validation and semantic date checks remain separate hardening;
the shared guest/member demo access model is unchanged.
Submission remains open for final acceptance and release coordination. No fresh
end-to-end delivery or final submission is claimed. Historical acceptance and deferred Safari/device
tests remain separate. See the dated evidence for the earlier findings and resolution.

## Historical project mailbox update — 2026-11-23

The request form and current workflow exports use **jissuecollector@gmail.com**,
with display name **Join Issue Collector**. The regular Collector and status-mail
workflow now use its separate Gmail connection. The former inbox is no longer
polled by these two workflows; no automatic forwarding has been configured.

The new connection, labels and inbox filter passed a read-only n8n check.
The hosted-form intake and confirmation test passed on 2026-11-23:
`Feedback04-Join-Endtest-2311-H` was processed in execution 6323, filed as
completed in Gmail and acknowledged in the intended sender inbox at 17:31
Europe/Berlin. The matching ticket ID is visible in the recipient screenshot.
This confirms intake and acknowledgement from the new mailbox; a new Board
status-change delivery test is not established by this intake test. Safari
remains deferred.

The updated frontend is prepared in `hosting-dist`. Building this directory does
not publish it: upload its contents to the FTP web root, or deploy Firebase
Hosting separately, before relying on the public form's new recipient.
The workflow exports remain inactive and exclude credentials, saved cursors and
private execution data. Select the new Gmail connection on every Gmail node;
retain and configure the Firebase, review-label and status-start placeholders.

## Submission snapshot — 2026-11-22

C-18 is accepted; its evidence and explicit test boundaries are recorded on the
project card. This snapshot identifies the reviewed implementation, not a new
end-to-end test or deployment.

- Reviewed `main` commit: `989010999d77be837f8f754eed359abd66290de5`.
  Local HEAD and GitHub `refs/heads/main` matched when checked. This documentation
  update follows that revision and is not included in the referenced commit.
- [Project repository](https://github.com/andrewojak1618-debug/Join-with-n8n-implem.)
  returned HTTP 200 with the expected repository title.
- [Hosted Join](https://join-n8n-andre-2026.web.app/) returned HTTP 200 with
  `Welcome | Join`. These are reachability/content checks, not a new browser
  regression or proof that Hosting matches every file in the current Git commit.

### Recorded environment and model

| Component | Observed version or configuration |
| --- | --- |
| Regular and isolated test n8n | 2.45.4, read inside both running containers |
| Node.js inside both n8n containers | v26.12.1 |
| Docker client / server | 29.9.2 / 29.9.2 |
| Docker Compose | v5.6.1 |
| Host Node.js | v24.18.0 |
| Git | 2.53.0.windows.1 |
| Firebase Web SDK | 12.15.0, pinned in application imports |
| Running Ollama server | 0.32.11, read from `/api/version` |
| Collector model | `qwen3:4b-instruct`, configured in the export and present in `/api/tags` |
| Model details | Qwen3, 4.0B parameters, GGUF, Q4_K_M, 2,497,293,803 bytes |

Installed model digest:
`0edcdef34593eac1aa2be9c7d06c432dcf81945adca5eca2f27662c18f168ba0`.
Both running n8n containers use image ID
`sha256:80e23ced901f0e22597d4f3464e3aaf9d835372262ea6f08ef760d8ca35df25c`.
The running server API supplied the Ollama version because its CLI was not on
this shell's PATH. No model was downloaded, changed or invoked for this inventory.
The table records the current environment; it does not retroactively establish
the exact versions used for every historical test. No Firebase CLI was run or
installed, and no historical deployment-tool version is inferred.

### Final export verification

The final sanitized Collector was freshly imported as a new inactive workflow
in the existing isolated n8n instance and exported again. All 97 nodes (including
parameters, types and positions), 115 connections and settings matched the
source. Placeholders were retained; no credentials or pinned data were assigned.
The imported workflow had no active version and zero executions. The regular
Collector's definition, activation and version identifiers remained unchanged.
This closes the final-export structure check; it is not another delivery test
or a fresh Docker/cloud installation. The separate status-workflow import and
delivery evidence remains in its own section below.

### Deferred browser test and other boundaries

**Safari, separately deferred:** Real Safari still needs verification of all
four empty-field messages in Your Request and navigation from Summary to Board.
No Safari pass is claimed by the C-18 completion or these link checks.

**Other untested scope:** A complete new Firebase/frontend/Hosting setup and
the documented Compose example have not been exercised end to end. There was
no new complete production request-to-statusmail run after all recovery changes,
nor a forced concurrent recovery claim, process termination between claim and
result storage, or uncertain external-action timeout. Earlier scenario-specific
results and fixture limitations remain as documented below.

## Preview

![Current Join Summary with blue header, white sidebar and Email Requests tile](./components/assets/img/join-summary-preview.jpg)

## Table of Contents

- [Submission snapshot](#submission-snapshot--2026-11-22)
- [Features](#features)
- [Issue Collector](#issue-collector)
- [Workflow screenshots](#workflow-screenshots)
- [Tech Stack](#tech-stack)
- [Application Architecture](#application-architecture)
- [Requirements](#requirements)
- [Quickstart](#quickstart)
- [Firebase Setup](#firebase-setup)
- [n8n Setup](#n8n-setup)
- [Ollama Setup](#ollama-setup)
- [Usage](#usage)
- [Demo Walkthrough](#demo-walkthrough)
- [Project Structure](#project-structure)
- [Automated Tests](#automated-tests)
- [Deployment](#deployment)

## Features

| Feature           | Description                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Authentication    | Sign up and sign in with Firebase Authentication.                                             |
| Guest access      | Test the application anonymously while using the shared task and contact data.                |
| Summary           | View task totals, status metrics, deadlines and Email Requests (all tickets with source=email).           |
| Add Task          | Create tasks with a title, description, due date, priority, category, assignees and subtasks. |
| Board             | Organize tasks across Triage, To do, In progress, Await feedback and Done.                            |
| Task editing      | Edit, move and delete existing tasks directly from the board.                                 |
| Subtasks          | Add, edit, remove and complete individual subtasks.                                           |
| Search            | Filter board cards by task title or description.                                              |
| Contacts          | Create, edit and delete contacts and display the signed-in user in the contact list.          |
| Shared data       | Store tasks and contacts centrally in Cloud Firestore.                                        |
| Legal pages       | Switch legal content between English and German while preserving the selected language.       |
| Responsive design | Use the application on desktop, tablet and mobile layouts.                                    |

## Issue Collector

- **Public request flow:** Welcome leads to the stakeholder landing page and
  Your Request. Send request opens an email draft containing recipient, subject
  and the full message. The visitor sends that draft in their email application.
- **Email processing:** n8n reads the collector Gmail inbox, excludes own replies,
  automatic replies and delivery failures before reservation, and extracts readable
  text, including from HTML-only messages.
- **AI classification:** Ollama with `qwen3:4b-instruct` extracts title,
  description, issue type, priority and deadline candidates. Validated results
  map to the board categories User Story and Technical Task. Missing or
  contradictory deadlines remain unset rather than being invented.
- **Triage:** New automatically generated tickets start in Triage. The dialog
  shows the original external creator and an AI indicator. Manual tickets also
  support Triage; internal creators and guests are displayed separately.
- **Global daily quota:** At most ten automatic tickets per day, with the day
  changing at midnight in `Europe/Berlin`. Reservations count toward the quota;
  the landing page displays the current usage and switches to the limit view
  when all ten places are used. Further requests remain available for manual work.
- **Duplicate protection and errors:** A stable mail identity prevents repeated
  processing from creating a second ticket. Failed processing releases its
  reserved place; retries are bounded. Error and limit paths send feedback
  without a ticket ID and label the mail for manual processing (`zu bearbeiten`).
- **Successful processing:** The sender receives a confirmation with the ticket
  ID. The source mail receives `erledigt` and leaves the inbox. Separate delivery
  and filing states allow retrying those steps without creating another ticket.
- **Status notifications:** Saved board status changes produce events with a
  unique ID, ticket ID, old/new status and original creator. n8n uses those events
  to send status messages; guests without an address are skipped.

The hosted frontend does not run n8n or Ollama. Automatic ticket creation and
notifications require the configured workflows and services to be running.
The existing collector export is in `n8n/issue-collector-workflow.json`.
The structural workflow imports, isolated status delivery checks and the live
success-path demo on 2026-11-22 have passed. The demo used the existing installation
and connected credentials. Restart verification and a live insufficient-content
check also passed in that installation. A separate n8n setup with new OAuth connections
and its own restart/replay test has now passed, as detailed below. This used isolated
collections in the existing Firebase project; it does not establish a complete
from-scratch cloud, frontend and Hosting installation.

### Workflow screenshots

The overview shows the 89-node Collector editor layout captured before the
reply and review-label recovery branches were added on 2026-11-22. It is not
a complete view of the current export; use the JSON for the current connections. Expand a stage
below for readable detail views; select an image to open it at its original size.
Connections leaving a detail view continue in the overview or an adjacent stage.
The disconnected diagnostic nodes at the top left are separate from the intake path.
Captured on 2026-11-21; these editor views document the structure, not a test execution.
The separate board-status notification workflow is not shown here.

[![Complete Issue Collector workflow](./components/assets/img/collector/collector-overview.jpg)](./components/assets/img/collector/collector-overview.jpg)

<details>
<summary>1. Mail intake, reservation and daily quota</summary>

**Gmail intake, automatic-mail filtering and stable mail identity**

[![Gmail intake, automatic-mail filtering and stable mail identity](./components/assets/img/collector/collector-01-mail-intake.jpg)](./components/assets/img/collector/collector-01-mail-intake.jpg)

**Existing mail reservations and retry eligibility**

[![Existing mail reservations and retry eligibility](./components/assets/img/collector/collector-02-mail-reservation.jpg)](./components/assets/img/collector/collector-02-mail-reservation.jpg)

**Reading and initializing the daily counter**

[![Reading and initializing the daily counter](./components/assets/img/collector/collector-03-daily-counter.jpg)](./components/assets/img/collector/collector-03-daily-counter.jpg)

**Checking the quota and reserving one daily place**

[![Checking the quota and reserving one daily place](./components/assets/img/collector/collector-04-quota-reservation.jpg)](./components/assets/img/collector/collector-04-quota-reservation.jpg)

**Reading the counter again after a version conflict**

[![Reading the counter again after a version conflict](./components/assets/img/collector/collector-05-reservation-retry.jpg)](./components/assets/img/collector/collector-05-reservation-retry.jpg)

</details>

<details>
<summary>2. AI extraction, validation and ticket storage</summary>

**Ollama extraction with the structured output parser**

[![Ollama extraction with the structured output parser](./components/assets/img/collector/collector-06-ai-extraction.jpg)](./components/assets/img/collector/collector-06-ai-extraction.jpg)

**Validating ticket data and saving the ticket with the daily counter**

[![Validating ticket data and saving the ticket with the daily counter](./components/assets/img/collector/collector-07-validation-storage.jpg)](./components/assets/img/collector/collector-07-validation-storage.jpg)

</details>

<details>
<summary>3. Failure handling and reservation release</summary>

**Shared release preparation for AI and validation failures**

[![Shared release preparation for AI and validation failures](./components/assets/img/collector/collector-08-release-preparation.jpg)](./components/assets/img/collector/collector-08-release-preparation.jpg)

**Separate failure states, manual-review labels and label-error storage**

[![Separate failure states, manual-review labels and label-error storage](./components/assets/img/collector/collector-09-processing-errors.jpg)](./components/assets/img/collector/collector-09-processing-errors.jpg)

**Storage failure handling and daily-place release**

[![Storage failure handling and daily-place release](./components/assets/img/collector/collector-10-storage-error.jpg)](./components/assets/img/collector/collector-10-storage-error.jpg)

</details>

<details>
<summary>4. Daily-limit response and manual review</summary>

**Preparing and sending the daily-limit response**

[![Preparing and sending the daily-limit response](./components/assets/img/collector/collector-11-limit-response.jpg)](./components/assets/img/collector/collector-11-limit-response.jpg)

**Recording delivery state and labeling the mail for manual review**

[![Recording delivery state and labeling the mail for manual review](./components/assets/img/collector/collector-12-limit-filing.jpg)](./components/assets/img/collector/collector-12-limit-filing.jpg)

</details>

<details>
<summary>5. Confirmation and successful filing</summary>

**Checking delivery state before preparing the confirmation**

[![Checking delivery state before preparing the confirmation](./components/assets/img/collector/collector-13-confirmation-preparation.jpg)](./components/assets/img/collector/collector-13-confirmation-preparation.jpg)

**Recording confirmation success or a delivery error**

[![Recording confirmation success or a delivery error](./components/assets/img/collector/collector-14-confirmation-result.jpg)](./components/assets/img/collector/collector-14-confirmation-result.jpg)

**Applying the completed label, archiving the source mail and recording filing errors**

[![Applying the completed label, archiving the source mail and recording filing errors](./components/assets/img/collector/collector-15-successful-filing.jpg)](./components/assets/img/collector/collector-15-successful-filing.jpg)

</details>

<details>
<summary>6. Feedback for manual processing</summary>

**Checking and reserving the manual-feedback delivery**

[![Checking and reserving the manual-feedback delivery](./components/assets/img/collector/collector-16-manual-feedback.jpg)](./components/assets/img/collector/collector-16-manual-feedback.jpg)

**Sending manual feedback and recording its result**

[![Sending manual feedback and recording its result](./components/assets/img/collector/collector-17-feedback-result.jpg)](./components/assets/img/collector/collector-17-feedback-result.jpg)

</details>

## Tech Stack

| Technology              | Purpose                                                        |
| ----------------------- | -------------------------------------------------------------- |
| HTML5                   | Semantic page and component structure                          |
| CSS3                    | Responsive layouts, Figma-based styling and interaction states |
| JavaScript ES6+         | Routing, rendering, validation and application logic           |
| Firebase Authentication | Email/password and anonymous guest authentication              |
| Cloud Firestore         | Shared task and contact persistence                            |
| Firebase Hosting        | Public deployment of the application                           |
| n8n and Gmail           | Email intake, processing, confirmations and status notifications |
| Ollama                  | Local AI classification with qwen3:4b-instruct                  |
| Node.js test runner     | Automated tests for central application logic                  |

## Application Architecture

Join uses a multi-page architecture. The HTML files in the project root are
small route entry documents. `main.js` loads the matching page component and,
for protected pages, the shared application layout.

Visible markup is organized according to Atomic Design:

- `atoms` contain the smallest reusable UI elements.
- `molecules` combine atoms into focused controls.
- `organisms` provide larger reusable interface sections.
- `pages` contain route-specific content.
- `templates` provide shared page layouts.

The JavaScript layer separates rendering, validation, stores, Firebase adapters
and feature-specific interactions into focused files.

## Requirements

- Current browser, Git, Node.js LTS and npm; VS Code Live Server for the frontend.
- Windows with Docker Desktop's WSL2/Linux-container backend for the documented
  n8n setup. Start Docker Desktop and wait for its engine before Docker commands.
- Ollama for Windows and sufficient RAM/disk space to load `qwen3:4b-instruct`.
  A compatible GPU improves inference speed; verify a real model response locally.
- Internet access for Firebase, Google OAuth/Gmail, images and model downloads.
- Authorized access to Firebase project `join-n8n-andre-2026`, a registered Web app,
  Firestore `(default)` database, and Google Cloud API/OAuth configuration.
- A dedicated Gmail collector account and a separate sender for end-to-end tests.
  An email application or browser mail handler is required for the request draft.

The hosted frontend needs no local installation. Email automation additionally
needs running n8n/Ollama services and connected credentials. The isolated setup used n8n 2.45.4 and
`qwen3:4b-instruct`. Exact Docker/Compose and Ollama versions and the model digest
remain to be recorded for a reproducible environment inventory; no broader
version compatibility matrix is claimed here.

### Installation scope and required inputs

A frontend checkout, email intake and status notifications are separate setup stages.
Prepare the following before starting; a clone alone does not configure cloud accounts.

| Required input | Where it comes from |
| --- | --- |
| Target project and Web app settings | Firebase Console; use a separate project for an independent installation. |
| Firestore `(default)`, rules and indexes | Target project plus the repository configuration; enable sign-in providers in Console. |
| Collector address and sender test account | Two accessible mailboxes; the sender must be able to receive replies. |
| OAuth client and allowed accounts | Google Cloud project with Gmail/Firestore APIs, consent settings and redirect URI. |
| Gmail label IDs | The target collector account; label IDs cannot be copied between accounts. |
| Ollama endpoint and model | Host API reachable from the n8n container, with `qwen3:4b-instruct` installed. |
| Mail handler | A configured browser/OS handler for `mailto:`; Gmail sign-in alone is insufficient. |

Before starting containers, run `docker version` and `docker compose version`.
The Docker server must respond, and Compose must support `docker compose` commands.
Check that ports 5500 (frontend), 5678 (n8n) and 11434 (Ollama) are available,
or identify the existing service using them. Do not start a competing n8n listener.
There is no frontend compilation or npm install step. Hosting uses the Node.js
packaging command described under Deployment.

### Setup order and remaining installation gaps

1. Clone the repository and record `git rev-parse HEAD` for the version being installed.
2. Configure the target Firebase project and local Web configuration; verify login,
   guest access, and tasks/contacts through Live Server.
3. Install Ollama, pull the model and verify one response before importing the workflow.
4. Start the isolated n8n installation, connect credentials and replace workflow placeholders.
5. Run the intake acceptance checks below with one unique test mail.
6. Import and verify the separate status-notification workflow.
7. Configure Hosting separately if a public deployment is required.

C-18's evidence review is complete. The current environment, model digest and
project-link checks are recorded in the submission snapshot above. The isolated
installation test used repository revision `2ee920c`, n8n 2.45.4 and
`qwen3:4b-instruct`; current inventory values must not be assumed for that entire
historical run.

A complete from-scratch Firebase/frontend/Hosting setup and the Compose example
remain untested. The isolated n8n setup reused the existing Firebase project and
Ollama service. Its new OAuth connections, automatic intake, confirmation,
filing, status delivery and replay after restart passed. Separate error/limit
checks include recipient delivery, recovery and forced replay, but do not
constitute one fresh-install run of every scenario against the final combined
export. C-18 completion does not remove these limits on installation claims.

## Quickstart

```powershell
git clone https://github.com/andrewojak1618-debug/Join-with-n8n-implem..git Join
cd Join
node --version
npm --version
```

Complete Firebase Setup below. Open `index.html` with VS Code **Live Server** and
use `http://127.0.0.1:5500/index.html` (adjust the port if Live Server selects another).
Do not open through `file://`. If Python is installed, an alternative is
`python -m http.server 5500 --bind 127.0.0.1`; Python is not otherwise required.
For automatic emails, continue with n8n Setup and Ollama Setup.

## Firebase Setup

Use the existing project for authorized team work. For an independent test project,
use its own IDs and accounts throughout; do not point isolated tests at live data.

1. In Firebase Console, select the project and verify Authentication has
   **Email/Password** and **Anonymous** sign-in enabled. Add the actual development
   hosts (`localhost` and/or `127.0.0.1`) to Authorized domains without port or scheme.
2. Verify the `(default)` Cloud Firestore database exists. The repository config
   specifies `europe-west3`. Use the checked-in `firestore.rules` and
   `firestore.indexes.json`; do not replace them with open test-mode rules.
3. In Project settings > General, select the registered Web app and copy its
   Firebase SDK configuration into the local template below. These Web settings
   are distinct from n8n's Google OAuth client ID and secret.

```powershell
# Only on a new checkout; preserve an existing local configuration.
Copy-Item components/js/firebase/firebaseConfig.example.js components/js/firebase/firebaseConfig.js
```

Replace the template values for `apiKey`, `authDomain`, `projectId` and `appId`,
retaining `window.joinFirebaseConfig = { ... };`. This project keeps that file
Git-ignored. Never add OAuth secrets, service-account keys or passwords to it.

```powershell
node --check components/js/firebase/firebaseConfig.js
git check-ignore components/js/firebase/firebaseConfig.js
npx -y firebase-tools@latest --version
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use join-n8n-andre-2026
```

An authorized maintainer can deploy the reviewed rules/indexes with
`npx -y firebase-tools@latest deploy --only firestore --project join-n8n-andre-2026`.
This changes the shared backend; it is not required for every frontend checkout.
The Hosting section in `firebase.json` publishes only `hosting-dist`, generated
from an explicit file list. Follow Deployment below after preparing the local Web
configuration. The existing Firestore section and multi-page routes are preserved;
there is no blanket rewrite to `index.html`.

The landing-page endpoint in `components/js/stakeholder.js` also contains the
project ID. Change it along with `.firebaserc` and the Web config for another
project. Keep the day format `YYYY-MM-DD` and time zone `Europe/Berlin` consistent.
The public daily-counter document must contain only dailyLimit, completedCount
and reservedCount; extra fields cause the checked-in read rule to reject access.
Check login, guest access and loading contacts/tasks before testing automation.
Reference: [Firebase Web setup](https://firebase.google.com/docs/web/setup).

## n8n Setup

### Existing local installation

Start Docker Desktop first, then inspect and start the existing container:

```powershell
docker ps -a --format "table {{.Names}}\t{{.Image}}\t{{.Status}}"
docker start n8n
docker logs --tail 50 n8n
```

Open `http://localhost:5678`. If `n8n` does not exist, use the fresh-install steps.
Do not recreate or delete an existing container/volume to fix an OAuth error.

### Fresh local installation with Docker Compose

Use this only for a new installation, not to migrate the existing `n8n` container.
The running project installation reported n8n `2.45.4` on 2026-11-21. The example
pins that version. Isolated n8n setup and restart passed on it; this Compose
example and a complete from-scratch cloud/frontend setup remain unverified.
Do not silently replace it with `latest`. Record any deliberately chosen version.

From the repository root, create the ignored local configuration directory:

```powershell
New-Item -ItemType Directory -Force n8n/local
```

Save this as `n8n/local/compose.yaml`. It is a minimal local setup for this project,
not the additional Assistant/sandbox stack described in the broader vendor guide.

```yaml
name: join-collector-local
services:
  n8n:
    image: docker.n8n.io/n8nio/n8n:2.45.4
    restart: unless-stopped
    ports:
      - "127.0.0.1:5678:5678"
    environment:
      GENERIC_TIMEZONE: Europe/Berlin
      TZ: Europe/Berlin
      N8N_ENFORCE_SETTINGS_FILE_PERMISSIONS: "true"
    volumes:
      - n8n_data:/home/node/.n8n
volumes:
  n8n_data:
```

With no other service listening on port 5678, run from the repository root:

```powershell
docker compose -f n8n/local/compose.yaml config --quiet
docker compose -f n8n/local/compose.yaml pull
docker compose -f n8n/local/compose.yaml up -d
docker compose -f n8n/local/compose.yaml ps
docker compose -f n8n/local/compose.yaml logs --tail 50 n8n
docker compose -f n8n/local/compose.yaml exec n8n n8n --version
```

Open `http://localhost:5678` and create the local owner account. For this Compose
installation, use `docker compose -f n8n/local/compose.yaml stop` and `up -d` to
stop/start it; `docker start n8n` applies only to the separately named legacy container.
The project-prefixed volume keeps workflow data, credentials and encryption-key state.
Back it up together before upgrades; do not use `down -v`, which removes the data volume.

See [n8n Docker Compose documentation](https://docs.n8n.io/deploy/host-n8n/install-options/install-using-docker-compose.md).
This README example has not yet been used for a complete fresh-install acceptance run.

### Google credentials and workflow import

1. Enable Gmail API and Cloud Firestore API in the relevant Google Cloud project.
   Configure the OAuth consent screen and add the connecting accounts as test
   users when the app is in Testing mode. Create a Web application OAuth client.
2. In n8n create **Gmail OAuth2 API** and **Google Firebase Cloud Firestore OAuth2
   API** credentials. Register the exact redirect URL shown by n8n with the OAuth
   client (local default: `http://localhost:5678/rest/oauth2-credential/callback`).
   Enter the client ID/secret only in n8n. Connect Gmail as the collector account;
   connect Firestore as an account with authorized database read/write access.
3. Grant the requested service scopes and test both credentials. OAuth Firestore
   access needs appropriate Google Cloud IAM permissions; frontend security rules
   are not a substitute. Do not weaken Firestore rules to repair a token error.
4. Import `n8n/issue-collector-workflow.json` through **Import from File** into an
   inactive workflow. Reassign credentials on every Gmail, Firestore HTTP and
   Ollama node, including failure/retry branches; exports contain no usable secrets.
5. Replace every `YOUR_FIREBASE_PROJECT` with the target project ID. The project
   mailbox is `jissuecollector@gmail.com` (display name **Join Issue Collector**).
   For another installation, replace this address throughout the Collector export,
   including the Gmail search and both identity expressions, and update
   `components/js/email-mask.js` and the delivery hint in `email-mask.html`.
6. Create Gmail labels `zu bearbeiten` and `erledigt`. Replace each
   `YOUR_REVIEW_LABEL_ID` with the actual ID of `zu bearbeiten`, not its display
   name. Check the workflow's name-based lookup for `erledigt` in the same account.
7. Keep Gmail Trigger's full response (`Simplify` off) and one-minute polling.
   The export uses `in:inbox to:jissuecollector@gmail.com -from:jissuecollector@gmail.com -from:no-reply@google.com -from:no-reply@accounts.google.com`.
   This excludes own messages and Google account notices; it is not a complete
   spam or system-mail filter. Retain the downstream automatic-mail filter,
   global limit 10 and `Europe/Berlin` day calculation.
8. Test connections and a uniquely named mail before publishing/activating the
   workflow. Disable duplicate/test listeners on the same inbox. Automatic polling
   only works while n8n is running and the workflow is published/active.

### Collector recovery states

Reprocessing the same mail identity first checks a failed review label, then
existing reply state, before considering ticket processing. These branches run
when the existing mail is processed again; they are not independent retry timers.
Do not change a mail identity to force a retry.

- **Manual and limit replies:** A definite rejection can be retried without new
  AI processing, ticket creation, quota changes or filing. Successful recovery
  stores `sent` and the Gmail message ID. `sent`, `sending` and `unconfirmed`
  are not automatically resent. Manual feedback requires `quotaState: released`.
  Older failed limit replies additionally require a saved definite HTTP rejection;
  a legacy `failed` value alone is insufficient evidence that delivery failed.
- **Review label:** `manualLabelStatus: failed` has its own branch even if the
  reply was already sent. It uses a versioned claim, adds only the configured
  `zu bearbeiten` label and records `applied` after Gmail confirms that label.
  It does not remove `INBOX`, send a reply or release a place. The branch ends
  there; if a reply also remains failed, a later processing attempt handles it.
- **Bounds and intervention:** Each of these new branches allows at most three
  recovery attempts. Claims and result writes use document-version conditions.
  A label claim records `pending`; an interrupted claim is not automatically
  reclaimed. Inspect Gmail and the execution/reservation before resolving
  `pending`, `sending`, `unconfirmed` or exhausted attempts. Do not blindly
  reset state after an uncertain outcome. A successful external action followed
  by a failed result write remains a case requiring inspection.
- **Confirmation and completed-mail filing:** Their existing separate states
  allow recovery of the missing confirmation or `erledigt`/archive action
  without creating another ticket. The live evidence below covers definite
  rejection; it is not proof of every interrupted or uncertain-delivery case.

Replace `YOUR_REVIEW_LABEL_ID` in both the label request and its result check.
The reply and label branches are included in the repository export and were
published to the regular Collector. Their live failure/replay evidence was
collected in isolated copies, not by injecting faults into the regular workflow.

The separate status workflow is supplied as `n8n/status-notification-workflow.json`.
Configure and import it separately as described below; importing the collector alone
does not install status notifications. See the separate import and delivery results below.
For an external OAuth app in Testing mode, refresh tokens with these service scopes
expire after seven days; reconnecting may therefore be required even if Docker is healthy.
See [Google refresh-token expiration](https://developers.google.com/identity/protocols/oauth2#expiration).
Reference: [Google OAuth setup in n8n](https://docs.n8n.io/integrations/builtin/credentials/google/oauth-single-service/).

### Status-notification workflow

Import `n8n/status-notification-workflow.json` as a separate, inactive workflow.
It contains the published 16-node status pipeline exported on 2026-11-21.
Credentials, pinned data, saved polling cursors, workflow ownership/version metadata
and deployment-specific identifiers have been removed. The fresh import and separate
isolated delivery check passed as documented below.

Before activation, configure these values throughout the imported workflow:

| Setting | Required value |
| --- | --- |
| `YOUR_FIREBASE_PROJECT` | The same project as the Board and collector, using database `(default)`. |
| `YOUR_MESSAGE_ID_DOMAIN` | A domain for your installation's Message-ID, such as its Hosting domain, without scheme or path. |
| `YOUR_STATUS_START_UTC` | UTC cutoff in `Neue Statusereignisse`, for example the actual activation time from `(Get-Date).ToUniversalTime().ToString('o')`. Set it before creating the test event. |
| Firestore OAuth2 credential | Assign to the five Firestore HTTP nodes listed below. |
| Gmail OAuth2 credential | Assign the connection for `jissuecollector@gmail.com` to `Statusnachricht senden`; this account sends the notifications. |

The workflow has five Firestore HTTP nodes: `Statusereignisse lesen`,
`Versand reservieren`, `Versand speichern`, `Fehlgeschlagene Zustellungen lesen`
and `Wiederholung reservieren`. Assign the Firestore credential to each of these.
No Ollama credential or Gmail label IDs are needed for this separate workflow.

`Jede Minute` polls once per minute; it is not a webhook. The event query reads
the `statusEvents` collection group created by saved Board status changes.
Each event must include `ticketId`, `oldStatus`, `newStatus` and a creator map
whose `email` identifies the original recipient. Allowed statuses are `triage`,
`todo`, `in-progress`, `feedback` and `done`. Events without a creator address
are skipped. Configure the Board against the same project before testing.

The initial cutoff prevents sending historical events from a previous installation.
The exported cursor is empty; an unchanged placeholder stops processing with an
explicit configuration error. After published runs, n8n stores its event cursor
in workflow static data. Keep the persistent n8n volume across restarts. Do not
reset the cursor or set an old cutoff against shared data merely to test import.

`issue-collector-status-deliveries/{eventId}` stores delivery reservations and
results. Existing reservations suppress a second initial send. `sent` records the
Gmail message ID; `failed` stores error details and the message needed for retry.
The second schedule branch retries `failed` records using an update-time condition
to reserve each retry. The current export has no retry-count limit or backoff;
an ongoing definite failure is retried on subsequent polls. `unconfirmed` results
and outstanding `reserved` records are not automatically resent: inspect Gmail
and execution history before recovery to avoid duplicate mail. A stable Message-ID
alone does not guarantee Gmail deduplication.

Use a separate test project for import checks, including an empty delivery
collection: the retry branch reads failed records independently of the event cutoff.
Activate only one status workflow for the target project. Create and move one test
ticket after the configured cutoff, then verify the event ID, creator address,
ticket ID, one received status mail and the matching `sent` delivery record.
Repeat the same event and restart n8n to verify duplicate protection and persistence.
Automatic polling and status delivery passed in the existing installation on
2026-11-22, as recorded below. Restart persistence also passed in that existing
installation. The separate n8n setup/restart check below adds new-connection and
forced-replay evidence; full cloud/frontend installation remains outside its scope.


### Verified status-workflow checks — 2026-11-21

- **Fresh import:** Imported the sanitized 16-node JSON into n8n 2.45.4 with a
  new, separate Docker data volume. A read-back export confirmed the workflow
  was inactive and had no credential bindings. This check did not send mail.
- **Isolated delivery:** Imported a separate test copy into the existing n8n
  installation and assigned its existing Gmail/Firestore connections. Only
  separate test collections for status events and delivery records were used.
  The schedule was replaced by a manual trigger for controlled execution.
- **Result:** A synthetic event for an isolated test ticket changed from `triage`
  to `todo`. Exactly one
  message arrived in the designated test recipient's Gmail inbox, showing that
  ticket ID and the readable status “Offen”. The delivery record was `sent`.
- **Repeat:** Processing the same event again encountered the existing delivery
  reservation (`ALREADY_EXISTS`) and did not send another message. The sender's
  mailbox contained exactly one matching message after the repeat.
- **Production unchanged:** Before/after exports confirmed the regular status
  workflow's version, nodes and connections were unchanged and it remained active.
  The test copy remained inactive after the manual runs.

These are two complementary import/delivery checks, not a full installation
acceptance. The synthetic event did not test a Board interaction. The later live
demo below verified automatic polling and an actual Board change using the
existing installation. The restart check below adds persistence evidence for
that installation. New OAuth connections were subsequently verified in the
separate n8n setup described below.

### Verified live demo — 2026-11-22

The regular Collector and status-notification workflows were tested in the
existing installation with its connected credentials. Ollama was started before
processing, and n8n could reach the installed `qwen3:4b-instruct` model.

- **Intake and AI:** One new external test email automatically triggered the
  Collector. Exactly one corresponding ticket appeared in the hosted Board's
  Triage column, with the full message, external creator, AI indicator,
  Technical Task category, Medium priority and no invented deadline.
- **Confirmation and filing:** The sender received exactly one confirmation
  containing that ticket's ID. The reservation was `completed`, confirmation
  state `sent` and filing state `filed`. The original email had `erledigt`
  and no `INBOX` label. The daily counter showed one completed place and zero
  reserved places, with a limit of ten.
- **Board change and status mail:** Moving the same ticket once from Triage to
  To do produced one event with its ticket ID, old/new status and original
  creator. Automatic status processing recorded `sent`. The creator received
  exactly one status message with the same ticket ID and readable status “Offen”.
  The recipient mailbox contained two messages for the demo: one confirmation
  and one status notification.
- **Scope:** Regular workflow definitions were unchanged. Technical execution,
  ticket, event and delivery references are recorded on C-18, not in this README.
  This run began with a sent test email; it did not repeat the public form/mail
  handler test or inject an error/limit failure.

### Verified restart — 2026-11-22

The existing n8n 2.45.4 container was restarted with its persistent data volume.
The service became reachable again, both regular workflows remained active,
and the stored trigger/cursor state and connected credentials were retained.

- **Automatic processing:** A new external email started the Collector without
  a manual run. Exactly one Triage ticket, one confirmation with its ticket ID,
  and the expected `erledigt` filing without `INBOX` were verified.
- **Status delivery:** Moving that ticket once from `triage` to `todo` created
  one matching event. Exactly one status message with the correct ticket ID
  and new status arrived in the creator's inbox.
- **Persistence and duplicates:** Previously sent message IDs remained unchanged;
  no extra delivery caused by the restart was observed. This was not a forced
  replay of the same email or event. The isolated repeat test above remains
  a separate duplicate-prevention check.
- **AI limitation found:** The restart email contained only a test identifier.
  Although the technical flow passed, the model invented ticket content from
  the calendar aid. This was not accepted as correct classification. The fix
  and subsequent live regression check are recorded below.

### Verified insufficient-content handling — 2026-11-22

The Collector prompt, output schema and validation now require an explicit
`hasActionableRequest` result and a verbatim `sourceQuote` from the email.
Calendar metadata must not become ticket content. Missing evidence, test-only
identifiers and greetings are rejected; short concrete issues remain valid.

- **Isolated checks:** Four real Ollama cases distinguished identifiers and
  greetings from short and detailed issue reports. All 158 automated tests
  passed, including 16 Collector tests covering invented evidence and the
  existing release/review path.
- **Regular workflow:** The three corrected nodes were published and verified
  in the active Collector. Its connections were unchanged. A new greeting-only
  email automatically triggered the regular workflow with `qwen3:4b-instruct`.
- **Model and validation:** The output had `hasActionableRequest: false`, empty
  title, description and source quote, `issueType: unknown`, and no deadline
  candidates. Validation rejected it; no corresponding ticket was stored.
- **Review and quota:** The mail reservation became `manual_review` with
  `quotaState: released`. The counter went from two completed/one reserved
  during processing to two completed/zero reserved. The original email stayed
  in the inbox with the configured review label. The manual reply was recorded
  as `sent`; this check did not independently verify the recipient's inbox or
  replay the same mail.

Execution and test-data references are kept on C-18. These results establish
the observed cases, not a guarantee against every possible model fabrication.

### Verified isolated n8n setup and restart — 2026-11-22

The imported Collector and status workflow ran in a separate n8n 2.45.4 instance
on port 5680 with its own persistent volume and newly connected Gmail/Firestore
credentials. Only dedicated test collections in the existing Firebase project
were used. The Gmail trigger was restricted to the test sender and subject.

- **Automatic intake:** A real email triggered the Collector without a manual
  start. The installed `qwen3:4b-instruct` model processed the concrete issue;
  exactly one corresponding ticket was stored with status `triage`.
- **Confirmation and filing:** Exactly one confirmation with the correct ticket
  ID arrived. The reservation was `completed`, confirmation `sent` and filing
  `filed`. The original email had `erledigt` and no `INBOX` label. The test
  counter was one completed place, zero reserved places, daily limit ten.
- **Status notification:** An isolated helper atomically changed the test ticket
  from `triage` to `todo` and created its event with the original creator.
  Automatic polling sent exactly one status email with the same ticket ID and
  readable status “Offen”; its delivery record was `sent`.
- **Restart and forced replay:** After restarting only the test container, the
  same original email and the same status event were explicitly processed again.
  No second ticket, confirmation or status email was produced. Stored Gmail IDs
  and the test counter remained unchanged; credentials worked without reconnecting.
  The recipient mailbox and sender query still contained exactly two matching
  messages: one confirmation and one status notification.
- **Production isolation:** No regular workflow was edited or restarted.
  A before/after export confirmed the regular Collector's nodes, connections,
  settings, active version and activation state were unchanged.

**Test boundaries:** This verifies the isolated n8n setup and its persistence,
not a new Firebase project, a new Ollama installation, the README Compose example,
frontend/Hosting installation or the public form/mail handler. The status change
used an atomic API helper, not the regular Board UI. Only the status test copy
added `Auto-Submitted: auto-generated` and `X-Auto-Response-Suppress: All` to
prevent its reply from entering the regular Collector as a new request; this
adaptation is not claimed as a change to the repository export. No failure or
limit was injected in this run. Private test identifiers and execution references
remain on C-18 rather than in this README.

### Verified error, limit and recovery checks — 2026-11-22

The following C-18 runs supplement the historical IC-11, IC-12, IC-14 and IC-17
acceptances. They used inactive, manually executed copies in the separate n8n
instance, dedicated test collections and real Gmail/Firestore requests where
specified. Regular workflows were unchanged during fault injection. Technical
mail/event IDs, collection names and execution references remain on C-18.

| Scenario | Observed result | Test boundary |
| --- | --- | --- |
| Insufficient input and AI connection failure | One feedback message without a ticket ID, no ticket, and one total quota release after repeating the same mail. A fresh AI-error mail confirmed the corrected replay check. | Real input mail and isolated failure; not a general guarantee of AI accuracy or every network-failure timing. |
| Storage failure after reservation | Firestore rejected the ticket commit; reservation became `failed`/`released`, no ticket or success confirmation, one received feedback message. Replay made no second reservation, release or reply. | Invalid update-time condition caused a definite atomic-commit rejection, not a timeout after a possibly successful commit. |
| Two overlapping arrivals at 9/10 | One automatic ticket and confirmation; the other mail took the limit path with one limit reply, review label and `INBOX` retained. Final counter 10 completed/0 reserved. Replaying both changed no ticket, counter or message IDs. | The initial nine completed places were a synthetic counter value. Runs overlapped, but a simultaneous Firestore commit conflict was not forced. |
| Confirmation failure | Definite Gmail rejection stored; recovery sent one confirmation with the original ticket ID and completed filing. Third pass sent nothing. Ticket and counter stayed unchanged. | Invalid MIME raw payload caused rejection before delivery; uncertain delivery was not injected. |
| Completed-mail filing failure | Invalid label caused saved filing failure. Recovery added `erledigt` and removed `INBOX`, without a new ticket or second confirmation. Third pass changed nothing. | Separate from the review-label path and from network interruption. |
| Manual and limit reply failure | Both definite Gmail errors stored. Recovery sent exactly one received reply of each type, without ticket IDs. Replay did not claim or send; test tickets and counter remained unchanged. | Prepared reservations and counter isolated the reply branch; initial intake and quota release were not repeated in this run. |
| Statusmail failure | Error, event reference and retry message stored. Recovery sent one received message with the correct ticket reference and status. Fresh-cursor replay hit `ALREADY_EXISTS` and sent nothing. | Synthetic saved event, not a new Board interaction. The existing retry branch made a second rejected attempt during the initial failing run. |
| Review-label errors | Limit, AI, validation and storage label nodes each stored failed state, mail ID, step and a nonempty error. A separate label-read error stored filing failure. | Prepared upstream data exercised the real label/error-storage boundary. The four Gmail nodes exposed only a generic service error; the label-read test used a missing resource (404), not a network outage. |
| Independent review-label recovery | Four failed test reservations with already-sent replies became `applied`, each with one attempt. Only `zu bearbeiten` was added; replay changed nothing and sent no reply or quota operation. | Four reservations referenced one existing archived mail. No complete intake or fresh quota-release cycle was executed. |
| New inbox mail, label recovery | A new real mail initially had `INBOX` and no review label. Recovery added only `zu bearbeiten`, kept `INBOX`, and replay performed no claim or label change. Reservation, Gmail state and outgoing messages stayed unchanged on replay. | Prepared failed-label/sent-reply reservation; the sent-reply value was a fixture, not a claim that this mail received feedback. |

### Recovery publication and remaining boundaries

The processing-retry correction, separate reply recovery and independent label
recovery were subsequently published to the regular Collector and sanitized
export. Published versions were read back and matched to the intended nodes and
connections; n8n health checks passed after restart. Existing unrelated nodes
and settings were retained. Final label-branch publication includes 188 passing
automated tests; 30 focused recovery tests passed again before its commit.
These checks supplement the live evidence; they do not establish delivery alone.

The latest reply/label duplicate checks used already-recovered records in the
isolated copies. They verified unchanged records and outgoing mail, including
`INBOX` for the new label test. No new complete production intake-to-statusmail
run was performed after combining all recovery changes. Earlier structure-only
import checks apply to their recorded exports, not automatically to later JSON.

Not exercised: concurrent recovery claims, process termination between claim and
result storage, or a timeout after a possibly completed external action. Version
guards are configured and covered locally; a live race was not forced. Pending
claims and uncertain outcomes require the inspection described above. The status
workflow still has no retry-count limit/backoff for definite failures and does
not automatically resend `unconfirmed` or outstanding `reserved` deliveries.

The isolated n8n installation/restart evidence remains separate from a complete
new Firebase/frontend/Hosting installation and the untested Compose example.
The current environment/model inventory is recorded in the submission snapshot;
it does not establish historical versions for every earlier run. The previously deferred real Safari
browser check is also separate from these backend tests. C-18's completed acceptance
review retains these boundaries; no additional test is implied by this
documentation update.

## Ollama Setup

Install [Ollama for Windows](https://docs.ollama.com/windows), then open a new
PowerShell terminal. The desktop app normally runs the API in the background.

```powershell
ollama --version
ollama pull qwen3:4b-instruct
ollama list
Invoke-RestMethod http://localhost:11434/api/tags
ollama run qwen3:4b-instruct "Antworte kurz mit: Bereit"
```

If the API is not running, start `ollama serve` in a separate terminal and keep
it open. Do not start a second server when port 11434 is already occupied.
In n8n create an Ollama credential with Base URL
`http://host.docker.internal:11434` for Docker Desktop, or
`http://localhost:11434` when n8n runs directly on the same host. Select
`qwen3:4b-instruct` in **Ollama Chat Model** and test the credential plus model node.

If Docker cannot reach the host API, check Ollama's bind address and Windows
firewall. Where needed, configure `OLLAMA_HOST=0.0.0.0:11434` for Ollama and restart
it, restricting firewall access to the local Docker environment. This exposes a
listener beyond loopback; do not expose the unauthenticated API to the internet.
See [Ollama with n8n](https://docs.ollama.com/integrations/n8n) and
[Ollama server configuration](https://docs.ollama.com/faq).

### Setup checks and recovery

| Symptom | Check |
| --- | --- |
| Docker named-pipe/WSL error | Start/restart Docker Desktop, wait for engine, then `docker start n8n`. |
| Google credential needs reconnecting | Reconnect that credential and grant its scopes; check consent/test-user settings. |
| Firestore permission denied | Check account, project, IAM for n8n, and auth/rules for the frontend separately. |
| Ollama unavailable | Check `/api/tags`, model tag and Docker-versus-host Base URL. |
| No automatic Gmail run | Check published/active workflow, collector account, inbox search and polling. |

After setup, send one unique test mail and verify one Triage ticket, one matching
confirmation, `erledigt` without INBOX, and the matching daily counter. Repeat
processing to check duplicate prevention. Test status notifications only after
their separate workflow is installed. Record the Git commit, n8n/Docker/Compose/Ollama versions, the model ID from
`ollama list`, and results on C-18. Restart n8n, then repeat a new-mail test to
verify persistent credentials and automatic polling. Keep workflow execution IDs
and test ticket IDs with the result; never record tokens or passwords.
These are full setup/restart acceptance steps for a new installation. The isolated
n8n setup above passed with new connections, restart and forced replay. Its stated
boundaries still apply: it does not establish a complete cloud/frontend installation.


## Usage

- From Welcome, choose Create request for the public email request flow.
- Choose Member log in to sign in, register or use the guest login.
- Review task totals and the next deadline on the Summary page.
- Create a task through Add Task or from a Board column.
- Assign contacts, choose a priority and add subtasks.
- Move task cards between the five workflow columns using drag and drop or the mobile status menu.
- Open a task card to edit its data or complete individual subtasks.
- Search the board by task title or description.
- Manage contacts from the Contacts page.

Guest and authenticated users work with the same shared Firestore data set.

## Demo Walkthrough

The steps below are a presentation guide. The separately recorded live result
covers the existing installation from incoming email to status notification.
Use a unique subject such as `DEMO-YYYYMMDD-HHMM - Board does not load` to
identify each run.

### Before the demonstration

- Open the hosted Join app, the sender's mailbox, the collector inbox and n8n
  Executions. Use a separate sender account with an address you can read.
- Confirm Firebase is reachable, Ollama responds, and the regular collector and
  separate status-notification workflow are active. Only one intake workflow
  should watch this inbox. A fresh import also needs the configured status workflow.
- Check today's Europe/Berlin quota: fewer than ten completed plus reserved
  places are needed for the automatic success path. Record its starting value.
  Do not reset the shared production counter for a demonstration.

### From request to confirmation

1. Open Welcome and select **Create request**. On the stakeholder landing page,
   show the quota and select **Create request** to open **Your Request**.
2. Enter your name, the actual sender address, the unique subject and a clear
   message, for example: `When I open the Board, the task list stays empty.
   Please investigate. There is no deadline.` Keep the example free of private data.
3. Select **Send request**. This only opens a draft; it does not submit a ticket.
   Verify recipient `jissuecollector@gmail.com`, subject and complete message,
   including the appended name and email. For another installation, use its
   configured collector. Send the draft once from the matching sender account.
   If Outlook opens instead of Gmail, configure the browser/OS mail handler;
   being signed into Gmail alone does not select it as the mailto handler.
4. In n8n Executions, find the run for that mail. Allow the one-minute polling
   interval plus model processing time. Follow filtering, mail/day reservation,
   Ollama, validation, ticket storage, confirmation and filing. If processing
   fails, inspect that execution rather than sending duplicate demonstration mail.
5. Use **Member log in** to enter Join and open Board. Find exactly one matching
   ticket under **Triage**. Open it and record its ticket ID; check title,
   description, category, priority, external creator and AI indicator. With this
   example, no deadline should be invented. AI wording may vary.
6. In the sender's inbox, verify exactly one confirmation with that same ticket
   ID. In the collector, verify the source mail has **erledigt** and is no longer
   in Inbox. Compare the quota with its starting value: one completed place added
   and no outstanding reservation for this mail, assuming no concurrent requests.

### From board change to status email

7. Move that ticket once from **Triage** to **To do** using desktop drag and drop
   or the mobile status menu. Wait for the save to succeed, then reload the Board
   to confirm the new status persists; do not move it again merely to refresh.
8. In the status workflow's execution, match the event ID and ticket ID, old/new
   status and original creator's address. In that creator's inbox, verify exactly
   one status message with the same ticket ID and the understandable new status.
   This is a second type of message, separate from the creation confirmation.
   A guest ticket without an email address intentionally receives no status mail.
9. Record subject, execution/event references, ticket ID, quota before/after and
   message counts on C-18. Keep credentials and private mail content out of Git.
   Do not delete shared records as part of the presentation without agreement.

### Optional error and limit demonstrations

Use isolated test reservations/counters for fault injection. At ten of ten,
show the manual-processing explanation: no automatic ticket, one limit reply
without a ticket ID, and **zu bearbeiten** while the mail remains in Inbox.
For a controlled AI/validation/storage failure, verify feedback without a ticket
ID, **zu bearbeiten**, no ticket/success confirmation and one release of the
reserved place even on retry. Do not disable production services to stage this.
If the status workflow is unavailable, mark the final stage as unverified rather
than presenting a creation confirmation as proof of a status notification.

## Project Structure

- `components/assets/`: fonts, images and icons.
- `components/css/` and `components/html/`: shared controls, dialogs and pages.
- `components/js/`: page logic, stores, Firebase adapters and validation.
- `n8n/`: collector and status-notification workflow exports; `n8n/local/` is ignored for local material.
- `tests/`: automated checks; `tests/local/` is ignored.
- Root HTML files: Welcome, login, signup, stakeholder, request form and board pages.
- `main.js` / `base.css`: shared entry logic and base styling.
- `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`: backend configuration.

## Automated Tests

The repository contains automated tests for important logic paths, including:

- task storage and date normalization
- summary metrics and upcoming deadlines
- board search
- board edit validation
- assignee normalization
- contact names and email validation
- privacy-policy consent
- legal-page language defaults, persistence and synchronization
- asynchronous error handling

Run the complete test suite from the project root:

```bash
node --test
```

## Deployment

The application is deployed with Firebase Hosting:

```text
https://join-n8n-andre-2026.web.app/
```

Before a deployment, verify the working tree, run the automated tests and test
the main user stories on desktop and mobile resolutions.

### Hosting package and exclusions

`node scripts/prepare-hosting.mjs` validates every path in
`scripts/hosting-files.json`, recreates only the checked generated directory
`hosting-dist`, and copies the approved application files while preserving URLs.
The same command runs as the Hosting predeploy hook, preventing stale output from
being reused. New application files must be added to the list explicitly.
Missing source files stop preparation before the previous output is removed.

The package contains entry HTML pages, main.js/base.css, component HTML/CSS/JS,
images/icons, fonts and their licenses. It includes the local Firebase **Web SDK**
configuration needed by the browser; these public application identifiers are not
OAuth credentials. Never put passwords, OAuth tokens or service-account keys in
that file. The configuration template is excluded.

Repository metadata, README, tests, documentation, workflow JSON exports, scripts,
logs, environment files and the README/Collector screenshots are not in the
allowlist. Additional Hosting ignore patterns exclude hidden files, JSON, Markdown,
source maps, key files and internal directories. No app compilation is required.

```powershell
node scripts/prepare-hosting.mjs
npx -y firebase-tools@latest emulators:start --only hosting --project join-n8n-andre-2026
```

Open `http://127.0.0.1:5000`. Stop the emulator with Ctrl+C when finished.
After reviewing and approving a release, deploy only Hosting:

```powershell
npx -y firebase-tools@latest deploy --only hosting --project join-n8n-andre-2026
```

Local verification on 2026-11-21: all 193 approved files returned HTTP 200;
the output contained exactly the manifest entries. Sixteen excluded paths returned
HTTP 404, including README, firebase.json, Firestore rules/indexes, .git/config,
.env, both workflow exports, the Web configuration template and repository
screenshots. No Hosting deployment was performed during this verification.

Live verification on 2026-11-21: Hosting deployment completed successfully. All
193 approved paths returned HTTP 200 and the same 16 excluded paths returned
HTTP 404. Browser checks passed for Welcome, the stakeholder page and daily
usage, request-form validation, guest login, Summary, Board navigation and
opening/closing an existing ticket. No tickets were changed and no mail was sent.
This is a Hosting smoke test, not a complete Collector or fresh-install acceptance.

### Gmail account selection when opening a request draft (2026-11-23)

The request form opens a `mailto:` draft addressed to `jissuecollector@gmail.com`.
The email entered in the form is included in the message body; it does not select
or authenticate the sending account. The local, FTP and Firebase-hosted form code
was checked: none selects the legacy account as sender. Chrome's registered Gmail
handler has no explicit account selector, so the Google browser session determines
which Gmail account opens the draft.

Observed failure: requests `Feedback04-Final-2311-E` and
`Feedback04-Join-Endtest-2311-G` were sent from the legacy project account despite
the personal address appearing in the body. Both arrived in SPAM. The legacy
account was also excluded by the Collector's own-mail filter at that time.
As of 2026-12-01, only the current project mailbox is excluded; the obsolete
address has been removed. Browser account selection still needs a separate check.

Resolution: sign out of all Google accounts in the browser, sign in first with
the intended sending account, then add other accounts. The user's screenshot
confirmed that the intended account was marked **Standard**. The currently displayed account can
still be another account; the Standard marker and the actual sending account are
separate checks.

Before each form test:

1. Open the published Join form and create a fresh draft.
2. Check the actual Gmail sending account, not the address in the message body.
3. Check recipient, subject and body, then click Send in Gmail. The Join button
   only opens the draft and does not send the request.
4. If no ticket appears, first inspect the sent message's From header and the
   receiving mailbox's SPAM/INBOX labels before diagnosing n8n or Firebase.

Evidence boundary: direct Gmail test `Feedback04-Final-2311-F` passed ticket
creation, confirmation delivery (recipient screenshot at 17:00), archive and
same-message duplicate handling. The new Standard-account setting is visually
confirmed. The subsequent hosted-form submission
`Feedback04-Join-Endtest-2311-H` passed in execution 6323: one validated ticket,
Gmail filing and acknowledgement received at 17:31 Europe/Berlin. The user
provided matching filing and recipient screenshots. Duplicate handling was
checked using F on the same current Collector version, not by resending H.
Safari remains deferred; this finding does not extend browser coverage.

### Ticket description contract (verified 2026-12-01)

Email tickets store the validated classifier description followed by two line breaks
and `Dieses Ticket wurde KI-generiert.`. The complete original message remains in
`emailBody`; it does not replace the classified description. The separate
`Ai-generated ticket` indicator in the dialog remains unchanged. This follows the
IC-04 acceptance dated 2026-11-22 and the Design-08 indicator acceptance.
Existing tickets are not migrated by this workflow alignment.

### Versioned submission snapshot — 2026-12-01

The reviewed Git snapshot includes the approved UI fixes, Collector changes,
restricted imported-ticket editing and the Feedback 09 evidence files. Local
Feedback 07 preview pages are excluded. The resulting commit ID and verified
remote revision are recorded on the Feedback 09 Trello card. Final submission
and the agreed review period remain separate pending steps.

### Operational acceptance addendum — 2026-12-06

The service restart, real-model readiness check, new ticket/counter/receipt
flow and subsequent status-mail test passed. See
[the dated addendum](docs/feedback09-nachtrag-2026-12-06.txt) and
[sanitized evidence](docs/feedback09-nachweise-2026-12-06.json).
The tested Windows service scripts and offline tests are retained under
[scripts/review-services](scripts/review-services/README.txt); review the
machine-specific prerequisites before running them elsewhere. They are not
included in the public hosting package. No credentials or runtime databases
are included. Feedback 09 remains open pending review-window coordination,
confirmation of resubmission dispatch and final acceptance.
