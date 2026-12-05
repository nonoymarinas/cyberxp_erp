# Development plan

| Milestone | Scope |
| --- | --- |
| M00 | Development Organization ? canonical instructions, status and evidence |
| M01 | Development Environment ? isolated PostgreSQL, API, frontend previews and controlled mail |
| M02 | Public Subscriber Registration ? genuine Turnstile, registration reference, controlled verification email, mailbox confirmation and duplicate prevention |
| M03 | Account Activation ? ATMS handoff, password creation, automatic sign-in and dashboard |
| M04 | Subscription Approval and Provisioning ? eligibility, SYSTEM approval, transactional provisioning, entitlements and owner scope |
| M05 | Authentication and Reusable Login ? shared form and app titles, hybrid sign-in, sessions and password-change regression |
| M06 | MFA ? role-based policy, enrollment and verification |
| M07 | Password Recovery ? outbox delivery, MFA-protected recovery and session revocation |
| M08 | Administration ? subscriber visibility, approval history and authorized overrides |
| M09 | Integrated Acceptance ? genuine cross-module customer and administrator workflow |
| M10 | Azure Deployment ? approved release to existing resources |

M02 is the active implementation milestone. Earlier reports retain their original filenames and evidence. The earlier M04 login interim and M05 login verification are evidence for M05. Their IAM MFA and recovery items belong to M06 and M07. Prior activation evidence belongs to M03, approval and provisioning to M04, and administrative acceptance to M08.

### M05 preparation for isolated review

Preserve the reusable form and application codes. Prepare a versioned, narrowly scoped change to `iam.get_authentication_user(character varying)` and the Platform API login DTO, validator and repository. Classify the identifier as normalized username or email, confirm schema constraints make those branches unambiguous, and require mailbox verification for email-based sign-in. Regular username users may have no email. Administrative eligibility must continue to require a verified email and the database MFA policy. Keep the routine ownership, security-definer search path and existing grants. Preserve generic failures, challenge/session enforcement and intended API compatibility. Test both identifiers, normalized collisions, unverified and absent email, administrative denials, existing email clients and guarded rollback on the isolate before rollout. Implementation and migration execution belong to M05.

## Milestone workflow

1. Read the applicable instructions, current task and status. Inspect the relevant implementation, current migrations and integration points.
2. Record the objective and measurable acceptance criteria before changing behavior.
3. Implement within the approved scope. Build affected applications and run relevant unit, integration and real browser tests.
4. Fix failures and rerun the corresponding tests until acceptance passes or a concrete blocker remains.
5. Update CURRENT_TASK, DEVELOPMENT_STATUS and ACCEPTANCE_TESTS. Update the API BACKEND_STATUS for relevant backend contracts and migration state.

## Milestone reporting

Update the current project documentation at milestone closeout. Save one concise UTF-8 plain-text report in `D:\CYBER XP\Codex Reports\Milestones\` for ChatGPT architectural review and next-milestone planning. Name it for the milestone ID in this plan, such as `cyberxp-M01-report.txt`, `cyberxp-M02-report.txt`, or `cyberxp-M03-report.txt`. Preserve the M00 baseline name and the historical numbered archive. Record routine changes in the current milestone notes. Issue an interim report only when a genuine blocker requires an owner decision.

Each report contains:

1. Milestone ID and title
2. Objective
3. Completed functionality
4. Modified source files
5. Database changes
6. Acceptance criteria and actual test results
7. Outstanding issues
8. Decisions requiring owner approval
9. Local preview URLs, when applicable
10. Recommended next milestone

Distinguish observed functional results from build, availability, and preview checks. Mark untested or blocked criteria explicitly. Exclude credentials, tokens, and unnecessary raw logs.

## Current environment checkpoint

Revalidate M01 against the common cloud API and Azure database before M02. The simultaneous Phase 1 decommissioning assessment inventories and verifies final local recovery artifacts. The owner authorized local deletion after exact inventory, proof of recovery and dependency checks. Do not repeat that approval request. Existing milestone reports are historical evidence. No application publication or migration is part of this checkpoint.

## GW-06 dedicated Gateway

Angular targets the Gateway over HTTPS after its acceptance gates pass. The Gateway forwards REST traffic to the Platform API over HTTPS. The Platform API retains IAM, authorization, business rules and PostgreSQL transactions. The dedicated Gateway identity is gateway-staging.cyberxp.ai. The existing API identity api-staging.cyberxp.ai and its certificate are retained. The previous API domain transfer proposal is superseded. Keep the shared Angular API origin reversible. Gate any switch on authenticated local and hosted browser evidence.

## Mandatory development and publication architecture

GitHub is the authoritative version-controlled source. Local source copies are for development. Azure hosts accepted staging applications, services and the authoritative staging database.

After the approved GW-06 cutover, local and published Angular staging applications use https://gateway-staging.cyberxp.ai. The present direct Platform API connection is an authorized transition until RC2 and migration acceptance. Local and published Gateways use the approved published Azure Platform API backend hostname by default. Local and published Platform APIs use psql-cyberxp-staging-00.postgres.database.azure.com:5432/CyberXP_DB with certificate-verified TLS and restricted identities. Do not add permanent localhost fallbacks or a second development database.

Develop each component independently against its approved published downstream dependencies. Explicitly authorized local-to-local or disposable PostgreSQL rehearsals use separate test configuration, stay out of published artifacts, preserve controls and end after testing. Staging must never use production dependencies. Apply the same principles to MCP, Orchestration, A2A and future services. Approved secured internal calls can continue directly.

Develop locally, build, test, commit, push, publish only the accepted Azure release, and verify the deployment. Preserve versioned artifacts, manifests, rollback and historical decisions. Parameterize environment configuration across Azure accounts and subscriptions. Preserve working services and domains, extend first, and require explicit authorization for replacement.

## Subscription verification and approval continuation

M04 owns centralized approval evaluation and transactional provisioning. M08 owns the existing ADM verification and approval views. Reconcile the recorded and reconstructed matrix before adding new approval rules. Complete authorized workflow and exact Linux acceptance before publication review. M09 requires a fresh, bounded public beta plan and the owner-approved activation settings.

## Paid billing track

Review the provider-independent database design and existing ledger before implementation. Then rehearse pending initial invoicing and payment evidence against an isolated database and a Xendit test merchant. Verify hosted checkout, concurrent charge protection, replay-safe webhooks and one-time activation before seeking any staging rollout approval. Visa, Mastercard, GCash, Maya and QR Ph are targets subject to merchant capability. Recurring billing, refunds, disputes and reconciliation follow approved Finance policy. Continue Free readiness independently. Do not gate the Free launch on Xendit or paid schema changes.

## WBMS commercial design sequence

Review the isolated three-offer UI before hosting. Configure an effective-dated Free MONTH/count 3 zero-price offer and align both public lookup and server input validation in an isolated rehearsal. Validate three calendar months at activation and preserve previously activated periods. Resolve expiry, repeated-trial identity, upgrade and retention rules separately. Paid plans remain unavailable until commercial and payment acceptance pass. Proposed prices and entitlements are preview-only.

## Subscription catalog administration

Complete catalog acceptance through the same isolated PostgreSQL and API release across ADM and WBMS. Keep paid configurations private and disabled until billing and commercial readiness are accepted. Prepare the existing IAM plan-management permission assignment for owner review. Keep Free release readiness independent of paid billing.
