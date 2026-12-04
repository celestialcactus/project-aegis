# D0 decisions

- Scope ends at operator design selection. The original handoff remains available for later engineering.
- Use a fictional basin and a single active logistics mission plus an independent restricted reference. This isolates presentation differences and keeps private locations out of the demo.
- Keep the accepted revision, proposal decision and scenario in React memory. A refresh starts a clean review. The scenario previews the candidate objective without granting approval.
- Draw the local atlas from invented projected polygons. Region overlays communicate coarse extent. The D0 sketch uses MapLibre projection math with an SVG renderer and native overlay buttons. A pannable GIS client belongs to a later implementation.
- Use a standalone HTML export for offline review. No service, account or runtime network access is needed for the fixture.

The second D0 pass adds task-centered geography alongside the original harbor atlas. The job interview deliberately separates a precise, operator-selected venue from imprecise district evidence and a non-spatial supplementary reference. Preserve those distinctions when zooming.

Use a continuous offline world camera as the default Geography surface. Move mission scope and optional layers into a contextual panel, keep a discoverable Layers control, and use marker selection for geographic focus. The global map supports arbitrary regional inspection; detailed building geometry is confined to the synthetic Boston district.

Use a minimized synthetic mission casebook as the default D0 entry point. Keep the discovery attachment outside the deliverable. Represent legal research as unanswered, professionally verifiable questions. Put operator approval on plan revisions and travel assessments, share a single communications readiness record, and keep the restricted reference separate. Use shifted February 2028 windows, broad synthetic district labels and no itinerary line.

Start at local district scale to make 3D interaction apparent. Use a rotatable globe for jurisdiction context. Treat Done as the terminal state for prerequisite evaluation and all other board states, including custom states, as nonterminal. Keep these choices reviewable at D1.

The UK travel branch uses the private offline MapLibre configuration from 3ba7de4. See ADR-001.md.
D0 project scope is an explicit list of countries. The shared atlas badge links to each applicable project and lists the current filter's country-wide objectives. See ADR-002.md.
Tracked waypoint clearance uses the rendered icon and title bounds. Move the country label horizontally before paint as the camera changes; stacking alone can still obscure the waypoint.
Use country-level detail below zoom 5. Show the tracked mapped objective by name inside its country badge and reserve local pin symbols for closer zoom.
Country badge totals count distinct missions and individual objectives assigned to the country across the active project. Mission and pathway filters affect the directory, while the badge retains the project totals and tracked objective name.
ADR-003 adopts one editable objective card for board and atlas entry points. Task relations, prerequisite edges and local attachment content have separate representations.
