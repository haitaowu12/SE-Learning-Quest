# SE Learning Quest

**Start with [The Ninth Light](docs/NIGHT.md) at `#night`.** Eight names appeared on the ferry log. Four people were still on the pier. As Iona Vale, reconstruct the rehearsal, pilot a recovery submarine, restore radio coverage, dispatch the last trains and decide when Kit can light the island lamp. Replay a decision and compare two crossings in the keeper’s log.

The root or `#games` offers the story and eight free-play destinations. Choose a solo exercise or a group session. Skyline and Deep Signal show completed missions on the catalogue.

[**Skyline**](docs/SKYLINE.md) gives you 16 missions around one bay. Design a crossing, draw a transport network, dispatch trains and accept an end-to-end service. [**Deep Signal**](docs/DEEP-SIGNAL.md) puts you in charge of an underwater vehicle. Six contracts take you from a missing signal to an executable model and a negotiated design change.

## Choose an exercise

| When the question is… | Open | Try this |
| --- | --- | --- |
| Can both services run on time and still fail people? | [Asterfall Quay](docs/SKYLINE.md) · `#skyline/quay` | Run the published timetable before touching the controls. |
| Will a connected map keep working when a link closes? | [Sound Lines](docs/SKYLINE-NETWORK.md) · `#skyline/network` | Build a loop, remove a line and inspect the last arrival. |
| Can a good total hide a platform left behind? | [Bridge Control](docs/SKYLINE-CONTROL.md) · `#skyline/control` | Rewind a shift and change who boards first. |
| Who owns the eight seconds between two passing tests? | [Through Ticket](docs/SKYLINE-FINALE.md) · `#skyline/finale` | Freeze the journey at sailing and inspect each pair. |
| What event would prove the crew recovered the pod? | [Deep Signal](docs/DEEP-SIGNAL.md) · `#mbse` | Change the recorder input and follow its requirement to the hardware. |
| Does a reply prove uninterrupted reception? | [Breakwater](docs/BREAKWATER.md) · `#breakwater` | Open Chart room and compare the same crossing under two requirements. |
| Did anyone act on the warning? | [Illustrated Asterfall](docs/ILLUSTRATED_CAMPAIGN.md) · `#adventure` | Find the evidence in the lantern house. Take a working day design into the night shift. |
| Who still misses the meeting when the average passes? | [Coffee Lab](docs/LEGACY_EPISODES.md) · `#coffee` | Speed up the brewer, then change the refill arrangement. |
| Which decision changes the launch recommendation? | [Harbour Line](docs/LEGACY_EPISODES.md) · `#harbour` | Use **What if** to examine another decision from the same starting measures. |
| How do early choices affect later operations? | [Classic RPG](docs/RPG_CURRICULUM.md) · `#classic` | Follow one expedition from need through retirement. |
| What should two teams tell each other? | [Signal Floor](leadership/README.md) · `./signal-floor/` | Give the rooms different information and compare what got through. |

The route names refer to this version. Published hosts have their own release cycle. See the [design review](docs/FIELD_REVIEW.md) for the problems behind each change.

## Breakwater and Signal Floor

[**Breakwater**](docs/BREAKWATER.md) is a three-watch harbour game. Pilot a rescue cutter, lay or recover radio buoys, and route a warning past rocky islands to a moving ferry. The night watch adds a crew working away from the receiver. Use the arrow keys or WASD to steer, or click or tap open water. Space handles a buoy, H sounds the horn, and P pauses. Completed watches unlock the next crossing and can be replayed from the title screen.

Use **All games** to return to the catalogue.

At the end of each watch, a timed log shows how far the warning travelled and when the crew acted. After the night watch, a floodgate drill gives you a different system to test. Choose whom to alert and where to measure the result, then decide what your recording establishes. [Breakwater learning guide](docs/BREAKWATER.md).

[**Signal Floor**](leadership/README.md) is a separate multiplayer leadership game for 3–18 people. The group has one assignment, a changing checkerboard, and two rooms with different information. Players decide what to report, which instructions to pass on, and who should choose the next move. Choose a human coordinator or an automatic narrator, with opening lineups for groups of four, six, and ten. Everyone returns to a common room to compare experiences and take away their shared notes. [Host a session](leadership/README.md).

## Asterfall: The Last Relay

A browser RPG about rebuilding a world by understanding its connections. Play as **Iona Vale**, a keeper in training whose mentor disappears after the storm-warning relays fall silent. Cross six floating-island regions, assemble a travelling crew, expose an exclusion hidden inside a successful-looking network, and decide what the next generation will inherit.

Part of **SE Learning Quest**. Coffee Lab and Harbour Line open from **Free play**.

The [illustrated RPG](docs/ILLUSTRATED_CAMPAIGN.md) is a complete **seven-chapter, 25-scene** journey starting at **`#adventure`**. Investigate objects with Iona and Pip, arrange a hearing, compare archive records, connect interface tiles, order a build, run warning exercises, hand over Sera’s watch, repair the service, include a new shelter, and leave the next keeper a support and retirement plan. Choices affect the exercised route, recurring resources and final charter.

**Sail to Stormglass** at the end of [The Green Tally](docs/DISPATCH_ARCHIVE.md) continues into chapters four to seven at **`#adventure/voyage`**. Completed earlier saves can continue or be imported. The [opening guide](docs/ILLUSTRATED_RPG.md) and [Brass Quarter guide](docs/BRASS_QUARTER.md) describe the first two chapters. **Classic is the original 24-quest campaign**, preserved at `#classic` with its existing progression and saves.

## Classic campaign

The complete Classic campaign has **24 connected quests**, **55 authored dialogue decisions** (48 regular and 7 conditional), **165 choices**, **19 workbench puzzles**, 24 evidence artifacts, 24 keepsakes, eight badges, five trainable skills, and three ending families. Earlier choices change later conversations and recovery challenges. The final support and governance decisions also change the epilogue.

You investigate a warning failure, listen to excluded communities, negotiate with a maker, define a testable promise, design interfaces, compare alternatives, integrate and prove the relay, bring it into service, validate its usefulness, operate and repair it, manage a changed mission, and retire the old core. Mistakes expose gaps; they do not consume lives or permanently block the story. Puzzles use evidence selection, matching, sequencing and weighted trade studies.

The field journal unlocks original explanations and your own decision/evidence history. XP, levels, skills and rewards derive from that history. Character backgrounds grant one starting skill point; training grants additional field insights without locking essential help behind progression.

## Play locally

Use **Node.js 22.18 or newer within Node 22**, or a supported newer LTS, and npm. Node 22.18 is the tested baseline; older Node 20 releases are not supported by this build/toolchain.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The default route opens the catalogue. Append `#skyline` for the chapter selector or `#mbse` for the underwater expedition. Earlier bookmarks such as `#episodes`, `#asterfall` and `#adventure/voyage` still work.

For the production build under a GitHub Pages-style project path:

```sh
npm run build
npm run preview:pages
```

Open `http://127.0.0.1:4173/SE-Learning-Quest/`. The preview also serves `/renamed-project/` and `/` to exercise relative asset paths. `npm run preview` remains available for a standard Vite preview. The preview server is a development utility; Breakwater and Asterfall run from the static files in `dist/`. The Signal Floor client uses its hosted room service.

## Saves and controls

In Classic, progress saves in browser storage scoped to this game and the hosting path. The previous episodes have separate storage. Clearing browser data removes that local copy; **Settings → Export expedition** creates a portable JSON backup. Import validates the complete history before asking to replace the current expedition. Unsupported versions and corrupted data are preserved for recovery rather than silently overwritten. A changed save in another tab pauses automatic saving until you choose how to reconcile it.

Use Tab and Shift+Tab to move between controls, Enter or Space to activate them, and the labelled move buttons to order a workbench sequence. The skip link goes to the adventure. Settings offer 100–200% text size, increased contrast and reduced decorative motion; the operating system’s reduced-motion preference is respected. All challenges are untimed. These text-size and contrast controls describe Classic. The illustrated story provides **Larger text** and **Reduce motion** in **Save & settings**, with native buttons for every activity. Its continuation export embeds the original three chapter histories and all subsequent actions. A blocked-storage journey survives hash navigation in the current tab; export before reloading or closing that tab.

## GitHub Pages

The GitHub Pages workflow validates unit/content tests and browser acceptance across Chromium, Firefox and WebKit. Pull requests, pushes to `main`, and ordinary manual runs validate without deploying to Pages. The separate Firebase workflow can publish successful main builds. Code integration does not establish human usability acceptance or authorize publication.

After an explicit publication decision, run the workflow manually on `main`, select `publish`, and provide the accepted full commit SHA as `approved_sha`. The workflow refuses a missing or mismatched identity and still requires all validation jobs. The existing **Settings → Pages → GitHub Actions** setup and environment protections remain unchanged. Vite uses `base: './'`; no repository name is embedded in runtime asset URLs. See [deployment](docs/DEPLOYMENT.md) for the publishing path and evidence boundaries.

## Educational scope

The Classic campaign maps **all 30 ISO/IEC/IEEE 15288:2023 lifecycle process areas** and **18 supporting systems-engineering concepts** to original scenarios, choices, feedback and unlocked field notes. [The curriculum map](docs/RPG_CURRICULUM.md) links those identifiers to the actual quest objectives, mechanics, decisions and recurring artifacts.

This is a playable introduction to lifecycle thinking, **not the complete ISO standard, the full INCOSE Handbook, or a certification assessment**. No licensed passages were copied into the game. Public process/topic descriptions do not establish exhaustive coverage of every normative task, outcome, handbook method or application-specific chapter. [Source provenance and limits](docs/RPG_SOURCES.md) distinguish what the original campaign teaches from what requires access to the licensed publications and further subject-matter validation.

## Repository guide

| Area | Contents |
| --- | --- |
| `src/catalogue/` | Game selection, poster art and progress |
| `src/skyline/` | Interchange, network design, dispatch and integrated acceptance |
| `src/mbse/` | Executable Manta model, connections, behaviour, evidence and negotiation |
| `src/breakwater/` | Harbour physics, 3D and 2D views, six-second practice trials |
| `src/rpg/quests-one.ts`, `quests-two.ts` | Campaign story, decisions, puzzles, feedback and rewards |
| `src/rpg/types.ts`, `campaign.ts` | Typed content contracts and campaign assembly |
| `src/rpg/engine.ts` | Deterministic transitions, conditions, derived progression and endings |
| `src/rpg/persistence.ts` | Strict import schema, replay validation and storage conflict handling |
| `src/rpg/curriculum.ts`, `validation.ts` | Original field guide, process/topic map and integrity checks |
| `src/rpg/App.tsx`, `rpg.css`, `world.ts` | DOM interface, original SVG world, character presentation and responsive styles |
| `src/AppRouter.tsx`, `src/app/LegacyApp.tsx` | Hash entry routing and deferred loading of existing episodes |
| `src/adventure/voyage/` | Illustrated chapters four to seven: authored cases, replayed state, graphical workbenches, journal and recovery |
| `tests/`, `tests/e2e/` | Engine, persistence, content and production browser acceptance |
| `scripts/` | Production preview and generated curriculum documentation |

See [architecture](docs/ARCHITECTURE.md), [content authoring](docs/CONTENT_MODEL.md), [contributing](CONTRIBUTING.md), [earlier episodes](docs/LEGACY_EPISODES.md) and [publishing](docs/DEPLOYMENT.md).

## License

MIT for this project’s code and original content. Referenced standards and publications remain the property of their respective rights holders; this repository does not grant access to or reproduce their licensed contents.

Built by [Tony Wu](https://tony-wu-home.web.app/) · [More projects](https://tony-wu-home.web.app/#work).

## Firebase Hosting

[Open the published project](https://asterfall.web.app/). Firebase Hosting is the primary destination for future releases. Run `npm test`, `npm run check`, the existing browser acceptance checks and `npm run build`; publish `dist/`. Keep Vite’s relative asset base.

```sh
firebase deploy --only hosting --project tony-wu-projects
```

The repository configuration selects the site and public output directory. Hosting uses the no-cost Spark plan. The `Firebase Hosting` workflow publishes successful `main` builds once its Google federation connection is configured. Existing hosts remain available.

### Automatic Firebase publication

`.github/workflows/firebase-hosting.yml` runs the project checks and packages its public output on pull requests and pushes to `main`. Only a successful `main` build publishes to Firebase. Deployment uses the checked artifact, skips superseded commits and keeps the current live release when checks fail.

The one-time Google connection requires the repository variables `FIREBASE_WORKLOAD_IDENTITY_PROVIDER` and `FIREBASE_DEPLOY_SERVICE_ACCOUNT`. Authentication uses short-lived GitHub identity tokens. A manual run from `main` can retry publication after a connection failure. Find the build and deployment result under **Actions → Firebase Hosting**.
