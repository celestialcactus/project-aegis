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

UK travel exploration · integrated the D0 vector atlas with six historical itinerary branches. Production build and Edge travel checks passed. See [ADR-001](docs/decisions/ADR-001.md).
Project scope labels · npm.cmd --prefix d0 run build passed. The initial local Edge walkthrough reproduced a missed click on the UK badge at world zoom with Tower Bridge tracked. After assigning the country marker its own stacking priority, node smoke.cjs passed, including pointer clicks on the badge, its project menu and the Indonesia objective list.
Tracked marker collision · The offline build and node smoke.cjs passed. With Tower Bridge tracked at world zoom, the test checks the screen rectangles of both the UK badge and its expanded menu against the waypoint icon and title before clicking through to the project.
World-zoom decluttering · The offline build and local Edge walkthrough passed. The world-scale assertion checks all waypoint and POI glyphs for empty render bounds and confirms Tower Bridge is listed on the UK badge and in its menu. The local fixture screenshot is previews/uk-country-tracked.png.
Country badge totals · The offline build and local browser walkthrough passed. Indonesia shows two missions and four objectives under a narrower mission filter. The UK screenshot shows six missions, thirty objectives and the tracked Tower Bridge entry.
Integrated objective card · npm.cmd --prefix d0 run build and node task-card-test.cjs passed. Verified atlas-to-board identity, persistence after reload, local file attachment, related document, dependency cycle rejection and mission navigation.
Live card layout parity · restored the approved property grid, subtask columns, linked material control and discussion layout. Built offline and captured the integrated Tower Bridge card during the passing task-card-test.cjs run.
Sequence displays unresolved prerequisite arrows in red and satisfied arrows in teal. The build and Edge integration test verified the blocking edge and its keyboard focus explanation.

## Map intelligence review

Created codex/map-intelligence from develop. Prepared three static design boards and proposed ADR-004. Removed the preliminary component and restored the bundled application and stylesheet after the operator requested the design gate. Live collection and review behavior remain proposed.
Headless Edge rendered all three boards at 390, 1920 and 2560 CSS pixels without horizontal page overflow. Captured previews/map-intelligence-atlas.png. Git verified the feature branch and develop shared a starting commit. No application behavior is under test in this review.
Revised the static boards against Studio, CountryMarkers, NewsFeed and ADR-003. Checked public news and institutional or counsel sources for each historical entry. Edge verified below-map feed placement, internal links and page width at 390, 1920 and 2560 pixels. Refreshed and visually inspected the atlas screenshot. Design approval remains pending.
Integrated the approved D0 feed into the existing atlas and rebuilt the root index.html with npm.cmd --prefix d0 run build. Headless Edge passed the country badges and POI event, feed selection, source links, pathway, shared card, discreet mode and 390px layout checks. Captured previews/integrated-map-intelligence.png from the actual app. node task-card-test.cjs passed. node smoke.cjs stopped at line 64 expecting the older .objective-popup h3 after a waypoint click. The shared task dialog opened with Tower Bridge, consistent with ADR-003. The remaining legacy smoke steps were not verified in that run.
University geotags: verified the supplied WHYY article, rebuilt index.html and tested all three campus markers against their feed entries in Edge. The Princeton entry links the release order report and earlier adviser-sourced account. Captured previews/university-event-geotags.png.
Split badge menus in the integrated D0 atlas. The build passed. Edge verified US objectives, one urgent event, three review events, Escape returning focus from a list item, and opening the Princeton story.
Badge dropdown scrolling: rebuilt the standalone atlas and verified in Edge that wheel input scrolls the US event list in both directions, keeps zoom stable at both list boundaries, and zooms again over the map.
Created a standalone Princeton approval mockup using the existing atlas screenshot and captured shared task-card markup. Edge verified simulated approval with and without a Discussion receipt, the task link back to the review and the mobile page width. No live approval, agent execution or corpus writes were implemented.
Reframed the standalone Princeton approval study around goal relevance and gap discovery. Refreshed the review screenshot and verified all four combinations of pathway watch and Discussion receipt in Edge. The main app and production agents were outside this mockup iteration.
Integrated the Princeton approval review, approved corpus inspector, shared task-card event link, optional watch and operator Discussion receipt. npm.cmd --prefix d0 run build passed. Edge verified cancellation, all four optional combinations, card-to-record navigation, source references and persistence after reload. Captured previews/integrated-princeton-review.png.

## 2026-12-04 · Map intelligence and Princeton approval paused

Work remains uncommitted on `codex/map-intelligence`. The operator wants to fix other components before checkpointing. Resume this component when requested. [ADR-004](docs/decisions/ADR-004.md) contains the design rationale and proposed agent architecture.

**Implemented in D0.** The scoped feed sits beneath the existing atlas. Country badges separate objectives, urgent events and review events. The three university reports have public campus geotags, source attribution and links to the U.S. skilled-worker pathway. The Princeton review explains a possible pathway interruption and previews each change. Approval saves one browser-local event revision with a task link, an optional pathway watch and an optional Discussion receipt. The feed and shared task card open the same record. Collection and agent inference remain simulated.

**Verification to carry forward.** The build and focused Edge approval checks passed, including cancellation, all four watch/receipt choices, task-card navigation and reload persistence. Earlier badge and map checks covered scroll containment and campus selection. The legacy smoke run stopped at `smoke.cjs:64` on its old waypoint-popup selector. The rest of that run remains unverified.

**Open questions for a later iteration**

- What evidence and authorized project context should an agent show when it infers pathway relevance or identifies a blind spot? When should it suggest updating an existing watch instead of creating one?
- Where should an operator review active pathway watches, and how should later evidence change urgency, prompt review or retire a watch?
- How should corrections, rejection, deferral and rollback work after the first approval? How should a task link and its Discussion receipt expose the original and superseding revisions?
- Which approved claims, relations and comments belong in an agent’s context package for a given question? How should access, provenance and uncertainty travel with it across projects?
- What should generalize beyond the Princeton fixture before choosing collection cadence, source providers or a persistent backend?
Atlas layout and mission filtering: rebuilt index.html and checked the integrated app in Edge at 1600×1000, 1024×768 and 390×844. Measured the objective panel against the feed, heading, layers button, map controls and attribution with event details open and the feed collapsed. Selecting the Indonesia marriage mission kept the atlas visible with one country badge and two objectives; selecting US employer sponsorship showed four events.
Pre-checkpoint fix: removed the nested Objectives directory scrollbar. The standalone build passed, and Edge verified exactly one working scroll container in the panel at 1600×900 and 390×844.

## Workspace cleanup on develop baseline b3e33f6

Grouped the active React source under d0/src and moved architecture decision records into docs/decisions. Extracted workspace navigation, mission scope and their presentation controls. Kept the replay schema, IndexedDB stores, existing map hash and root offline demo. The README gives development, build and browser-test commands. The active npm test command covers workspace navigation and task cards; the earlier design-study suite remains available as test:legacy.

Validation used Node 22.19.0 and local Edge. The TypeScript/Vite/standalone build passed. The workspace regression passed on the offline file with HTTP requests blocked and on a loopback Vite server. The existing task-card regression passed. The historical walkthroughs and live cloud integrations were outside this pass.
