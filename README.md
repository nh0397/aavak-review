# આવક · Aavak

A Gujarati-first income certificate review workspace for a Gujarat government
field worker (talati / e-gram / Mamlatdar office), built for the Kenpath
Full Stack AI Engineer take-home.

**Live demo:** https://aavak-review.vercel.app

**Username:** `reviewer`

**Password:** `aavak-demo-2026`

**Demo video (73 seconds, with captions):** [Watch the walkthrough](https://aavak-review.vercel.app/aavak-demo.mp4)
(the same video is attached to the submission email)

The hosted demo runs in zero-provisioning demo mode, so the login above
works there with no setup. Case state is seeded in memory and resets when
the server restarts. All applications, people and evidence are fictional.

## The story in one minute

An income certificate (આવકનો દાખલો) is a small document with big
consequences. Families need it for scholarships, subsidies and benefits.
On the ground, a talati or Mamlatdar-office worker reviews each
application, and this is where the process usually gets stuck. A family
declares its yearly income, but the proof comes in pieces. One person's
monthly salary slip. A land record. A ration card. The worker has to
figure out whether it all adds up, and if something is missing, the
applicant has to travel back again.

Aavak is built around that moment. The worker opens one queue and sees
what is pending, what is urgent, and what needs attention first. Each
case moves through three steps: review, verification, and decision. At
every step, AI helps the worker spot what is missing. It quotes the
evidence, explains what the evidence does not prove, and suggests the
next question to ask. It never says approve or reject. That call is
always the worker's, and they have to give a reason.

The whole app is in Gujarati first because that is the language this work
happens in. If a reviewer prefers English, one toggle switches
everything, including the case data, because the backend serves the data
in the selected language.

## Requirement checklist

| Brief requirement | Where it is in Aavak |
| --- | --- |
| Workflow app in a local language for government field workers | Gujarati-first app for income certificate review by a talati / e-gram / Mamlatdar-office worker in Ahmedabad district. The English toggle localizes the interface and all case data dynamically from the backend |
| One real service | Income certificate (આવકનો દાખલો), grounded in the Ahmedabad district service page and the Digital Gujarat process |
| See pending applications and what needs attention first | Queue sorted pending-first and oldest-first, urgent (7+ day) cases flagged તાત્કાલિક, per-stage counts, search and status filter |
| Move each application through at least three steps | અરજી તપાસ (application review), then ચકાસણી (verification), then નિર્ણય (decision), with a visible stepper on every case |
| AI assistance at each step where it genuinely helps | "AI સહાય મેળવો" at every stage. It quotes the evidence verbatim, explains its limits (period and household scope), and suggests a neutral follow-up question in the selected language |
| Approve, reject, or return, with the worker always making the final call | Approve and reject only at the decision stage, return for clarification at any stage, reason always required. AI output is labelled a draft and never recommends an outcome |
| Clear history for each application | Per-case timeline with submission, notes, stage advances and decisions, each with a timestamp |
| Accessible GitHub repository | This repository |
| Deployed live link with login credentials | https://aavak-review.vercel.app with the username and password at the top of this README |
| README with problem, workflow, AI, impact, technical decisions, local run | The sections below |
| Optional short video walkthrough | [Watch it here](https://aavak-review.vercel.app/aavak-demo.mp4), and it is also attached to the submission email |

## Demo video and screenshots

[![Watch the captioned demo video](https://aavak-review.vercel.app/screenshots/02-queue-gujarati.jpg)](https://aavak-review.vercel.app/aavak-demo.mp4)

Click the image above, or use this link:
https://aavak-review.vercel.app/aavak-demo.mp4

The video walks through the complete flow with plain language captions:
login, the pending queue, opening a case, AI assistance, notes, the
three stages, approval with a reason, case history, and switching the
whole app between Gujarati and English and back.

| Officer login (Gujarati-first) | Pending queue, what needs attention first |
| --- | --- |
| ![Login](https://aavak-review.vercel.app/screenshots/01-login.jpg) | ![Queue](https://aavak-review.vercel.app/screenshots/02-queue-gujarati.jpg) |

| Case detail with three-stage stepper | AI assistance quoting the evidence |
| --- | --- |
| ![Case detail](https://aavak-review.vercel.app/screenshots/03-case-detail.jpg) | ![AI assistance](https://aavak-review.vercel.app/screenshots/04-ai-assist.jpg) |

English toggle: the backend localizes the queue, case data, documents,
history and AI drafts to match. Officer-entered notes stay exactly as
written, because they are the officer's own words.

![Queue in English](https://aavak-review.vercel.app/screenshots/06-queue-english.jpg)

## 1. The problem and who it affects

Income certificate review means comparing a household's declaration with
evidence that covers different people and different time periods. A
monthly wage slip alone cannot establish annual household income. Workers
need a clear view of what is pending, which evidence is missing,
verification notes, and the reasons behind a decision, in Gujarati, the
language applicants and field workers actually use. Delays and repeat
trips for missing papers hit applicants hardest, often daily-wage and
farm workers, and they bury officers in re-checking the same files.

Research note: the Ahmedabad district service page identifies the
Mamlatdar Office and Jan Seva Kendra and links applicants to Digital
Gujarat (https://ahmedabad.nic.in/service/income-certificate/). An older
collectorate charter includes statements and verification by a Talati or
Circle Officer (https://spipa.gujarat.gov.in/downloads/one_day_governance.pdf).
The exact current internal handoffs still need validation with a local
officer. This demo does not claim government integration and does not
issue official certificates. All evidence and personal details are
fictional.

## 2. What the application does and the workflow steps

After login, the worker sees a pending-applications overview: counts by
stage and status, and a searchable, filterable queue sorted so the cases
that need attention come first. The app is Gujarati-first, with an
English toggle that localizes everything consistently. The API serves
case data (names, villages, attention lines, documents, history, status)
and AI drafts in the selected language through a `lang` parameter, while
the canonical stored data stays Gujarati and officer-entered notes come
back exactly as written. Nine fictional applications span every stage
and outcome. Each case moves through:

1. **અરજી તપાસ (application review).** Read the declaration and the
   documents, identify the gaps, save a note.
2. **ચકાસણી (verification).** Record the applicant's explanation and the
   verification findings.
3. **નિર્ણય (decision).** Approve, reject, or return the case with a
   required reason. Return for clarification is possible at any stage.
   Approval and rejection require reaching the decision stage. A final
   decision closes the case.

Every save, advance and decision is added to a per-application history
timeline. Resubmission and certificate issuance are outside this
prototype.

## 3. Where AI helps and why

The hard part of this job is not the decision. It is spotting, quickly,
what the evidence does and does not prove. That is where AI genuinely
helps, so at each stage the worker can request AI assistance. It quotes
the evidence verbatim, explains the limitations (for example, one
person's monthly wage slip versus the whole household's annual income),
and suggests a neutral follow-up question. It never recommends approval
or rejection. The output is labelled as a draft that needs review, and
the officer makes the decision.

How it is connected:

- The browser never talks to Google and never sees the API key. The
  frontend calls our own `/api/assist` route, and the server calls the
  Gemini API over REST (`generativelanguage.googleapis.com`, model set by
  the `GEMINI_MODEL` environment variable, defaulting to
  gemini-3.5-flash-lite). The key lives in the `GEMINI_API_KEY`
  environment variable on the server, never in the repo.
- The prompt sends the case (declaration, evidence, current stage) with
  strict instructions: answer in the selected language, quote the
  evidence verbatim, explain its limits, ask one neutral question, never
  infer eligibility, never invent figures.
- The response is forced into structured JSON with exactly three fields:
  `quote`, `finding` and `question`. There is no free-form text to parse.
- Before the worker sees anything, the draft is validated. All three
  fields must be in the selected language, and the quote must appear
  word for word in the case evidence. That is the anti-hallucination
  guard.
- If Gemini is unavailable, the key is missing, quota is hit, or
  validation fails, the worker gets a deterministic rule-based draft in
  the same language instead. The workflow never dead-ends, and the UI
  labels which kind of draft they are looking at.

In short, Gemini is treated as an untrusted drafter: structured,
validated, and replaceable. Not the decision-maker.

## 4. Architecture

```mermaid
flowchart TD
    Worker["👩‍💼 Field worker<br/>talati / e-gram / Mamlatdar office"]
    subgraph Vercel["☁️ Vercel hosting"]
        subgraph Frontend["🌐 Frontend (app/)"]
            Login["🔐 Login page<br/>Gujarati-first"]
            Dashboard["📋 Dashboard<br/>queue, stepper, AI panel, history<br/>Gujarati / English toggle"]
        end
        subgraph API["🔌 API routes (app/api/)"]
            LoginAPI["🔑 /api/login<br/>password and session"]
            CasesAPI["🗂️ /api/cases?lang=gu or en<br/>queue, stage moves, decisions"]
            AssistAPI["✨ /api/assist<br/>AI draft per stage, per language"]
        end
        subgraph Logic["⚙️ Server logic (lib/)"]
            Auth["🛡️ auth.ts<br/>scrypt hashes, expiring sessions"]
            Localize["🌍 localize.ts<br/>backend localization of case data"]
            Assist["🧠 assist.mjs<br/>quote validation, cache, fallback"]
            Store["🔀 db.ts / memory.ts<br/>one store interface, two modes"]
        end
    end
    Gemini["✨ Gemini API<br/>quotes evidence, explains limits<br/>never decides"]
    Postgres["🗄️ Postgres (Supabase)<br/>row-level security<br/>transactional, version-checked updates"]
    Memory["💾 In-memory demo store<br/>9 seeded fictional cases<br/>zero setup, resets on restart"]

    Worker -->|"HTTPS, session cookie"| Login
    Worker -->|"HTTPS, session cookie"| Dashboard
    Login --> LoginAPI
    Dashboard -->|"JSON fetch with lang"| CasesAPI
    Dashboard -->|"JSON fetch with lang"| AssistAPI
    LoginAPI --> Auth
    CasesAPI --> Localize
    CasesAPI --> Store
    AssistAPI --> Assist
    Assist -->|"REST, key from env var"| Gemini
    Store -->|"production mode"| Postgres
    Store -->|"demo mode"| Memory
```

Key points in the diagram:

- One Next.js codebase holds the frontend and the API together, which
  keeps it simple to run and simple to review.
- Language is a backend concern. The dashboard asks the API for
  `lang=gu` or `lang=en`, and the server localizes the case data before
  it leaves. Toggling the language refetches from the backend.
- AI is a sidecar, not the driver. Gemini only drafts, its output is
  validated, and there is a rule-based fallback.
- Two storage modes sit behind one interface: real Postgres for
  production, and a seeded in-memory store so reviewers can run the demo
  with zero setup.

## 5. How impact would be measured, and why it will work

Compare manual review with assisted review on the same fictional cases,
using separate reviewers or alternating case order. Record the time to
identify missing information, the time to produce a usable Gujarati
note, incorrect claims, missing questions, edits needed in AI drafts,
completion time, pendency (cases beyond due date), time to decision, and
cases returned for incomplete evidence. Report the observed results and
sample sizes. No time-saving or accuracy claims have been measured yet.

It should help because the main delays are discovery (missing evidence
found late) and prioritisation. The queue, the stage guidance and the
evidence-quoting drafts address both directly, without changing who
decides.

## 6. Main technical decisions

- **Next.js and TypeScript.** Interface and server routes in one project.
- **Two run modes.** With `DATABASE_URL` set, Supabase Postgres is used
  over TLS: scrypt password hashes, random expiring HTTP-only cookie
  sessions (application-managed auth, not Supabase Auth), row-level
  security denying public anon and authenticated roles, and transactional
  updates that lock the case row, check its version, validate the
  transition, and write the note and history together. Stale tabs must
  refresh. Without `DATABASE_URL`, or with demo mode forced on, a
  zero-provisioning demo mode serves the same workflow from a seeded
  in-memory store with the documented demo login, so reviewers can run
  and test everything locally with no accounts. State resets on restart
  in that mode.
- **AI with fallback.** Gemini when a key exists, a deterministic draft
  otherwise, in the selected language. Always labelled, never the
  decision.
- **Backend localization.** Canonical case data is stored in Gujarati.
  `lib/localize.ts` localizes every seeded and system string at the API
  boundary, with a language-neutral `statusCode` for client logic, so the
  UI never branches on display text. Officer-entered text is never
  machine-translated.
- **Gujarati-first UI** with a full English toggle covering the UI and
  the case data, responsive layout, device Gujarati font support, and
  labelled controls.
- Uploaded scans, OCR, multiple offices and citizen applications are
  outside the demo scope. They are the future work below.

## 7. Future enhancements

No app is perfect, and this one is no exception. Here is what I would do
next, in order:

1. **OCR and document understanding.** Right now the documents are typed
   text. In the real world, workers deal with photographed papers, often
   skewed and low contrast. Reading those scans reliably, in Gujarati,
   is the first thing to add.
2. **Agentic AI that prepares the case.** Today the AI answers when the
   worker asks. Tomorrow it could prepare the case before the worker
   even opens it: check the evidence against the declaration, flag the
   gaps, and draft the clarification message to the applicant in
   Gujarati, ready for the worker to approve with one tap. The worker
   still decides everything. The agent just does the legwork.
3. **A citizen side.** Applicants should be able to see their status and
   upload missing documents from their phone, instead of travelling to
   the office to ask.
4. **Real deployment hardening.** Multiple offices with role-based
   access, audit exports, and validation of the exact workflow with
   working talatis before any real rollout.

## 8. Limitations, honestly

- All applications, people and evidence are fictional. There is no
  government integration, and the app does not issue certificates.
- Documents are typed text, not scans. No OCR yet.
- The hosted demo runs in demo mode: state is seeded in memory and
  resets when the server restarts. The Postgres mode in this repo is the
  production-shaped path.
- The exact internal handoffs in the real process still need validation
  with a local officer.
- Impact has not been measured yet. Section 5 is the plan for measuring
  it, not a result.

## 9. How to run it locally

Use Node 22.22 or newer. No database or API key is required for demo
mode:

```sh
nvm use
npm ci
npm run dev
```

Open http://localhost:3000 and log in with the username and password at
the top of this README.

For the hosted/Postgres mode, copy `.env.example` to `.env.local`, set
`DATABASE_URL` and `GEMINI_API_KEY` (`GEMINI_MODEL` defaults to
gemini-3.5-flash-lite; keep Gemini billing disabled and use the free
tier), then run the repeatable setup. It preserves existing cases and
users, creates the reviewer account, and writes its login to the
Git-ignored `.demo-credentials.json`. Keep that file private.

```sh
node --env-file=.env.local scripts/setup.mjs
npm run dev
```

Verify:

```sh
npm run typecheck
npm run build
npm start                 # one terminal, demo mode
npm run test:smoke        # another terminal: login, dashboard, AI fallback,
                          # localization, advance/approve/reject/return,
                          # stale-write checks
node --env-file-if-exists=.env.local node_modules/@playwright/test/cli.js test --workers=1
npm run test:gemini       # only with a Gemini key configured
```

The Playwright test uses installed Google Chrome, starts a local server,
and checks access control, the language toggle, saving and returning,
approve and reject, stale-write rejection, closed-case protection,
logout, and mobile overflow. In demo mode it needs no credentials file
or database. Against Postgres, run it only on a demo database, because
it restores the test case afterward.

Deployment: the live demo is deployed to Vercel directly from source.
`DATABASE_URL`, `GEMINI_API_KEY` and demo mode are set as server
environment variables on the project. Demo mode keeps the public demo
self-contained and resettable, while the Postgres path above is the
production-shaped mode. Screenshots and the demo video in this README
are served from the live demo (`public/screenshots/` and
`public/aavak-demo.mp4`) and can be regenerated with
`node scripts/capture-demo.mjs` against a running demo server. The
captioned walkthrough video is recorded with
`node scripts/capture-demo-captioned.mjs`.
