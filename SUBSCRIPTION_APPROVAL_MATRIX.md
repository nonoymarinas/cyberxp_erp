# Deployed subscription approval matrix

Azure PostgreSQL read-only baseline after migration 20270118. Historical evidence below comes from the recorded rows. State descriptions for other paths are reconstructed from the deployed rules and release source, pending functional acceptance.

| Subscriber type or source | Free | Paid |
|---|---|---|
| Individual, public | Approved automatically only when the public evaluator clears all applicable conditions and the transactional provisioner succeeds. | No paid plan exists in staging. No accepted paid approval shown. |
| Sole proprietorship, corporation or partnership, public | Business registration is mandatory. Ownership or screening holds remain pending. No successful approval demonstrated. | No configured plan or accepted payment approval evidence. |
| Cooperative, government, nonprofit or other organization, public | Business registration is mandatory. Ownership or screening holds remain pending. No successful approval demonstrated. | No configured plan or accepted payment approval evidence. |
| Administrative registration, all types | Existing registration, verification-item review, overrides and eligibility are separate from final approval. The automatic evaluator requires PUBLIC_WEB. No registration-level approval route was found in the published controller. | No configured plan or accepted end-to-end manual approval. |

Only subscription-cyberxp-free is configured. Monthly and yearly prices are zero. The plan is AUTOMATIC and accepts self-declared registration identity for eligible paths. Rules in core.subscriber_registration_verification_rules are keyed by requirement, optional subscriber type and optional plan. There is no registration source or version column in that rules table. Preserve historical evidence before extending policy storage.

| Requirement | Applicability and initial state | Evidence or acceptance | Approval and override |
|---|---|---|---|
| EMAIL_OWNERSHIP | Mandatory for all, initially Pending | Trusted mailbox proof changes state to VERIFIED. The pilot event is recorded below. | Public approval requires public_verified_at. An authorized override and mailbox proof remain distinct. |
| MOBILE_OWNERSHIP | Not Applicable under the live rule | No pilot evidence or mobile OTP | No payment or activation dependency. |
| SUBSCRIBER_IDENTITY | Mandatory, initially Pending | The plan may accept a self-declaration for eligibility. No independent evidence was recorded for the pilot. | Pending exception only when configured by the existing plan policy. Manual evidence and override remain subject to existing permission checks. |
| SUBSCRIPTION_OWNER_IDENTITY | Mandatory, initially Pending | Same-mailbox and registration-bound activation checks run separately from independent identity evidence. | Plan acceptance cannot clear a separate owner conflict. |
| BUSINESS_REGISTRATION | Mandatory for organizations and Not Applicable for individuals | Organizational evidence must be reviewed. No individual pilot event. | Blocks when applicable and outstanding. Approved organization evidence criteria require confirmation. |
| REPRESENTATIVE_AUTHORITY | Mandatory, initially Pending | The plan may accept a self-declaration for eligibility. No independent pilot evidence. | Pending exception under the existing plan policy. A different representative or owner mailbox still triggers review. |
| DUPLICATE_SCREENING | Mandatory, initially Pending | Official email claim, live duplicate checks and possible-duplicate hold determine eligibility. No duplicate clearing event for the pilot. | The public evaluator may accept a Pending item only after its separate duplicate gates clear. An unresolved historical claim remains held. |
| BLOCKLIST_SCREENING | Mandatory, initially Pending | The screening routine records the result. Pilot shows VERIFIED. | Unavailable, blocked or unresolved screening cannot be treated as clearance. |
| PAYMENT_CONFIRMATION | Mandatory when payment applies | Free is Not Applicable. No provider evidence exists for a paid plan in staging. | Outstanding payment blocks a paid path. No paid provider or approval authority was established here. |

The existing projection uses VERIFIED, PENDING and other legacy state classifications. Accepted self-declaration and system validation describe different facts from independently Verified evidence. The pilot retained Pending item statuses where eligibility allowed them. Do not backfill historical evidence or change legacy codes to claim additional verification.

The public API coordinates mailbox verification and account activation. PostgreSQL runs core.normalize_subscriber_registration_input for input and catalog validation, core.screen_and_evaluate_public_subscription_approval and core.evaluate_public_subscription_approval for screening and eligibility, and the transactional provisioner added by 20270115 for approval and provisioning. ADM's SubscriberRegistrationService coordinates item actions, conflict resolution and eligibility with the existing database routines. Verify each item's override policy before presenting a newly permitted action.

## Recorded timeline for CXP-SUB-REG-2026-000003

All times UTC. The evidence is limited to actual database events and recorded status transitions.

| Time | Actual event |
|---|---|
| 2026-12-05 07:30:11.030571 | Registration entered PENDING. |
| 2026-12-05 07:33:37.664969 | EMAIL_OWNERSHIP recorded VERIFIED. |
| 2026-12-05 07:33:59.500322 | BLOCKLIST_SCREENING recorded VERIFIED. |
| 2026-12-05 07:33:59.553519 | PENDING transitioned to APPROVED via the system transaction. |

The current verification projection shows Pending for Duplicate Screening, Representative Authority, Subscriber Identity and Subscription Owner Identity. Business Registration, Mobile Ownership and Payment Confirmation were omitted from the applicable state for this individual Free registration. The acceptance mechanism for outstanding self-declarations is reconstructed from the evaluator. It is not a separate recorded item event. Existing subscription and entitlement evidence is in the hosted pilot report.

## Remaining release gates

Define and approve evidence and decision authority for organization and paid paths. Confirm which item methods and overrides are permitted by source and which administrative permission can approve a fully eligible registration. Complete source-specific and historically traceable policy configuration. Preserve the two unresolved duplicate registrations and the completed pilot. Keep public registration, activation, recovery and email processing disabled pending accepted artifacts and pilot settings. Verify SMTP quotas, emergency shutdown, terms/privacy URLs and monitored beta procedures before launch.

## Live status and override catalogue

All nine items permit the legacy PENDING, UNDER_REVIEW, VERIFIED and FAILED codes in reference.verification_requirement_statuses. OVERRIDDEN exists for Email Ownership, Mobile Ownership, Subscriber Identity, Subscription Owner Identity, Business Registration and Representative Authority. Duplicate Screening, Blocklist Screening and Payment Confirmation do not allow OVERRIDDEN. NOT_APPLICABLE also exists for Mobile Ownership, Business Registration, Representative Authority and Payment Confirmation. These catalog entries do not authorize an override. Super-administrator authorization, approved transitions and evidence requirements still apply.

The corrected ADM build and 23 tests passed. Dashboard tests cover zero, a positive active-subscription count distinct from subscriber totals, and unavailable data.

## Owner decision on offered paid plans

Paid registrations submitted for a plan offered by the system follow automatic system approval when the applicable requirements are satisfied. Selecting that plan expresses intent and establishes the selected catalog offer. Verified payment, ownership, email, screening and other applicable requirements remain separate. The current deployment has no paid offer, no integrated trusted payment source and a nonzero-price hold in the transactional provisioner. Keep that hold until the accepted evidence source and integrated paid workflow are ready. Do not require a separate human approval merely because a plan is paid.

## Recorded payments in staging

Azure already has subscription.subscription_payments for payment records, subscription.subscription_invoices for invoices, and subscription.subscription_payment_allocations to reconcile them by subscription and currency. Read-only inspection found zero rows in each table. Payment records contain amount, currency, status, provider and external reference, plus a verification method, verifier and timestamp.

Reuse these tables for the paid workflow. A payment must reference an existing subscription, while the current public provisioner creates the subscription only after approval and holds all nonzero prices. Paid activation therefore needs a reviewed sequence for linking verified payment to the registration before granting active status or entitlements. The presence of a payment table does not establish a verified payment or an integrated approval workflow.
