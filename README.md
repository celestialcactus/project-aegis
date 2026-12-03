> **Design-first precedence:** Read DESIGN-EXPLORATION-BRIEF.md. D0 is the only currently authorized phase; D1 approval and D2 consolidation precede M0–M6. Production requirements below apply only after explicit approval.

# AEGIS v0.2 — authoritative Codex handoff
Private, mission-oriented strategic intelligence workbench. This package supersedes v0.1. Read AGENTS.md, SPEC.md, DESIGN.md, ARCHITECTURE.md, SECURITY.md, BACKLOG.md and ACCEPTANCE.md. Open prototype.html locally for the visual reference (synthetic data, no network). The prototype is not production code.

Kickoff: implement milestones in order, starting with the local mission-to-handoff-to-approved-revision vertical slice. Maintain PROGRESS.md and DECISIONS.md. Run tests and synthesize CDK; never deploy or incur charges without explicit authorization. Use synthetic fixtures only. Report actual results and blockers. If an existing repository exists, inspect and migrate rather than overwrite.

## Run the D0 prototype

From the repository root, run `cd d0`, `npm ci`, then `npm run dev`.
Run `npm run build` to type-check and generate the standalone `d0/AEGIS-D0.html`.
The repository includes the offline vector map assets and the historical Casebook HTML fixture used by the browser tests.

## UK travel branch
Open the repository-root index.html for the offline travel exploration. The travel build writes that file from d0. See ADR-001.md for scope, verification and the local test command.
