
## GW-06 Angular staging configuration

Angular staging uses the shared cyberxp-iam Platform API origin at https://gateway-staging.cyberxp.ai. The direct Platform API hostname remains available for the approved rollback procedure. Use an isolated, approved same-site browser preview for authenticated Angular acceptance. Keep Strict, Secure, HttpOnly, host-only IAM cookies in place. Localhost smoke tests can exercise public calls but do not prove authenticated cookie behavior. Keep customer registration, activation, recovery and the email worker gated until separate coordinated approval.
