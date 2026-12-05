# Controlled customer pilot

This procedure applies to the existing CyberXP staging Static Web Apps, Platform Gateway, Platform API and Azure PostgreSQL. Obtain separate owner authorization for the pilot, its recipient and its opening and closing times before changing feature settings. The isolated test address uses the reserved `example.invalid` domain and is for Mailpit only.

## Prerequisites

- Verify Angular release commit `373d162893671ba582bdb495efd65fad497c9b8d`, the published Gateway and Platform API `1.0.0-rc.2.mfa.2`. Compare active executable files with the release manifests and record the active baseline.
- Confirm Gateway readiness and both public catalogs. Verify that the current catalog advertises `submissionEnabled=false` ahead of the pilot.
- Approve one monitored staging mailbox and confirm control of the mailbox. Set `PublicSubscription:TestRecipient` and `Email:Smtp:AllowedRecipient` to that same mailbox. Keep the values in protected settings. Confirm the mailbox is available for both verification and password recovery.
- Verify the authorized Cloudflare Turnstile site key belongs to the deployed WBMS hostname and the paired secret remains in protected settings. Check the existing submit and resend action contracts. Use a genuine browser challenge.
- Verify exact WBMS and ATMS HTTPS origins, existing CORS and CSRF configuration, the ATMS recovery origin, and Secure, HttpOnly, Strict, host-only IAM cookies. Leave the direct API configuration available for authorized diagnostics.
- Record an outbox count by status, relevant customer-flow counters, baseline Azure telemetry and known-good application and configuration rollback references. Keep unsupported organization approvals pending.

## Authorized pilot sequence

1. Set the protected recipient and SMTP settings and confirm the mail provider is restricted to that recipient. Apply the approved feature settings for public subscription, account activation and password recovery only during the pilot.
2. Confirm the browser calls the Gateway. Submit one eligible Individual Free registration, record its reference, then attempt a duplicate using a fresh genuine challenge. Capture only status, reference and counts.
3. Observe the email for the approved mailbox, verify the address explicitly, and complete ATMS password setup. Confirm automatic sign-in, approval, owner scope, entitlements and dashboard. Verify the same session cannot access platform administration.
4. Exercise optional MFA enrollment, ordinary and MFA-protected recovery, and logout. Observe session revocation and any password-change notification. Use a separately approved case for pending organization or scope-isolation testing.
5. Monitor subscription requests, outbox drain/failures, delivery recipient scope, Gateway/API error rates, latency, CPU and memory. Store no passwords, verification links, cookie values, QR payloads or TOTP codes in logs or reports.

## Stop and rollback

On recipient leakage, sustained errors, a scope failure, or the end of the authorized window, disable registration, activation and password recovery. Pause email dispatch. Confirm the catalog and WBMS submission control reflect the closed state, and preserve queued records for authorized review. Restore prior approved feature and email configuration by reference, then verify Gateway readiness and existing administrator sign-in. Preserve all pilot data and audit history. Roll back an affected Angular application only if needed using its verified prior artifact and the GW-06 release manifest. Do not modify DNS, API routing, database schema or platform administrator permissions during this procedure.
