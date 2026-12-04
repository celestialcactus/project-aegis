# AEGIS

AEGIS is a local mission-planning prototype. The atlas connects projects, pathways, objectives and attributed events. You can filter a mission, inspect a report, review a proposed change and follow the approved record into a task card.

## Try the offline demo

Open the repository-root [index.html](index.html) from a local checkout in a WebGL-capable browser. The single file includes the compiled application and bundled map assets. In **Geospatial**, select **Reunification → US skilled-worker visa**, then open the Princeton report in the events feed. Approvals and edits persist in that browser profile. The demo includes fixed public reporting and illustrative assessments. Collection, agent inference, account management and multi-device sync are future work.

## Develop and test

Use Node.js 22.12 or newer in the Node 22 line and npm. From the repository root:

```sh
npm --prefix d0 ci
npm --prefix d0 run dev
```

Open the local address printed by Vite. Edit the React and TypeScript under [d0/src](d0/src). To type-check, rebuild the root offline file and run the active regression tests:

```sh
npm --prefix d0 run build
npm --prefix d0 test
```

The active browser checks use Microsoft Edge. The workspace check also accepts a Chromium executable through `CHROMIUM_PATH`. With the dev server running, set `AEGIS_TEST_URL` to its local address and run `npm --prefix d0 run test:workspace` to exercise the same navigation flow there. Use the same browser profile and entry point when revisiting saved work; the development server and the offline file have separate storage contexts.

## Where to make a change

| Change | Start here |
|---|---|
| Switch workspaces or open the board from a project overview card | [Workspace navigation](d0/src/workspace/navigation.ts) |
| Change how project, pathway or mission selectors filter tasks, places and events | [Mission scope](d0/src/workspace/missionScope.ts) |
| Change the visible nav buttons or dropdowns | [Workspace controls](d0/src/workspace/WorkspaceControls.tsx) |
| Trace the active app from startup to its workspaces | [React entry](d0/src/main.tsx) → [Studio](d0/src/workspace/Studio.tsx) |
| Change map rendering, badges, place inspection or routes | [Atlas components](d0/src/atlas) |
| Change the shared task card or the event approval flow | [Tasks](d0/src/tasks) · [Intelligence](d0/src/intelligence) |
| Change seed projects or compatibility with saved demo records | [Project model](d0/projects.js) · [Local replay](d0/travel.js) |
| Reproduce a scope or navigation regression | [Workspace browser test](d0/tests/workspace.mjs) |

The [d0 package](d0) contains the build configuration, shared styles, fixture data, cartography tools and earlier design experiments. [Previews](previews) contains walkthrough images and standalone design studies. [offline.mjs](d0/offline.mjs) writes the generated root demo. Preserve its file path when rebuilding so existing local bookmarks keep working.

## Design and engineering decisions

This repository is in the D0 design phase. The [product specification](SPEC.md), [design brief](DESIGN-EXPLORATION-BRIEF.md) and [security requirements](SECURITY.md) define the current scope. The [architecture](ARCHITECTURE.md) describes a proposed production system. See the [decision records](docs/decisions) for the rationale behind the prototype, the [stack review](docs/decisions/ADR-005.md) for proposed integration boundaries, and the [progress log](PROGRESS.md) for completed checks and known limitations.
