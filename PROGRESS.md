# Phase D0 · awaiting D1 selection

Read the complete original handoff and inspected the reference prototype. Built three React/TypeScript concepts with Tailwind utilities and local design tokens.

## Start locally

From the extracted handoff directory, open d0/AEGIS-D0.html in a browser that permits local HTML. For development with Node 24 and npm, run

```sh
cd d0
npm ci
npm run dev -- --host 127.0.0.1
```

Open the localhost URL printed by Vite. To rebuild the standalone file and repeat the Chromium checks, run

```sh
npm run build
CHROMIUM_PATH=/usr/bin/chromium npm test
```

Set CHROMIUM_PATH to an installed Chromium executable on other systems.

## Verification

TypeScript and the Vite build passed. Vite reported a large bundle warning (approximately 991 kB before compression including the map library). The Chromium suite rendered the standalone HTML contents at 1920×1080, 2560×1440, 1280×800 and 390×844. It checked each of seven workspaces in each of three concepts at every size for a visible heading and horizontal page overflow. The captures directory contains 21 desktop screenshots at 1920×1080.

The suite exercised scenario isolation, graph/table switching, evidence inspector dismissal with Escape, acceptance and rejection, discreet labels in Operations, and revision consistency across cards, graph, geography and objectives. It checked for runtime errors and HTTP requests. The shared preview relay timed out and managed Chrome blocked direct file navigation. Browser tests mounted the exported HTML in an empty Chromium page. Direct opening in an unmanaged browser remains unverified.

No screen-reader study, formal WCAG audit, cross-browser certification, production security testing or deployment was performed. Approval, permission presentation, evidence and collection states are local demonstrations. D1 selection is pending.

The expanded interview atlas passed the original 84 layout checks and added browser checks at 1920×1080, 2560×1440 and 390×844 for world-to-venue drill-down, explicit pinning, tilted buildings and overflow. Interaction checks exercised transit visibility, supplementary reference scope and navigation back to Strategy. No runtime errors or HTTP requests were observed. The rebuilt JavaScript bundle is approximately 1,059 kB before compression. The venue screenshot is in d0/captures/Interview-venue.png.

The direct-manipulation iteration passed the TypeScript build and all 84 workspace layout checks. Chromium additionally verified wheel zoom, drag transforms, right-click menu, mission filtering, marker drill-down, pinning, layer toggles and record navigation at 1920×1080, 2560×1440 and 390×844. Physical touch gestures remain unverified. The world and venue captures are in d0/captures. The updated build reported a size warning of approximately 1.11 MB before compression.

## Supplementary casebook acceptance

The six journeys in DESIGN-EXPLORATION.md ran in Chromium in each of three concepts at 1920×1080 and 2560×1440. Checks cover approval, rejection on a clean run, undo by a new revision, isolated scenario text, five consistent revision projections, shared contact readiness, travel confirmation gates, all four advisory windows, layer filtering, travel closure, retrospective observation, restricted-reference isolation, favorable mitigation and discreet display. The suite checked for page errors and remote requests. Eighteen casebook captures record Portfolio, proposed revision and travel assessment states at both desktop sizes. The earlier exploration regression suite also passed its 84 layout checks and map interaction checks.

Design observations from the walkthroughs: Command makes jurisdiction scope visible first but uses more space before the mission register. Workbench places the shared blocker beside both affected routes. Minimalism keeps the actionable parallel review alongside the end state. Regional overlays near the same gateway were difficult to distinguish with full names, so the map keys areas to lettered assessment rows. The temporal verdict and action are both available when an event is inspected.

These are design and automated-browser observations. Independent operator usability, real legal applicability, actual trip outcomes, backend permissions and production scheduling remain unverified. Imports use built-in synthetic samples; data resets on reload. Startup and repeatable test commands remain in the first section. The current build emits a bundle-size warning (about 1.14 MB JavaScript before compression).

Three-view studio: TypeScript build passed. Chromium checked the atlas, board and sequence at 1920×1080, 2560×1440 and 390×844. Tests exercised camera changes, the globe, contextual layer visibility, task/state creation, state moves via selector, prerequisite addition/removal, cycle rejection, blocked completion, shared state and discreet mode. No runtime errors or remote requests were observed. Captures are in d0/captures/studio-*.png. Drag-and-drop movement and physical touch hardware did not receive a separate acceptance test. The casebook and earlier design suites passed against the retained casebook artifact. No production engineering or deployment.

Full-window atlas: TypeScript build and Chromium studio checks passed at 1920×1080, 2560×1440 and 390×844. Measured the scene bounding box, checked inspector expansion/collapse and toggled solid surfaces. Captured both desktop inspector states. Automated tests and visual inspection do not constitute a contrast audit.

The London atlas tests verify the initial 2D projection, London marker drill-down, wheel zoom, keyboard reset, city shortcut, local relief and globe switching alongside mission filtering and task workflows. Browser checks use offline fixture content in Chromium; physical touch gestures were not independently verified. The added map artwork increases the standalone HTML to roughly 13 MB.

## Two-city vector renderer capability test

MapLibre GL JS 6.20.0 rendered London and Amsterdam from the same OpenFreeMap TileJSON endpoint and AEGIS style. Only the coordinates and city caption varied. Chromium used software WebGL. Country, metro and street-scale checkpoints (zoom 5, 11 and 16.6) produced rendered feature hits in both cities. An actual pointer click selected a source footprint in each flat map. The browser then rendered source-backed extrusions at 55° pitch and 28° bearing. The source reports render heights without measurement provenance. A synthetic task remained a local GeoJSON layer. Remote map requests contained only public tile identifiers and metadata paths; tile requests reveal the viewed area.

Direct Chromium HTTPS failed certificate-chain verification in this environment. The successful test used a Playwright request handler with the system TLS-verified curl client to deliver unmodified provider responses. Source loading, rendering and selection passed with this transport. End-user direct TLS, hardware GPU performance, offline tile distribution and production integration remain unverified. Repeat from d0 with node capability/run.mjs after npm ci; Chromium and curl are required. Results and screenshots are in d0/capability. D0 approval remains pending.

Integrated the vector renderer into the existing geospatial, task board and sequence prototype. The packaged HTML was served unchanged from a dedicated directory on the owner-only HTTP preview port. Chromium exercised that HTML with software WebGL, selected real London footprints by pointer and checked tilt, task workflows, privacy masking and network isolation. Direct physical GPU performance and user-device browser settings remain unverified.

Global coverage iteration: OpenFreeMap TileJSON supplies one worldwide source on demand. Footprints start at zoom 14; extrusions start at zoom 15.5 and require 3D mode, Buildings enabled and usable source heights. Offline London remains available in Layers; an amber dashed boundary marks its street-detail tiles. The private preview relays only allowlisted map assets through the system TLS client. The standalone HTML requests OpenFreeMap directly when global is selected. Tiles identify the viewed area; mission titles and task notes remain local.

Browser test (node global-test.mjs with preview-global.py running): Greenwich, Amsterdam and New York returned zero rendered volumes at zoom 12 and 15; at zoom 16 the checks returned 68, 201 and 860 positive-height rendered feature hits respectively. The source switch to the bundled London extract also passed. Counts are viewport-dependent. No device GPU benchmark or universal height-coverage claim.

UK travel exploration · integrated the D0 vector atlas with six historical itinerary branches. Production build and Edge travel checks passed. See ADR-001.md.
Project scope labels · npm.cmd --prefix d0 run build passed. The initial local Edge walkthrough reproduced a missed click on the UK badge at world zoom with Tower Bridge tracked. After assigning the country marker its own stacking priority, node smoke.cjs passed, including pointer clicks on the badge, its project menu and the Indonesia objective list.
Tracked marker collision · The offline build and node smoke.cjs passed. With Tower Bridge tracked at world zoom, the test checks the screen rectangles of both the UK badge and its expanded menu against the waypoint icon and title before clicking through to the project.
World-zoom decluttering · The offline build and local Edge walkthrough passed. The world-scale assertion checks all waypoint and POI glyphs for empty render bounds and confirms Tower Bridge is listed on the UK badge and in its menu. The local fixture screenshot is previews/uk-country-tracked.png.
Country badge totals · The offline build and local browser walkthrough passed. Indonesia shows two missions and four objectives under a narrower mission filter. The UK screenshot shows six missions, thirty objectives and the tracked Tower Bridge entry.
Integrated objective card · npm.cmd --prefix d0 run build and node task-card-test.cjs passed. Verified atlas-to-board identity, persistence after reload, local file attachment, related document, dependency cycle rejection and mission navigation.
Live card layout parity · restored the approved property grid, subtask columns, linked material control and discussion layout. Built offline and captured the integrated Tower Bridge card during the passing task-card-test.cjs run.
Sequence displays unresolved prerequisite arrows in red and satisfied arrows in teal. The build and Edge integration test verified the blocking edge and its keyboard focus explanation.
