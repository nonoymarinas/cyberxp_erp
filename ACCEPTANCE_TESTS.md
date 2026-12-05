# CyberXP functional acceptance

Report 532 is the original 24-area baseline. Report 533 supplies the later functional evidence below. PASS applies only to the stated scope. Build and HTTP availability are separate from transaction acceptance.

## M01 — Isolated environment

| Criterion | Result | Actual evidence |
| --- | --- | --- |
| API starts | PASS | HTTPS listener on 17446 served catalog requests successfully. |
| Approved migrations present | PASS | Read-only audit confirmed `cyberxp_pg18_rehearsal` on 5433 as effective `cyberxp_owner`, 11 expected routine signatures, the activation runtime grant and all eight owner-template permissions. Report 533 records the exact applied scripts. |
| Catalog endpoints return 200 | PASS | Chrome recorded HTTP 200 for `subscriber-types` and `subscription-options` via the WBMS proxy. |
| WBMS uses database catalog | PASS | Browser rendered Free and Monthly as actual input values, and zero price. The first probes sampled before rendering or read only text nodes. The final probe waited for the HTTP responses and checked the input values. |
| ATMS uses isolated API | PASS | Browser sent sign-in from 4248 to `https://localhost:17446/api/v1/iam/browser/login`. A synthetic unknown identity received 401. |
| ATMS-ADM uses isolated API | PASS | Browser sent sign-in from 4250 to the same isolated URL and received the expected 401 for a synthetic unknown identity. |
| Controlled capture | PASS | Actual recovery request delivered a new reset email to the restricted loopback Mailpit inbox. The message proof was not disclosed or consumed. |
| Local URLs accessible | PASS | Chrome opened WBMS subscription, ATMS sign-in and ATMS-ADM sign-in. See [DEPLOYMENT.md](DEPLOYMENT.md) for endpoints. |

M01 did not reapply migrations or alter business behavior. Report delivery is separate from technical acceptance.

## Subscription and IAM baseline

| Area | Status | Scope |
| --- | --- | --- |
| 1. Subscriber registration | BLOCKED | Database registration passed. Full browser submission awaits a genuine Turnstile test with a fresh synthetic recipient. |
| 2. Registration confirmation | PASS | Database reference and receipt only. Browser confirmation is unverified. |
| 3. Email delivery | PASS | Mailpit recovery and change notification. First registration email delivery remains open. |
| 4. Email verification | PASS | Isolated database mailbox proof only. Real WBMS email click-through is pending. |
| 5. Account activation | PASS | Actual isolated grant and completion; replay denied. |
| 6. Password creation | PASS | Actual browser entry using IAM hashing. |
| 7. Automatic login | PASS | Browser reached the authenticated PENDING dashboard. |
| 8. Normal login | PASS | After browser password reset, with old credential denied. M01 verified both isolated login routes. |
| 9. Session management | PASS | Identity, anonymous denial, CSRF rejection and reset revocation. Renewal and timeout remain unverified. |
| 10. Logout | PASS | Post-logout access denied. |
| 11. MFA enrollment | PASS | Initial administrator database fixture only. Real browser enrollment remains unverified. |
| 12. MFA verification | NOT TESTED | Genuine TOTP acceptance in a browser. |
| 13. Role-based MFA | BLOCKED | Policy evaluator exists; full effective-role enforcement is incomplete. |
| 14. Forgot Password | PASS | Generic request and actual restricted mail capture. |
| 15. Reset Password | PASS | Ordinary recovery only; protected second-factor reset remains blocked. |
| 16. Change Password | NOT TESTED | Authenticated browser password change. |
| 17. Automatic approval | NOT IMPLEMENTED | Eligibility and screening do not perform approval. |
| 18. Subscriber provisioning | NOT IMPLEMENTED | Permanent code, organization and ownership transaction remains open. |
| 19. Subscription provisioning | NOT IMPLEMENTED | Subscription, periods and entitlement transaction remains open. |
| 20. Subscription Owner permissions | BLOCKED | Eight-capability template exists; assigned role and delegation acceptance pending. |
| 21. Dashboard and access | PASS | Authenticated PENDING dashboard and distinct subscriber references. Active entitlements remain untested. |
| 22. Administrator management | NOT TESTED | Genuine administrator review and override acceptance on the current isolate. |
| 23. Shared auth components | PASS | Shared login, reset, activation controls and QR rendering covered across Reports 532–533. |
| 24. Responsiveness | PASS | Report 532 browser layout checks at 375, 768 and 1440 CSS pixels. |


## M05 ? Reusable login form and application titles

| Check | Status | Evidence |
| --- | --- | --- |
| Shared credentials form in both apps | PASS | Chrome rendered one shared form per app. ATMS at 1280px showed CXP-ATMS LOGIN and CXP - ATMS. ATMS-ADM at 390px showed CXP-ATMS-ADM LOGIN and CXP - ATMS-ADM. Both retained the official logo and the shared credential validation factory. |
| Branding and layout | PASS | Existing CyberXP logo and AuthPageLayout retained. No horizontal overflow at 1280px in ATMS and 390px in ATMS-ADM. |
| Password visibility and local form validation | PASS | Show switched the input to text, Hide restored password, and empty submission was rejected before the request in both apps. |
| Email login submission and errors | PASS | Real POSTs to the isolated login endpoint on port 17446 returned expected HTTP 401 for an unknown synthetic email. Both pages displayed a generic error. Positive login was outside the evidence of this run. |
| Forgot Password navigation | PASS | Both links opened the existing ATMS Forgot Password route on port 4248. |
| Username login | BLOCKED | LoginRequestDto and LoginRequestValidator require email. The existing iam.get_authentication_user(character varying) lookup matches normalized_email only. Extending it requires explicit approval under the structure freeze. |
| Mandatory password change and database-driven MFA | NOT TESTED | ATMS is wired to existing challenge endpoints and shared MFA enrollment. ATMS-ADM retains its existing handling. Credentialed browser confirmation remains open. |
| Authenticated ATMS-ADM permission enforcement | NOT TESTED | Existing guards and explicit permission checks retained. The unknown-credential test does not establish non-admin denial after authentication. |
| Local build | PASS | Angular IAM package, ATMS development build and ATMS-ADM development build completed. |


## M01 revalidation and M02 readiness

| Check | Status | Evidence |
| --- | --- | --- |
| Isolated database and catalogs | PASS | Read-only SQL confirmed PostgreSQL 18.7 on 5433, database cyberxp_pg18_rehearsal and non-superuser effective owner. Both live catalog endpoints returned HTTP 200 through port 17446 and the WBMS proxy on 4249. |
| Local email service | PASS | Loopback SMTP and inbox remained listening, and the unauthenticated inbox request returned HTTP 401. Prior M01 verified actual recovery delivery. No new email was sent in this recheck. |
| First-time browser registration | BLOCKED | WBMS advertises submission enabled. The current single-recipient fixture already has an account. A fresh isolated fixture and genuine human Turnstile interaction are required before submission and downstream acceptance. |

## M02 ? Public registration execution

| Criterion | Status | Evidence |
| --- | --- | --- |
| Database-driven options in WBMS | BLOCKED | Catalog passed before the restart. The new target API fails to authenticate to the isolated database with the available credential file. The separate rehearsal API on 17444 returned HTTP 200. |
| Required fields | NOT TESTED | Reviewed the existing frontend form validators and submit gate. Browser regression with the M02 configuration remains pending. |
| Restricted SMTP transport | PASS | Actual SMTP session verified TLS hostname, authentication, accepted the exact synthetic recipient and rejected an out-of-scope recipient. No message data supplied. |
| Genuine challenge, persistence, reference and duplicate handling | BLOCKED | Requires recovery of runtime credentials, then a human Turnstile interaction and actual submission. |
| Mail delivery, verification, expiry and replay | NOT TESTED | Requires real captured verification mail and proofs. |
| ATMS redirect, activation and automatic login | NOT TESTED | The prior Report 533 activation pass is historical evidence. It does not replace the M02 browser flow. |


### M02 runtime revalidation

| Criterion | Status | Actual result |
| --- | --- | --- |
| Isolated database recovery | PASS | Fresh archive restored on PostgreSQL port 5433 to a separate recovery database, and source and restored IAM/core table counts, IAM row count and plan count matched. |
| Normal and MFA runtime authentication | PASS | Both newly rotated runtime logins worked on cyberxp_pg18_rehearsal. Role attributes and memberships matched their pre-rotation snapshot. |
| Database-driven catalogs | PASS | Subscriber types and subscription options returned HTTP 200 at 17446 and again through WBMS at 4249. The API advertises controlled submission. |
| Genuine registration through WBMS | BLOCKED | Awaiting owner-completed Turnstile and submission. Reference, actual mail delivery, verification and duplicate prevention are still open. |
| Account activation and automatic login | NOT TESTED | Current integrated browser run belongs to M03 after M02 mailbox confirmation. |

## M01 cloud revalidation

- Azure PostgreSQL 18.7 confirmed by read-only full TLS verification. Both restricted runtime identities authenticated over TLS 1.3.
- The local and hosted IAM CORS preflights returned the exact requested origins. WBMS localhost catalog returned HTTP 200 with the expected origin. Localhost submission has no CORS allow-origin, while the hosted WBMS submission preflight does.
- Genuine local browser sessions require a same-site development origin under the existing Strict cookie policy. Hosted credentialed authentication, CSRF and session behavior require a genuine operator test. Prior local-database tests are historical.
- Final local backup and recovery verification gates database deletion. No database deletion occurred.

### Cloud routing and decommissioning

- PASS: IAM and all five Angular projects built in development. Disposable Chrome sent ATMS and ATMS-ADM anonymous identity requests directly to the cloud API and received 401. Local WBMS received 200 from the cloud catalog and displayed CyberXP Free.
- PASS: Azure app settings for both runtime connections match the expected host/database and VerifyFull. The worker-disabled local backend debugger on 17447 and the cloud API both returned 200 from subscriber types and subscription options.
- PASS: Local PG19 archive restored with the exported role definitions and 7 users, 4 registrations and 5 plans. PG18 and historical WBMS physical backups recovered in separate loopback instances. Deletion checks verified unrelated postgres/template databases remained on both cleaned clusters.
- BLOCKED: One local PG19 target still has a pgAdmin superuser connection. Awaiting disconnect before deletion.
- NOT TESTED: Genuine hosted sign-in, signed-in CSRF, and session renewal in this run. Localhost cookie handling and hosted WBMS submit origin remain architectural limits. No M02 registration was performed.

## Gateway checkpoint

| Check | Status | Evidence |
| --- | --- | --- |
| YARP HTTPS and readiness | PASS | Local HTTPS liveness and readiness returned 200 at localhost:17448. |
| Proxy transport | PASS | Four automated tests covered full body and query, upstream status, multiple cookies with Strict attributes, CORS header preservation, correlation and upstream readiness failure. |
| Live Azure parity | PASS | Nine comparisons matched status, body and selected headers, including catalogs, anonymous IAM, exact origin preflight and CSRF enforcement. |
| Anonymous browser IAM | PASS | Real Chrome requests through the Gateway produced 401 for anonymous session, 403 for missing CSRF header, and 401 after supplying it without an authenticated session. |
| Genuine auth, MFA and session continuity | NOT TESTED | Requires a genuine operator sign-in through a dedicated gateway acceptance preview. |
| Local WBMS submission and Angular cutover | BLOCKED | The upstream CORS POST policy accepts hosted WBMS only. The configuration remains on the cloud API. |
| Private GitHub repo and CI | PASS | Feature commit 516bf74d2a85c53286c89594b88a0bbc559e317f matched remote. Build-and-test run succeeded. |

### GW-03 through GW-05 staging gate

- PASS: The actual temporary ATMS-ADM build at localhost:4250 uses the Gateway at localhost:17448. Chrome received 401 for anonymous identity and session, 403 for missing-CSRF activity, and 401 for a trusted request without a session.
- WAITING: Genuine owner password and TOTP, signed-in administration, session renewal and logout. An approved lower-privilege identity is needed for authenticated permission-negative testing.
- BLOCKED: The permanent Azure upstream returns Invalid Hostname (400). The candidate Gateway, using that upstream locally, returned readiness 503 and relayed the 400. The public staging API continued to return 200.
- BLOCKED: Cloud deployment and Angular cutover remain gated by local acceptance, Azure host allowlisting, validated plan capacity, and the existing localhost WBMS submit policy. The operational staging apps remain unchanged.

GW-03 operator retest passed genuine TOTP, authenticated identity and session (200), CSRF rejection (403), trusted activity (200), logout (200) and subsequent identity denial (401). Azure recorded USER_LOGOUT for the TOTP session. Cookie renewal, Subscriber Summary and signed-in permission-negative acceptance remain unverified.

### GW-05 blocker resolution

- PASS: Read-only local Platform API returned 200 for the public and exact Azure backend Host values and 400 for an unrelated Host.
- PASS: Angular IAM and all five applications built. The temporary ATMS-ADM preview uses the same shared configuration contract and remains gateway-backed. No permanent origin switch.
- PASS: PowerShell syntax and ARM validation passed. The Linux release ZIP was created from commit 516bf74d2a85c53286c89594b88a0bbc559e317f.
- NOT TESTED: Idle-window extension, signed-in Subscriber Summary, authenticated permission-negative and controlled hosted WBMS registration remain open. Browser cookie sliding renewal is disabled by design.
- BLOCKED: Hosted exact backend host approval and safe shared-plan CPU headroom remain outstanding. No App Service creation or deployment.

## Azure staging B2 post-resize verification

PASS ? The existing East Asia Linux plan is B2 with one worker, Ready and provisioning succeeded. Both restricted Azure database roles authenticated over VerifyFull and TLS 1.3. After one startup timeout, four rounds passed all catalog, anonymous identity/session and CSRF probes without another failure. The Platform API is Running and HTTPS-only on the same plan. Gateway ARM validation passed against B2. The required backend hostname still returns HTTP 400, so Gateway deployment and its remaining browser acceptance gates remain open.

### GW-05 exact backend host and local proxy

- PASS: Public and backend hosts matched successful catalog bodies, anonymous session status and credentialed CORS preflights. No wildcard was introduced.
- PASS: A temporary local Gateway using the required Azure backend returned readiness and catalog HTTP 200, and anonymous Subscriber Summary HTTP 401.
- PENDING: Genuine post-interval session activity extension, authenticated Subscriber Summary, approved lower-privilege permission-negative test, and controlled hosted WBMS registration.
- BLOCKED: Azure Gateway app creation is gated. The early B2 samples are short, low-load observations. There is no deployed Gateway or combined resource data.

### GW-05 controlled Azure infrastructure trial

- PASS: After explicit approval, the trial was deployed on the existing one-worker B2 plan. Site and SCM allow only the authorized operator IPv4 /32. Azure default deny is verified.
- PASS: The temporary Azure Gateway returned 200 on liveness, readiness and both catalogs. Anonymous identity and Subscriber Summary requests retained upstream 401, preflight retained 204, and missing-CSRF MFA retained 403. Unmapped path returned 404. Response bodies, selected CORS headers and request correlation matched the verified backend behavior.
- OPEN: End-to-end signed-in behavior on the temporary hostname, session activity, signed-in Subscriber Summary, lower-privilege access, and controlled WBMS registration remain separate acceptance checks. No public domain or Angular changes.

## GW-06 evidence
GW-06 dedicated Gateway infrastructure passed DNS, TLS, live readiness, catalog parity, anonymous session denial and targeted CORS checks. The direct Platform API catalog remains available. All five Angular applications built on the existing configuration. Angular migration remains gated on genuine same-site browser acceptance, controlled business flows and scope-specific authorization.
Gateway Release tests passed 4 of 4. Browser login and TOTP on the dedicated host, activity extension, authenticated CSRF, logout and revocation, Subscriber Summary, permission-negative testing, recovery, activation, controlled registration and email verification remain open.

## RC2 protected recovery client

ATMS now supplies an authenticator code only when the API reports an enrolled factor and recovery requires it. cyberxp-iam and ATMS development builds passed. Actual browser recovery with a mailbox link and TOTP remains untested. Angular connection targets were preserved.

## GW-06 Angular publication

Published ATMS-ADM, ATMS and WBMS to their existing staging sites from release/gw06-angular-gateway at 373d162893671ba582bdb495efd65fad497c9b8d. The shared Platform API origin is https://gateway-staging.cyberxp.ai. Hosted browser traffic confirmed Gateway-only Platform API calls, genuine administrator TOTP, Subscriber Summary, shared ATMS identity, CSRF and logout. WBMS loaded database-backed catalogs with submission disabled. ERP and HRMS passed local production builds and browser shell checks. Customer workflows and email remain gated. Signed-in limited-role denial and enabled customer end-to-end acceptance remain open.
## Integrated customer workflow acceptance

Angular Gateway regression and application tests passed across all seven test targets. The corrections and pilot runbook are on test/integrated-customer-acceptance at f3e646f58dab5d1582ad2647e8de049a97e38c53. Published staging remains unchanged. Genuine public Turnstile submission was blocked after two browser attempts. Exact-artifact downstream acceptance passed from fixture seeds for restricted mail, verification, activation, Free approval, pending corporation access, limited-role denial, optional MFA, both reset paths and revocation. Keep Azure customer gates closed pending separately authorized pilot or a successful genuine isolated registration.

## Subscriber official email acceptance

Disposable acceptance passed for duplicate variants, cross-type reuse rejection, same names and mobile with separate addresses, concurrent WBMS and ADM intake, cancellation and expiry, secure resend and mailbox proof, outbox cardinality, rollback, audited conflict resolution, automatic Free provisioning, and protected existing subscriber identity. The committed Linux ZIP passed genuine synthetic administrator TOTP, session inactivity renewal, CSRF, permission denial, Data Protection continuity and server-side revocation. Release API (25), ADM (19) and WBMS (2) automated tests passed. Hosted Turnstile and SMTP were not rerun because public submission remains disabled. Evidence is in the consolidated subscriber duplication implementation report.

## ADM Logout acceptance

ADM automated tests and Angular CI passed. The ATMS and ADM Logout rows matched across five themes at desktop and mobile widths. A same-site candidate browser used the real Gateway for administrator TOTP and Logout, cleared the secure session cookie, redirected to login and rejected protected dashboard access. The server revoked the session. Expired sessions were tested in a Gateway HTTP fixture. No published application changed.

## Centralized subscription verification acceptance

Azure read-only evidence for CXP-SUB-REG-2026-000003 is recorded in [the approval matrix](SUBSCRIPTION_APPROVAL_MATRIX.md). A network-isolated restore accepted the Dashboard count and History migrations forward and reverse as a non-superuser with effective owner-role access. The restricted API identity could execute both functions but both rejected an invalid session. Direct subscription table SELECT remained unavailable to the runtime identity. This rehearsal does not establish positive browser acceptance, complete Azure-equivalent privilege parity or public launch readiness.

## WBMS final design acceptance scope

Angular UI and WBMS builds and seven automated tests passed. The review includes Chromium viewport, billing, hover, keyboard, navigation, and draft checks on the compiled Angular UI with isolated offers. Candidate catalog projection ran forward and guarded reverse under the protected rehearsal non-superuser, exposing actual Free metadata through the restricted API role while preserving the deployed Free values. No new hosted email, Turnstile or account lifecycle test was performed. Public activation and paid plan rollout remain separately gated.

## Subscription catalog administration

For the revised Free offer, test actual activation, one calendar year from the business-local activation date, the exclusive end boundary, leap-day behavior, no payment, and preservation of earlier terms. For catalog administration, verify passwords and TOTP, permission and CSRF enforcement, draft isolation, publication, enable and disable, stale submission rejection and revision conflicts using a disposable database. Check dynamic WBMS rendering with an additional real database plan.
