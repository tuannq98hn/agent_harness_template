# Constitution: <name>

Non-negotiables for every agent and every task. Changing one needs the human.

## Trade-off order
quality > speed > cost (set at kickoff)

## Quality
- Every behaviour change has a test; the quality gate is green before review.
- No comments in product code (enforced): names and small functions explain the code; the why goes
  in task notes, plans and ADRs.
- <coverage / lint / type-check rules>

## Security and privacy
- No secrets in code or logs; values only in .env (docs/SECURITY.md).
- <data handling rules: PII, retention, region>

## Product
- Platforms and minimum versions: <…>
- Languages / i18n: <…>
- Accessibility: <WCAG AA / platform norms>
- Performance budgets: <e.g. LCP < 2.5 s on 4G, cold start < 2 s>

## Dependencies
- Prefer the platform and the standard library; a new dependency needs a reason in the task note,
  a big one (framework, SDK, paid service) needs an ADR.
- Licences allowed: <MIT, Apache-2.0, BSD…>
