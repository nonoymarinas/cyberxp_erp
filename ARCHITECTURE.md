# CyberXP architecture

The Angular workspace owns application navigation, screens and shared frontend components. The separate CyberXP.Platform repository owns HTTP contracts, IAM, domain/application services, Npgsql repositories, PostgreSQL migrations and mail delivery.

| Module | Responsibility |
| --- | --- |
| WBMS | Public site, subscription application, catalog and mailbox-verification landing page |
| ATMS | Subscriber identity, activation, login, password recovery, security and dashboard |
| ATMS-ADM | Administrative IAM and scoped subscriber-management workflows |
| cyberxp-iam | Browser API integration, state, guards and reusable authentication layout and forms |
| cyberxp-ui | Standalone UI controls, typography and theme tokens, icons, browser QR rendering and bundled styles |
| CyberXP.Platform | API, Application, Domain and Infrastructure layers, with `ApiResponse<T>`, protected browser sessions and isolated persistence operations |
| CyberXP_DB | Authoritative registration lifecycle, reusable account and subscription records, entitlements, role policy, audit and protected outbox |

All local and hosted Angular applications use the single origin exported by cyberxp-iam, https://api-staging.cyberxp.ai. The public WBMS form sends an anonymous request to that origin. Mailbox confirmation consumes an explicit proof and may issue a distinct account activation grant. ATMS uses the normal IAM login path after password creation. Subscriber status and entitlements remain independent from user authentication. ATMS-ADM uses genuine IAM permissions and scoped routines for review and overrides.

The owner leads approved workflow, business and UI decisions. Backend implementation preserves the existing C# boundaries, PostgreSQL ownership and scoped grants. See the API repository's `ARCHITECTURE.md` and `BACKEND_STATUS.md` for its contract and migration details. The removed `cyberxp-styles` workspace entry pointed to missing package sources. Applications use the stylesheet distributed with `cyberxp-ui` (Report 533).

## Authentication UI standards

Each application supplies its unprefixed application code to the shared `LoginForm` and `AuthPageLayout` through their required `applicationCode` input. The form renders the heading as `CXP-{APPLICATION_CODE} LOGIN`, and the layout renders `CXP - {APPLICATION_CODE}` beside the official CyberXP logo. Use the same code in both consumers, such as `ATMS`, `ATMS-ADM`, or `HRMS`. New applications configure the input in their own templates. Keep the shared typography, spacing, controls, logo and theme behavior.

## Authoritative development environment

The hosted Platform API and separate local backend debugger use Azure PostgreSQL at psql-cyberxp-staging-00.postgres.database.azure.com:5432/CyberXP_DB with restricted runtime identities and full certificate and hostname verification. The debugger has its own process configuration and runs without email workers, public submission, activation, or recovery in the read-only profile. Local PostgreSQL is historical recovery material. Active Angular development uses the cloud API directly.

Origin allowlists and cookie policy serve different purposes. The API may allow credentialed CORS for exact localhost origins while its Secure, host-only, SameSite=Strict browser cookie cannot sustain a cross-site localhost session. Use the hosted same-site apps for genuine sign-in and signed-in CSRF/session acceptance until an approved same-site development origin is available. Public WBMS submission remains bound to the hosted origin and its Turnstile configuration.

## Gateway candidate

CyberXP.Platform.Gateway is a separate local .NET 10 YARP process. It forwards /api requests to the existing cloud API. The Platform API owns IAM, business logic, browser policies and PostgreSQL. The Gateway owns routing, readiness and correlation. The existing common cloud origin remains active in Angular until genuine browser acceptance and the local WBMS submission origin policy are resolved.

## Staging hosting baseline

The staging Platform API runs on the existing East Asia Linux Basic B2 App Service Plan with one worker. Any future Gateway sharing that worker needs a measured B2 capacity baseline and the existing backend-host and browser acceptance checks.

The Platform API now accepts its exact Azure-generated backend hostname alongside its existing public hostname. GW-05 uses that distinct backend hostname to avoid a future routing loop. The Azure Gateway has not been created and current Angular routing is unchanged.

## Conservative development policy

Preserve working components, services, domains, configuration, behavior, repositories and history. Extend existing capabilities through backward-compatible changes. Obtain owner authorization before renaming, deleting, replacing or repurposing an established component. Before proposing replacement, document the technical justification, alternatives, affected dependencies, migration risks and rollback. Validate additions before switching consumers. Avoid unnecessary infrastructure and recurring expenses. Execute routine authorized work directly.
## GW-06 dedicated Gateway

Angular targets the Gateway over HTTPS after its acceptance gates pass. The Gateway forwards REST traffic to the Platform API over HTTPS. The Platform API retains IAM, authorization, business rules and PostgreSQL transactions. The dedicated Gateway identity is gateway-staging.cyberxp.ai. The existing API identity api-staging.cyberxp.ai and its certificate are retained. The previous API domain transfer proposal is superseded. Keep the shared Angular API origin reversible. Gate any switch on authenticated local and hosted browser evidence.

## Mandatory development and publication architecture

GitHub is the authoritative version-controlled source. Local source copies are for development. Azure hosts accepted staging applications, services and the authoritative staging database.

After the approved GW-06 cutover, local and published Angular staging applications use https://gateway-staging.cyberxp.ai. The present direct Platform API connection is an authorized transition until RC2 and migration acceptance. Local and published Gateways use the approved published Azure Platform API backend hostname by default. Local and published Platform APIs use psql-cyberxp-staging-00.postgres.database.azure.com:5432/CyberXP_DB with certificate-verified TLS and restricted identities. Do not add permanent localhost fallbacks or a second development database.

Develop each component independently against its approved published downstream dependencies. Explicitly authorized local-to-local or disposable PostgreSQL rehearsals use separate test configuration, stay out of published artifacts, preserve controls and end after testing. Staging must never use production dependencies. Apply the same principles to MCP, Orchestration, A2A and future services. Approved secured internal calls can continue directly.

Develop locally, build, test, commit, push, publish only the accepted Azure release, and verify the deployment. Preserve versioned artifacts, manifests, rollback and historical decisions. Parameterize environment configuration across Azure accounts and subscriptions. Preserve working services and domains, extend first, and require explicit authorization for replacement.

## Central subscription verification and approval

PostgreSQL owns requirement evaluation, trusted evidence state, official email claims, screening, approval, provisioning and history. Platform API authorizes requests and coordinates trusted external evidence. ADM presents persisted results and authorized actions. Gateway forwards existing routes.

The published Free policy accepts specified self-declared information for eligibility while retaining its recorded evidence state. Mailbox verification cannot independently prove identity or representative authority. An administrative override is a distinct audited decision. Reuse the deployed override authorization and preserve the separate communication hold until trusted mailbox evidence exists.

See [the approval matrix](SUBSCRIPTION_APPROVAL_MATRIX.md) for the live policy, pilot evidence and policy gaps.

## Provider-independent billing

Use a common async C# payment provider abstraction with a Xendit Infrastructure adapter. Platform API coordinates hosted checkout, validates provider events and passes trusted evidence to PostgreSQL. PostgreSQL owns invoice and payment integrity, eligibility and transactional activation. Angular redirects to hosted checkout and reads authorized status. Gateway retains routing and security responsibilities. Reuse the existing billing ledger and invoice application model, preserving provider and merchant history on each financial transaction. Extend this boundary for recurring payments, renewals, refunds, disputes and reconciliation when approved.

## WBMS subscription selection

The website Subscribe navigation opens /subscribe, then a single keyboard-accessible card link opens /subscribe/register with a catalog price reference. The dark theme, header and footer remain shared. The suite strip uses the shared outline icon component for HRMS, Attendance, Payroll and Employee App. Attendance is the display name; Timesheet remains an internal module. The entire available card shares hover and focus feedback. Registration rereads the catalog, keeps the selected price display-only, and retains a temporary route-scoped draft in memory for Change Plan. Browser storage contains no registration details. The published Gateway remains the sole Angular Platform API origin.

## Subscription catalog administration

Subscription plan versions, prices and typed entitlements remain authoritative in PostgreSQL. Explicit version-to-application assignments preserve purchased eligibility through existing price and version references. Application assignment does not grant IAM permissions. The plan management API requires a valid platform administrator session and the existing catalog management permission. WBMS reads only eligible offers through Gateway and presents the stored billing term and app inclusion.
