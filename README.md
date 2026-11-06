# આવક · Aavak

A Gujarati income-certificate review workspace for an Ahmedabad government worker.

Live demo: https://aavak-review.vercel.app

Reviewer login details are stored locally in .demo-credentials.json and must be shared privately with the hiring team.

## The problem

Income-certificate review involves comparing a household's declaration with evidence covering different people and time periods. A monthly wage slip alone cannot establish annual household income. A worker needs a clear view of missing evidence, verification notes, and the reasons behind a decision.

This assessment prototype uses three fictional applications. It provides a pending queue, searchable cases, evidence, a three-stage review process, and an audit history.

## Workflow

1. **અરજી તપાસ** — read the declaration and documents, identify gaps, and save a note.
2. **ચકાસણી** — record the applicant's explanation and verification findings.
3. **નિર્ણય** — approve, reject, or return the case with a required reason.

Cases can be returned for clarification at any stage. Approval and rejection require reaching the decision stage. A final decision closes the case. Resubmission and certificate issuance are outside this prototype.

## Research and scope

The Ahmedabad district service page identifies the Mamlatdar Office and Jan Seva Kendra and links applicants to Digital Gujarat.

- https://ahmedabad.nic.in/service/income-certificate/
- https://spipa.gujarat.gov.in/downloads/one_day_governance.pdf

The older collectorate charter includes statements and verification by a Talati or Circle Officer. It informed the workflow, but the exact current internal handoffs still require validation with a local officer. The demo does not claim government integration or issue official certificates.

## AI assistance

Gemini is called from the server using the selected case and current stage. It quotes evidence, explains limitations, and suggests a Gujarati follow-up question. The officer reviews all output and makes the decision.

Responses must match the expected structure, contain Gujarati, and quote text present in the supplied case. Results are cached by case content and stage. Changes to a note invalidate the displayed result. Concurrent identical requests are coalesced. Manual review remains available when the provider is slow or unavailable.

The green guidance box is fixed sample guidance and is labeled separately from generated AI output.

## Technical decisions

- Next.js and TypeScript provide the interface and server routes in one project.
- Supabase hosts Postgres. The server uses the database connection over TLS.
- A dedicated demo officer account uses scrypt password hashes and random, expiring, HTTP-only cookie sessions. This implementation uses application-managed authentication, rather than Supabase Auth.
- Application tables have row-level security enabled and deny access through the public anon/authenticated database roles. Database credentials stay on the server.
- Updates lock the case row, check its version, validate the transition, and write the note and history in one transaction. Conflicting tabs must refresh before retrying.
- The responsive Gujarati interface uses the device's Gujarati font support.
- All evidence and personal details are fictional. Uploaded scans, OCR, multiple offices, and citizen applications are outside the demo scope.

## Run locally

Use Node 22.22 or newer.

```sh
nvm use
npm ci
cp .env.example .env.local
```

Set DATABASE_URL and GEMINI_API_KEY in .env.local. GEMINI_MODEL defaults to gemini-3.5-flash-lite. Keep Gemini billing disabled and use the free tier.

```sh
node --env-file=.env.local scripts/setup.mjs
npm run dev
```

The setup is repeatable and preserves existing cases and users. It creates a reviewer account and writes its login details to the Git-ignored .demo-credentials.json file. Keep that file private. The first authenticated case-list request seeds the three sample cases.

## Verify

```sh
npm run build
npm run test:gemini
node --env-file=.env.local node_modules/@playwright/test/cli.js test --workers=1
```

The browser test uses installed Google Chrome, starts a local server, checks access control, exercises saving and returning a case, checks stale-write rejection and mobile overflow, and restores the test case afterward. Run it against a demo database.

## Measure impact

Compare manual review with assisted review on the same fictional cases, using separate reviewers or alternating case order.

Record time to identify the missing information, time to produce a usable Gujarati note, incorrect claims, missing questions, and edits needed in AI drafts. Also measure completion time and cases returned for incomplete evidence. Report observed results and sample sizes. No time-saving or accuracy claims have been measured yet.

## Deployment

The current live demo was deployed directly from source because Vercel's Git integration could not access the private repository. GitHub pushes currently do not redeploy it automatically. Grant the Vercel GitHub integration access to enable that workflow. Use Vercel's free Hobby plan. Set DATABASE_URL and GEMINI_API_KEY as encrypted server environment variables and optionally set GEMINI_MODEL. Use the Supabase connection string supported by the deployment network; the transaction pooler is an option if direct IPv6 is unavailable. Run setup against the intended database before the first login.

Supply the repository link, live URL, and the private reviewer credentials to the hiring team. The GitHub repository is private, so reviewer access must be arranged before submission.

## Verified behavior

The production build and browser workflow test pass. Tests cover login, saved notes after reload, three stages, approve/reject/return, stale writes, closed-case protection, logout, and phone layout overflow. The hosted login, database read, and live Gemini response were verified. Desktop and phone case screens were visually inspected.
