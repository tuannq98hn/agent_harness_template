# SECURITY.md

This document defines baseline security rules for this repository.

## Security Rules

- Never commit secrets, tokens, private keys, certificates, or production credentials.
- Use environment variables or secret managers for sensitive configuration.
- The human puts secret values in `.env`; agents never read it. The harness checks only whether the
  names a requirement lists have a value (`node harness/cli.mjs req list`) and never prints values.
  Every name goes in `.env.example` without a value.
- Validate input at trust boundaries.
- Do not log secrets, access tokens, refresh tokens, passwords, or payment data.
- Apply least privilege to API keys, service accounts, database users, and CI tokens.
- Keep dependencies updated and remove unused packages.

## Authentication and Authorization

> Document project-specific auth rules here.

Include:

- Supported login methods
- Token/session behavior
- Role/permission model
- Admin access restrictions
- Logout/session invalidation behavior

## Security Review Checklist

- [ ] No secrets committed
- [ ] Input validation added where needed
- [ ] Authorization checked server-side
- [ ] Sensitive logs avoided
- [ ] Error messages do not leak internals
- [ ] Dependency changes reviewed
