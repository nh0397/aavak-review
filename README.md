# આવક · Aavak

A Gujarati-first income-certificate review workspace for a Gujarat government
field worker (talati / e-gram / Mamlatdar office), built for the Kenpath
Full Stack AI Engineer take-home.

**Live demo:** https://aavak-review.vercel.app
**Demo login:** username `reviewer` · password `aavak-demo-2026`

The hosted demo runs in zero-provisioning demo mode
(`AAVAK_DEMO_MODE=1`), so the same login works there; case state is seeded
in memory and resets when the server restarts. All applications, people and
evidence are fictional.

## Requirement checklist

| Brief requirement | Where it is in Aavak |
| --- | --- |
| Workflow app in a local language for government field workers | Gujarati-first UI; the English toggle localizes the interface and all case data dynamically from the backend; income-certificate review for a talati / e-gram / Mamlatdar-office worker in Ahmedabad district |
| One real service | Income certificate (આવકનો દાખલો), grounded in the Ahmedabad district service page and Digital Gujarat process |
| See pending applications and what needs attention first | Queue sorted pending-first and oldest-first, urgent (7+ day) cases flagged તાત્કાલિક, per-stage counts, search and status filter |
| Move each application through at least three steps | અરજી તપાસ (application review) → ચકાસણી (verification) → નિર્ણય (decision), with a visible stepper |
| AI assistance at each step where it genuinely helps | "AI સહાય મેળવો" at every stage: quotes the evidence verbatim, explains its limits (period / household scope), suggests a neutral Gujarati follow-up question |
| Approve, reject, or return — worker always makes the final call | Approve/reject only at the decision stage, return for clarification at any stage, reason required; AI output is labelled a draft and never recommends an outcome |
| Clear history for each application | Per-case audit timeline: submission, stage advances, notes, decisions, with timestamps |
| Accessible GitHub repository | This repository |
| Deployed live link with login credentials | https://aavak-review.vercel.app · `reviewer` / `aavak-demo-2026` |
| README: problem, workflow, AI, impact, technical decisions, local run | Sections 1–6 below |
| Optional short video walkthrough | Attached to the submission email; screenshots below |

## Screenshots

| Officer login (Gujarati-first) | Pending queue — what needs attention first |
| --- | --- |
| ![Login](https://aavak-review.vercel.app/screenshots/01-login.jpg) | ![Queue](https://aavak-review.vercel.app/screenshots/02-queue-gujarati.jpg) |

| Case detail with three-stage stepper | AI assistance quoting the evidence |
| --- | --- |
| ![Case detail](https://aavak-review.vercel.app/screenshots/03-case-detail.jpg) | ![AI assistance](https://aavak-review.vercel.app/screenshots/04-ai-assist.jpg) |

English toggle: the backend localizes the queue, case data, documents,
history, and AI drafts to match (officer-entered notes stay as written):

![Queue in English](https://aavak-review.vercel.app/screenshots/06-queue-english.jpg)

## 1. The problem and who it affects

Income-certificate review involves comparing a household's declaration with
evidence covering different people and time periods. A monthly wage slip alone
cannot establish annual household income. Workers need a clear view of what
is pending, which evidence is missing, verification notes, and the reasons
behind a decision — in Gujarati, the language applicants and field workers
actually use. Delays and repeat trips for missing papers hit applicants
(often daily-wage and farm workers) hardest, and bury officers in re-checking.

Research note: the Ahmedabad district service page identifies the Mamlatdar
Office and Jan Seva Kendra and links applicants to Digital Gujarat
(https://ahmedabad.nic.in/service/income-certificate/); an older collectorate
charter includes statements and verification by a Talati or Circle Officer
(https://spipa.gujarat.gov.in/downloads/one_day_governance.pdf). Exact current
internal handoffs still require validation with a local officer. The demo does
not claim government integration or issue official certificates. All evidence
and personal details are fictional.

## 2. What the application does and the workflow steps

After login, the worker sees a **pending-applications overview**: counts by
stage and status, searchable/filterable queue sorted with pending cases that
need attention first. The UI is **Gujarati-first with an English toggle** that localizes
everything consistently: the API serves case data (names, villages,
attention lines, documents, history, status) and AI drafts in the selected
language (`?lang=en`), while canonical stored data stays Gujarati and
officer-entered notes are returned exactly as written. Nine fictional
applications span every stage and outcome. Each case moves through:

1. **અરજી તપાસ (application review)** — read the declaration and documents,
   identify gaps, save a note.
2. **ચકાસણી (verification)** — record the applicant's explanation and
   verification findings.
3. **નિર્ણય (decision)** — approve, reject, or return the case with a required
   reason. Return for clarification is possible at any stage; approval and
   rejection require reaching the decision stage; a final decision closes
   the case.

Every save, advance, and decision is appended to a per-application
**history/audit timeline**. Resubmission and certificate issuance are outside
this prototype.

## 3. Where AI helps and why

At **each stage**, the worker can request AI assistance. Gemini is called
from the server with the selected case and current stage; it quotes evidence
verbatim, explains limitations (period and household scope), and suggests a
neutral Gujarati follow-up question. It never recommends approval or
rejection — output is labelled as a draft requiring review, and the officer
makes the decision.

Responses must match the expected structure, be in the selected language
(Gujarati by default, English when toggled), and quote text
present in the supplied case; results are cached by case content and stage,
note changes invalidate the displayed result, and concurrent identical
requests are coalesced. **If Gemini is unavailable or no API key is
configured, a deterministic rule-based draft is returned instead** (evidence
quote, stage guidance, follow-up question), so the workflow never dead-ends.
A separate green guidance box is fixed sample guidance, labelled separately
from AI output.

## 4. How impact would be measured, and why it will work

Compare manual review with assisted review on the same fictional cases, using
separate reviewers or alternating case order. Record time to identify missing
information, time to produce a usable Gujarati note, incorrect claims,
missing questions, edits needed in AI drafts, completion time, pendency
(cases beyond due date), time-to-decision, and cases returned for incomplete
evidence. Report observed results and sample sizes; no time-saving or
accuracy claims have been measured yet. It should help because the main
delays are discovery (missing evidence found late) and prioritisation, which
the queue, stage guidance, and evidence-quoting drafts address directly
without changing who decides.

## 5. Main technical decisions

- **Next.js and TypeScript** — interface and server routes in one project.
- **Two run modes.** With `DATABASE_URL` set (hosted demo), Supabase Postgres
  is used over TLS: scrypt password hashes, random expiring HTTP-only cookie
  sessions (application-managed auth, not Supabase Auth), row-level security
  denying public anon/authenticated roles, and transactional updates that
  lock the case row, check its version, validate the transition, and write
  note + history together (stale tabs must refresh). **Without
  `DATABASE_URL` — or with `AAVAK_DEMO_MODE=1` forcing it — a
  zero-provisioning demo mode** serves the same workflow
  from a seeded in-memory store with the documented demo login, so reviewers
  can run and test everything locally with no accounts; state resets on
  restart in that mode.
- **AI with fallback** — Gemini when a key exists, deterministic draft
  otherwise (in the selected language); always labelled, never the decision.
- **Backend localization** — canonical case data is stored in Gujarati;
  `lib/localize.ts` localizes every seeded/system string at the API
  boundary, with a language-neutral `statusCode` for client logic.
  Officer-entered text is never machine-translated.
- **Gujarati-first UI** with a full English toggle (UI + case data),
  responsive layout, device
  Gujarati font support, labelled controls.
- Uploaded scans, OCR, multiple offices, and citizen applications are
  outside the demo scope.

## 6. How to run it locally

Use Node 22.22 or newer. No database or API key is required for demo mode:

```sh
nvm use
npm ci
npm run dev
```

Open http://localhost:3000 and log in with `reviewer` / `aavak-demo-2026`.

For the hosted/Postgres mode, copy `.env.example` to `.env.local`, set
`DATABASE_URL` and `GEMINI_API_KEY` (`GEMINI_MODEL` defaults to
gemini-3.5-flash-lite; keep Gemini billing disabled and use the free tier),
then run the repeatable setup (preserves existing cases/users, creates the
reviewer account, writes its login to the Git-ignored
`.demo-credentials.json` — keep that file private):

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
                          # advance/approve/reject/return, stale-write checks
node --env-file-if-exists=.env.local node_modules/@playwright/test/cli.js test --workers=1
npm run test:gemini       # only with a Gemini key configured
```

The Playwright test uses installed Google Chrome, starts a local server, and
checks access control, language toggle, saving/returning, approve/reject,
stale-write rejection, closed-case protection, logout, and mobile overflow.
In demo mode it needs no credentials file or database; against Postgres, run
it only on a demo database (it restores the test case afterward).

Deployment: the live demo is deployed to Vercel (free Hobby plan) directly
from source. `DATABASE_URL`, `GEMINI_API_KEY` and `AAVAK_DEMO_MODE=1` are set
as server environment variables on the project; demo mode keeps the public
demo self-contained and resettable, while the Postgres path above is the
production-shaped mode. Screenshots in this README are served from the live
demo (`public/screenshots/`) and can be regenerated with
`node scripts/capture-demo.mjs` against a running demo server, which also
records the walkthrough video.
