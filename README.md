# આવક · Aavak

A Gujarati-first income-certificate review workspace for a Gujarat government
field worker (talati / e-gram / Mamlatdar office), built for the Kenpath
Full Stack AI Engineer take-home.

Live demo: https://aavak-review.vercel.app

**Demo login:** username `reviewer` · password `aavak-demo-2026`.
The hosted demo runs in zero-provisioning demo mode
(`AAVAK_DEMO_MODE=1`), so the same login works there; case state is seeded
in memory and resets when the server restarts.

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
need attention first. The UI is **Gujarati-first with an English toggle**
(case documents stay in Gujarati, as in the real process). Nine fictional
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

Responses must match the expected structure, contain Gujarati, and quote text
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
- **AI with fallback** — Gemini when a key exists, deterministic Gujarati
  draft otherwise; always labelled, never the decision.
- **Gujarati-first UI** with English toggle, responsive layout, device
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

Deployment: the live demo was deployed directly from source because Vercel's
Git integration could not access the private repository, so GitHub pushes do
not redeploy it automatically yet. Grant the Vercel GitHub integration access
to enable that. Use Vercel's free Hobby plan, set `DATABASE_URL` and
`GEMINI_API_KEY` as encrypted server environment variables, and run setup
against the intended database before first login. The GitHub repository is
private, so reviewer access (make public or invite) must be arranged before
submission, along with the live URL and private reviewer credentials.
