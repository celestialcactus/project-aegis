# AEGIS · D0 design review

The decision for D1 is which question should lead the portfolio. All three concepts use the same invented harbor mission, evidence excerpts, alternative pathways and pending review. Switching concepts preserves the decision so the operator can compare the same revision across views. Reloading restarts the fixture.

| Concept | Opening question | Design choice | Tradeoff |
|---|---|---|---|
| Strategic Command | Which jurisdictions have relevant evidence? | A contour atlas uses area fills for jurisdiction bounds. The review sits beside the map. | Coverage is easy to locate. A large map gives limited evidence considerable visual weight. |
| Intelligence Workbench | What prevents each pathway from succeeding? | The goal branches into two alternative pathways. Each lists its required conditions, including a shared manifest. | Repetition makes each pathway readable alone, but shared dependencies take more room. |
| Strategic Minimalism | What can the operator verify next? | One objective and its completion criterion lead a light reading surface. Evidence opens on demand. | The first decision is legible at a glance. Geographic and structural context require navigation. |

## Recommendation for approval

Lead with the Minimalism objective and criterion. In the harbor fixture, those two lines explain exactly what evidence would resolve the next decision. Use the Workbench dependency view inside mission detail to explain why a completed manifest still leaves one pathway unknown and the other blocked. Keep Command's atlas in Geography and open it from a jurisdiction affected by a proposal. This hybrid is a recommendation for D1. The three independent concepts remain available for selection.

## Identity and component inventory

The folded A mark echoes the two branches of a pathway. A spaced serif wordmark pairs with local system typefaces, monospace revision identifiers and thin cartographic lines. An amber review label asks for attention without implying a verified danger. Text identifies unresolved and satisfied states. No animation or remote fonts are required.

| Reusable element | Interaction contract |
|---|---|
| Workspace shell and concept selector | Shared revision and scenario context above each workspace. Selected navigation exposes aria-current. |
| Mission card and objective rows | Counts and criteria derive from the displayed revision or explicitly labeled scenario. Select an objective for evidence. |
| Pathway tree and table | Read ANY at mission level and ALL at pathway level. Buttons inspect entities. The table serializes the groups. |
| Jurisdiction atlas | Local fictional polygons, Mercator projection and jurisdiction-level labels. Three layers toggle independently. Expired advisories drop from the next window. |
| Review card and revision preview | Inspect the excerpt, then approve or reject. Only baseline review changes the approved fixture. |
| Evidence dialog | A native modal supports focus containment, a Close control and Escape. |
| Restricted reference and discreet display | A status-only reference contains no linked case records. Discreet mode masks entity and region names for display. |
| Collection state selector | Demonstrates loading, empty and failed source coverage locally. |

The CSS custom properties in d0/style.css are the D0 tokens. Command uses #111b19 ground, #192522 panels and #bbd6ad accent. Workbench uses #141a24, #1b2433 and #b6cbea. Minimalism uses #f1f1e9, #fafaf4 and #395b44. Surface, border, text, secondary text and focus/accent roles switch together. Serif display type leads Command and Minimalism. Workbench uses a compact sans heading. The narrow layout stacks the atlas, decision and mission cards.

## Review walk-through

1. Open AEGIS-D0.html and switch concepts using the header.
2. In Strategy, preview the scenario and inspect the reserve capacity objective. Return to baseline to see the objective disappear.
3. In Intelligence, inspect the supporting excerpt and approve the revision. Check the objective count in Portfolio, the outer pathway in Strategy, East Shelf in Geography and the new row in Operations. The permit is still unsatisfied.
4. Reload to try rejection from the original baseline.

## Expanded geography and dashboard composition

An interview gives each workspace a different question about the same activity. Operations owns the scheduled task and venue. Strategy owns the unresolved reception condition. Intelligence owns a synthetic district transit bulletin, including its unknown end time. Geography presents those records together at an appropriate scale. Its source buttons take the reader back to the owning workspace. The city index uses public-domain Natural Earth 1:110m land geometry. Boston is a real city anchor. The district, address, venue, transit and building heights are invented.

For Strategic Command, lead with the global city index, allow selection of a locale, then keep a layer legend and source inspector beside the map. For Intelligence Workbench, lead with the source or condition and open its geographic extent on demand. For Strategic Minimalism, put the time, venue and unresolved condition on the task card and expose the local map only when requested. The prototype shares the interview atlas across the concepts. The full redesign of their landing compositions remains a D1 choice.

World, City and Venue are discrete scales. Pinning the fixture is an explicit operator action. The pin lasts for the session. Venue supports plan and axonometric views. A building's invented shape is contextual illustration. The transit layer depicts a line, with no inferred personal route. District evidence retains its original precision at every scale.

### Proposed AEGIS–Nemesis boundary for D1

AEGIS owns operator-selected task places, public contextual layers, mission dependencies and approved revisions. Nemesis would own casework, access decisions and evidence in its separate workspace. The exchange should answer a narrow mission question. A proposed future package could carry an opaque reference, approved summary, issuing workspace, review date, expiry and an explicitly permitted geographic extent. Displaying a package and adopting a change to mission strategy require separate decisions.

Show a package with no authorized geometry in the records panel. An authorized jurisdiction-wide summary could shade that jurisdiction. Zooming to a building must preserve the summary's precision. Keep underlying case files, subject identities and private locations inside Nemesis. Define revocation, expiry, reauthorization and stale-copy handling before authorizing any integration. D0 provides one locally authored status-only reference, off by default. It has no coordinates or effect on interview readiness.

## Direct manipulation atlas · current iteration

Geography now opens on a single global task map in all three concepts. Drag and wheel or pinch operate a continuous camera. Select a task marker to center it. Boston reveals its illustrative district at closer scales, with optional tilted buildings at venue scale. The synthetic Harbor planning tasks use Rotterdam and Singapore as city anchors. Their actual mission jurisdiction geometry remains in the separate harbor schematic.

Right-click the map to open its contextual layer panel. The Layers control and Shift+F10 offer the same panel. Mission scope intersects layer visibility across map markers and the record selector. Changing scope clears the selected record and retains the camera for geographic comparison. Supplementary status appears only in the all-missions record list when enabled. Keyboard users can pan with arrow keys, zoom with plus/minus, and fit the world with Home.

## Mission casebook · current approval candidate

The default opening now compares three ways into the same synthetic planning problem. Command pairs jurisdiction coverage with the shared blocker. Workbench puts the alternative US branches and their shared prerequisite beside the mission card. Minimalism gives the next decision and parallel residence-status review the first screen. Select Concept to compare them without resetting the review state. Earlier explorations retains the previous pan-and-zoom and venue studies.

### Walk-through for approval

1. From Portfolio open Explore pathways. The unresolved legal-effect prerequisite blocks both US alternatives. UK residence continuity can be reviewed in parallel. Select either pathway for its conjunctive requirements and linked objectives. Model residency loss and discard the scenario to return to the baseline.
2. Import HND–001 in Intelligence. Inspect the proposed threat, dependency, broadened objective, new objectives and geographic contingency. Approval updates the research plan. Check R002 in Portfolio, Mission, Geography, Operations and History. Undo in History appends R003. Reload and reject to compare with R001.
3. Open travel atlas and import the sample itinerary. Compare the source with the extracted windows and confirm the regional matches while retaining an unknown date. Inspect each advisory, change the timeline filter, toggle layers and accept a travel assessment. Close the trip, then record a sample after-action observation. The illustrated collection schedule stops on closure.
4. Record a synthetic backup test in reunification Operations. Open UK travel or Communications to see the shared result. Other readiness conditions remain unverified.
5. Open the restricted reference from Portfolio and return to Operations. Only the dedicated reference view exposes its sanitized status. There is no case corpus or retrieval integration.
6. After deciding the research handoff, accept the verified advice-channel mitigation. Check History for its source-of-change entry and Operations for the remaining uncertainty. Toggle Discreet to replace mission content with a masked surface.

### Design decisions for review

The casebook treats an unresolved condition, an actionable inquiry and a verified mitigation as different objects. Approval can increase the work in the plan even while improving understanding. The jurisdiction index uses schematic extents and attaches the recognition question to durable marital security. The travel timeline combines broad geographic applicability with validity windows. Source checks, consent and individual eligibility remain outside the scope of a local design demonstration.

The next D1 choice is whether the blocker-and-parallel-work pair should lead the portfolio, or whether operators need the map or branch structure first. The three home compositions expose that tradeoff using identical records.

## Current direction · atlas, board and sequence

The opening view is an orthographically projected 3D UK district. The synthetic river, transit corridors and extruded blocks give depth and local context without implying a private itinerary. Drag pans the district, shift-drag adjusts yaw and pitch, and the wheel zooms. The world atlas rotates a sphere using offline Natural Earth coastlines and groups tasks by jurisdiction. Only tasks with a synthetic district placement appear on buildings. Right-click or Layers opens display controls.

Three persistent workspace tabs share one task collection, mission filter, selection and inspector. Board columns are operator-defined workflow states. Add a state, create a task and move it by dragging or using the state selector. Sequence lays out prerequisites from left to right with directed links and parallel branches. Add or remove a predecessor in the inspector. All linked predecessors must be complete before a task can move to Done. The draft blocks cycles. Workflow labels and prerequisite readiness are shown separately.

Earlier casebook journeys remain available in d0/AEGIS-casebook.html. The new three-view prototype is the default d0/AEGIS-D0.html. Edits last until reload. D1 selection remains pending.

## Full-window atlas surface study

The scene fills the viewport underneath floating controls. Navigation, layer controls and camera hints use a 68% dark tint; the reading panel uses 83% and a 10px backdrop blur. The inspector can collapse, and selecting a map task opens it again. On small screens it opens as a scrollable bottom sheet. Layers includes a Solid panels switch; the initial setting respects a reduced-transparency preference.

The world atlas includes four synthetic bulletins filtered by mission. Each links to an affected task and explains the mission goal and decision at stake. Review marks last for the session.

The atlas opens on the world globe. The dimension switch uses Equal Earth for a flat world overview and orthographic projection for the globe. At district scale it switches between a top-down plan and extruded synthetic buildings. The production mapping decision remains open: validate licensed road and building geometry, height availability, attribution and task coordinate precision in one UK extract before choosing a tile service.

## London flat-map study

The default is now a north-up Web Mercator street map. Wheel, double-click and touch zoom share one continuous camera; the London marker advances toward the city, the City of London shortcut centers the Square Mile, and Home returns to world scale. The offline package uses 70 source tiles: a global overview and successively more detailed UK, southeast England and central London extracts. Away from these extracts the camera enlarges the available overview. The local relief illustration uses tile-provider render heights; those heights can be estimates.

Cartographic source: © OpenStreetMap contributors, Open Database License 1.0 (https://www.openstreetmap.org/copyright). OpenFreeMap tiles using the OpenMapTiles schema, snapshot 20261122_124456_pt, https://tiles.openfreemap.org/planet/20261122_124456_pt/{z}/{x}/{y}.pbf. Locally styled offline artwork is bundled in d0/london-tiles.json. Keys are zoom-column-row. cartography/decode.mjs and cartography/render.py document the rendering process. Mission records remain synthetic. No runtime tile requests, location permission or account are needed.

## AEGIS cartographic style

The London study now uses the graphite, teal and amber palette of the earlier district model. Colour is assigned to source layers before rasterization: deep blue water, muted green parks, slate building footprints, pale roof planes and amber major roads. Labels use a dark halo and wider collision spacing. At world scale, fewer place labels and a light latitude/longitude grid support orientation. The same source extent and Web Mercator camera support both the new styling and the existing mission overlays.

## MapLibre prototype · current validation build

The primary atlas now uses MapLibre GL JS 6.20.0 for flat cartography, interactive camera tilt and building selection. The downloadable HTML embeds the renderer, worker, font ranges and selected compressed vector layers from the pinned OpenFreeMap snapshot. A local protocol supplies the original vector layer bytes to MapLibre. Separate zoom-level sources provide a world overview and bounded UK/London extracts. The source bounds limit detailed coverage; panning beyond the extract does not request live provider data. Mission task markers are local GeoJSON jurisdiction anchors.

Choose City of London, select a footprint, and switch to 3D. The readout gives the provider render height where available; measurement provenance is unknown. The layer menu toggles building footprints/volumes, transport lines and task markers. The HTML requires a browser with WebGL support.
