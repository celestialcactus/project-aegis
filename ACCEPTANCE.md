> **Design-first precedence:** Read DESIGN-EXPLORATION-BRIEF.md. D0 is the only currently authorized phase; D1 approval and D2 consolidation precede M0–M6. Production requirements below apply only after explicit approval.

# Release gates
- Local startup documented and tested; synthetic mission cards, graph, geography, inbox, operations navigable; responsive keyboard accessible UI with loading/error/empty states.
- Submit research handoff -> candidate new threat/dependency/objective -> preview diff -> approve -> mission card and map update same revision. Rejection leaves baseline unchanged; stale approval returns conflict; rollback creates new revision.
- ALL/ANY dependencies, shared objectives, unknowns, cycles, alternative pathways, scenario isolation tested. No fake ETA or completion percentage.
- Travel import confirms ambiguous locations; temporal non-overlap excluded, unknown time flagged, jurisdiction-level geometry retained, map layers toggle; no exact route fabricated.
- Handoff idempotency, schema rejection, authorization, cross-mission access, prompt injection, SSRF, XSS, token leakage, inference budget and failure behavior tested. External clients cannot approve. No real personal data.
- Evidence links validated, contradictions visible, source staleness and collection failure never interpreted as safety. Synthetic Nemesis reference only; restricted data rejected.
- Unit/integration/browser tests, lint/typecheck/build, CDK synth and IAM assertions run and recorded. Verify current AWS service/model availability, pricing and MCP compatibility before deployment. Report skipped tests and blockers. No claim of live deployment.
