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

The UK travel branch uses the private offline MapLibre configuration from 3ba7de4. See [ADR-001](docs/decisions/ADR-001.md).
D0 project scope is an explicit list of countries. The shared atlas badge links to each applicable project and lists the current filter's country-wide objectives. See [ADR-002](docs/decisions/ADR-002.md).
Tracked waypoint clearance uses the rendered icon and title bounds. Move the country label horizontally before paint as the camera changes; stacking alone can still obscure the waypoint.
Use country-level detail below zoom 5. Show the tracked mapped objective by name inside its country badge and reserve local pin symbols for closer zoom.
Country badge totals count distinct missions and individual objectives assigned to the country across the active project. Mission and pathway filters affect the directory, while the badge retains the project totals and tracked objective name.
ADR-003 adopts one editable objective card for board and atlas entry points. Task relations, prerequisite edges and local attachment content have separate representations.

## Map intelligence design gate

ADR-004 proposes jurisdiction and public-place coverage, mission-specific relevance and operator-reviewed updates. The static review boards are in previews/map-intelligence-review.html. The operator requested approval before implementation. No feature implementation is authorized by this record.
D0 review revision: put the events feed below the existing atlas and reserve the right rail for objectives. Use a red flame for urgent events and a blue circled information mark for ordinary review. ADR-004 records the proposed behavior and historical source attribution.
D0 integration: render the scoped feed in the existing Studio atlas dock. Use the country marker for jurisdiction-level reports and an independent landmark symbol for the fixed Tower Bridge advisory. The operator authorized this interactive integration.
Use approximate public university campus coordinates for academic affiliation tags. Keep the reported incident location and case details in attributed evidence.
Country badge menus open by subject. The country heading opens objectives and project navigation. Each event count opens its own severity-filtered list.
Design proposal for operator review: retain the canonical event in the corpus, attach mission-specific applicability through a typed task link, and optionally project an approval receipt into Discussion.
Princeton approval mockup: propose pathway disruption as a distinct monitorable risk with unknown likelihood. Link the event to existing work and let the operator accept the new watch separately.
Approved Princeton context is one browser-local versioned record. The event feed and shared task card read that record; the optional Discussion receipt links back to its provenance.
The mission selector filters the active workspace in place. Country badges and places on the atlas follow the selected mission. The map and its overlays occupy the area above the events dock.

## Workspace organization and stack review

Workspace navigation owns explicit view transitions. Mission scope owns selection and visibility across the atlas, board and event feed. The D0 package and offline artifact retain their existing entry points. [ADR-005](docs/decisions/ADR-005.md) records the integration triggers for routing, remote state, shared contracts and agent workers.
