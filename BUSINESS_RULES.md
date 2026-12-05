# Approved business rules

## Subscription lifecycle

- Public and administrative registrations share `core.subscriber_registrations`. Public source is `PUBLIC_WEB` with no fabricated creator. Administrative source requires its existing session and permissions. Keep `CXP-SUB-REG-YYYY-NNNNNN` references.
- Store subscriber and representative contacts separately. Initial verification goes to the Subscriber Email Address. A different representative address remains independently unverified.
- Validate database reference data, prices, duplicate entity identity and ownership conflicts. Shared representative information alone does not block registration. Exact active blocklist matches block automatic approval, name-only matches go to review, and unavailable screening does not count as clearance.
- Use database plan policy for automatic versus manual approval. Eligible free-price plans may apply approved self-declarations and zero-price payment exceptions, while preserving the distinction between declared and independently verified facts. Pending manual applications may activate accounts.
- The approved provisioning target is an idempotent SYSTEM operation after approval. It issues the permanent code and creates required subscriber, organization, subscription, period and entitlement relations. Use `subscriber.subscription-owner` for the eight approved scoped capabilities and preserve legacy roles. Billing management is limited to contacts and preferences. Keep higher-scope roles and unauthorized delegation out of self-service.

## IAM and recovery

- Verify email through an explicit action. New private password setup uses a separate expiring single-use grant. Existing-account association requires authentication and ownership checks. Normal activation uses existing IAM sessions. Pending dashboard access does not grant business entitlements.
- Ordinary subscriber activation uses 8–128 characters. Preserve the existing 15–128 administrator required-change policy. Recovery asks the server for the account policy. Use the existing password hasher and keep plaintext out of storage.
- MFA depends on effective roles and enrollment, independent of price or plan. Ordinary users, employees and Subscription Owners may opt in. Administrative roles require MFA. The strongest active role requirement wins and enrolled MFA applies at sign-in. Use QR enrollment for setup and a separate TOTP prompt for normal sign-in.
- Recovery responses are generic. Reset proof lasts 30 minutes, with a 60-second resend cooldown. Preserve MFA, revoke prior sessions and notify the verified mailbox on successful password change. Return to sign-in. Protected recovery requires verification of the existing factor or a separately authorized recovery process. Until complete, the implementation denies protected reset attempts.

See [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md) for implementation gaps. Policy approval is distinct from delivery.


## Hybrid authentication

Normalized usernames and verified email addresses are both valid sign-in identifiers. Email is optional for regular users. Administrator access requires verified email and MFA. The shared login form remains the app entry point. M05 owns the versioned API and IAM lookup changes required to bring the current email-only implementation into conformance.

## Subscription verification decisions

See [the approval matrix](SUBSCRIPTION_APPROVAL_MATRIX.md). Unresolved ownership, duplicate, screening and applicable evidence requirements remain held. No paid plan or manual approval bypass is implied by the existing Free automatic policy. HRMS registration completion after the first ten employees remains deferred until the employee backend is operational.

## Owner decision on offered paid plans

Paid registrations submitted for a plan offered by the system follow automatic system approval when the applicable requirements are satisfied. Selecting that plan expresses intent and establishes the selected catalog offer. Verified payment, ownership, email, screening and other applicable requirements remain separate. The current deployment has no paid offer, no integrated trusted payment source and a nonzero-price hold in the transactional provisioner. Keep that hold until the accepted evidence source and integrated paid workflow are ready. Do not require a separate human approval merely because a plan is paid.

## Paid subscription payment policy

Xendit is the initial provider within a provider-independent payment architecture. Initial Philippines checkout targets Visa, Mastercard, GCash, Maya and QR Ph, subject to enabled merchant channels. Payment details are entered in provider-hosted checkout. CyberXP stores no card numbers, CVV or plaintext provider credentials.

The centralized eligibility engine consumes authenticated server-side payment evidence. An offered paid plan is automatically approved by the system only when payment is confirmed and other applicable requirements are met. Free subscriptions bypass all payment processing. Invoice, payment, registration and subscription each retain their own status and history. Idempotency must protect charge creation, webhook processing and subscription provisioning.

## WBMS Free duration and offering policy

The confirmed Free offer is for three calendar months, at PHP 0, with no payment information. Paid billing cycle changes do not change the Free duration. Preserve all existing subscriptions and hosted pilot registrations. The authoritative staging catalog still offers legacy one-month and one-year Free records. A future controlled transition must align public lookup, registration validation and the versioned price before presenting a live three-month offer. Standard monthly PHP 1,699 and the four-app product suite are confirmed. All other commercial prices, capacity limits and per-plan inclusion require approval. Proposed no renewal or auto-conversion, single Free subscription identity enforcement, expiry reminders, access, retention and upgrade policies require owner approval before launch. Storage and employee-capacity enforcement are separate module work.

## Database-managed offerings and Free terms

WBMS renders published catalog plan names, descriptions, display order, prices, capacities and duration. The Free term uses the selected price interval and count, independently of the paid billing toggle. Configure a different duration by listing a new effective-dated price and retiring the old listing. Preserve the historical price alongside existing registrations and subscription periods. Paid catalogue entries require an approved listing and remain non-selectable while paid registration is disabled.

## Subscription catalog administration

The confirmed Free offer is PHP 0 for one calendar year. The term is stored on the price as YEAR with interval count 1 and begins on activation. Previously activated periods and historical price references keep their original terms. Standard monthly PHP 1,699 is confirmed. The remaining commercial prices, replacement capacities, separate administrative and employee account limits, and renewal and upgrade policies require approval. The existing linked-account allowance keeps its existing meaning.
