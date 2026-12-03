> **Design-first precedence:** Read DESIGN-EXPLORATION-BRIEF.md. D0 is the only currently authorized phase; D1 approval and D2 consolidation precede M0–M6. Production requirements below apply only after explicit approval.

# Ordered milestones
M0: inspect repo, monorepo, domain schemas, typed graph rules, ACHP schema, synthetic fixtures, CI.
M1: implement visual shell, mission portfolio, graph/table inspector, objective/action cards, local persistence and revision diff. Match DESIGN.md and prototype.
M2: REST/CLI handoff submission, async local worker, candidate patches, atomic review, provenance and scenario isolation. Demonstrate full vertical slice.
M3: travel handoff extraction, confirmed geocodes, MapLibre layers, spatial/time applicability, brief. Synthetic offline map fallback.
M4: approved public source collection, Bedrock adapter, structured proposal validation, budget counters, failure states. MCP submit/status with scoped auth; optional read only after ACL tests.
M5: CDK AWS infrastructure, auth, queues, storage, scheduler, monitoring, synth and security tests. No deployment.
M6: release hardening, accessible UI, documentation, cost review, synthetic Nemesis reference contract only. Future: restricted vault, advanced GIS, browser capture, PDF/email, collaboration, Neptune/PostGIS if justified.

D0 implemented: global on-demand MapLibre vector basemap, zoom-gated footprints and extrusions, and explicit offline London source selection. For production approval: measure frame time, tile bandwidth and cache behaviour on representative hardware and assess provider availability/usage terms.
