> **Design-first precedence:** Read DESIGN-EXPLORATION-BRIEF.md. D0 is the only currently authorized phase; D1 approval and D2 consolidation precede M0–M6. Production requirements below apply only after explicit approval.

# AEGIS — autonomous engineering instructions

Build the MVP described in SPEC.md. Read ARCHITECTURE.md, SECURITY.md, BACKLOG.md and ACCEPTANCE.md before coding. These files are the product contract. No existing repository is assumed. Inspect the working tree first; preserve existing user changes. If empty, scaffold a TypeScript monorepo. Maintain DECISIONS.md and PROGRESS.md with assumptions, commands, test results and blockers. Work through milestones without asking for routine implementation choices. Prefer simple, testable solutions. Never fabricate live intelligence, test results or deployment status.

## Authority boundaries
You may implement, run local tests, and synthesize infrastructure. Do not deploy AWS resources, create paid services, alter IAM accounts, send notifications, or access personal records without explicit operator approval. Never commit secrets or real personal data. Use synthetic fixtures only. Do not bypass failing security tests. If credentials or model access are unavailable, use mocks and document the blocker. Do not assume AWS model IDs, pricing, quotas or regional availability: verify against current official AWS documentation before deployment.

## Completion
Deliver working local demo, infrastructure-as-code, tests, deployment and teardown instructions, cost assumptions, threat model and a concise release report. Stop at a deployment-ready state unless deployment is separately authorized. Report what actually ran versus what remains unverified.

v0.2 SPEC.md and DESIGN.md are authoritative over earlier architecture text. Read DESIGN.md and inspect prototype.html before implementing UI. Do not implement full Nemesis or real investigative data collection. Build vertical slices, not placeholder pages; preserve local deterministic demo when AWS unavailable.
