# Asterfall — complete illustrated campaign

The illustrated story contains **seven chapters and 25 scenes**, beginning at `#adventure`. The first three chapters retain their routes and separate saves. **Sail to Stormglass** in the archive opens the four-chapter continuation at `#adventure/voyage`. Classic remains a separate 24-quest campaign at `#classic`.

## Journey and activities

| Chapter | Scenes | Player activity |
| --- | --- | --- |
| The Missing Keeper | 3 | Inspect the house, observe the crew, rehearse a warning and match evidence to claims. |
| The Missing Address | 3 | Bring people or their accounts to a hearing, arrange relief and agree a warning target. |
| The Green Tally | 3 | Compare inhabitants, recipients and receipt records, then propose a current address list. |
| Stormglass | 4 | Apply new change authority, compare supported routes, connect interfaces and order the build. |
| The watch returns | 4 | Test the receiver, observe local warnings, accept service and hand over Sera’s duty. |
| A changing shore | 4 | Diagnose a fault, maintain coverage, plan repair, add a shelter and exercise five-quay service. |
| The next keeper | 4 | Fund recurring duties, assign governance and support, retire the old core and record a future review. |

The continuation uses graphical choices, route cards, a connector tray and sockets, movable dependency cards, exercise controls with observation rows, and duty-token allocation. Every action has a native button. Source facts sit beside the desktop board and precede it on small screens. **Review with…** identifies an open condition from those facts. **Record & continue** commits the step and carries its evidence forward. Unrecorded choices can be revised without losing lives.

## The warning path

The tower reports success, yet a flooded ferry returns. At the lantern house, press the lamp and Sera’s crystal in either order. At Lower Quay, consult Mara, watch the crew and ring the bell. The marked objects and their labels form the same keyboard, touch and pointer controls. The signal display asks three questions each time the crew rehearses.

1. Did the station receive the message?
2. Did the crew notice the warning?
3. Did they hold the ferry?

A receiver can light up while a bell goes unheard. A visible signal can still leave the ferry loading if the crew expects another order. Change one choice at a time to isolate the cause. After the crew holds the ferry, use **Open day ledger** to match evidence to claims or **Try the night shift** to challenge that design.

### Optional night practice

Both designs encounter the same change of shift. A delivery blocks a sightline and the day lookout leaves. **Move crates** and **Send relief** each start from that same dusk scene. Only one intervention restores the warning path for the chosen design. Practice remains reversible and never counts as a formal observation. Returning to the day rehearsal, replaying the unchanged setup or reloading preserves the day record and its pinned evidence. A new arrangement needs another rehearsal.

In Chapters 5 and 6, select a quay under the exercise controls to compare that same address across its recorded runs. A receiver-only exercise leaves crew perception and action **Untested**. A field exercise with a missed warning shows **No** and leaves the warning time blank. The journal distinguishes both outcomes. A valid rejection of an expired order counts as a successful receiver check. Changing the setup removes the previous comparison until the crew runs fresh exercises.

A useful classroom prompt is “Which observation would you need before promising this arrangement works at another quay, in a storm, or on a different shift?”

## Alternatives and evidence

Alternative relay routes have different material and crew commitments. The relay architecture and the local beacon/repeater or staffed voice-and-flag warning are separate decisions. Selected routes and arrangements affect the authored exercise timings. The operating fallback, shelter build approach, governance, support agreement and retired core’s destination retain their distinct obligations in the ending and journal.

Six recurring tokens must cover watch 2, training 1, spares 1 and community review 1. The remaining token can strengthen a role or remain in reserve. Funding another role does not excuse missing watch cover or overspending.

C-18 is a newly issued authority for build and controlled trials. The archive’s reading seal remains permission to read; Mara retains service acceptance. Receiver receipt, local perception and crew action remain distinct. Rejecting an expired order is an expected passing receiver result without a local warning. The exposed lantern can receive a packet while the night crew cannot see its warning.

Changing a tested configuration invalidates its current runs and review. Repeating an identical action preserves valid evidence. The four-address winter configuration leaves Drift visible as the missing fifth recipient, rather than excluding it from the result. The changed scope requires new observations and regression at the original quays.

Sera’s duty must transfer to the incoming keeper before she leaves the upper post. Drift appears when introduced, and its warning activates after winter acceptance. The old core has a separate isolation and disposition history while the current service remains active.

All timing, resource and exercise data are authored fictional cases, not outputs from a physical reliability or load-flow simulation. Repair and retirement teach work scope and dependencies through choices; execution of those plans and their acceptance checks are narrated story outcomes, not additional interactive test rigs.

## Saves and controls

A completed archive export or continuation save can be imported in **Save & settings**. Each continuation export embeds all three predecessor histories and subsequent actions. Parsing limits the file to 1 MB and 3,000 actions, validates nested histories and replays permitted transitions. An unfinished archive cannot bypass its remaining work. Earlier chapter and Classic storage keys are not rewritten.

Import, stored-copy loading and reset require confirmation. Corrupt originals remain available for export. An observed conflict pauses writes and preserves the tab’s history for export or reconciliation. The stored-value comparison detects observed conflicts; localStorage is not an atomic cross-tab transaction.

When storage is denied, memory retains progress through hash navigation to other chapters and Classic. Export before reloading or closing the tab: destroying the document destroys that memory. Import errors remain separate from storage warnings, so cancelling an import cannot hide paused saving.

Use Tab, Shift+Tab, Enter and Space. Sequence moves retain keyboard focus, and scene/review headings receive focus as the player advances. **Larger text** and **Reduce motion** are available; the operating system’s reduced-motion preference also disables decoration. Every challenge is untimed. The journal preserves facts and observations without requiring the artwork.

## Educational and acceptance scope

Scene topics describe introductory teaching intent across lifecycle thinking, inclusion, evidence, interfaces, configuration, trials, operations, support and retirement. They do not establish an exhaustive normative curriculum or certification readiness. Classic’s existing 30-process/18-supporting-concept map remains unchanged. No licensed passages or external runtime assets were added. See [source boundaries](RPG_SOURCES.md) and the [Classic map](RPG_CURRICULUM.md) for their scope.

Reproduce validation with the supported Node version and locked dependencies.

```sh
npm ci
npm run check
npm test
npm run curriculum -- --check
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
```

The tests in `tests/illustrated-watch.test.ts` and `tests/e2e/illustrated-watch.spec.ts` cover both night interventions, evidence scope and the later same-quay comparison. The browser cases use 320 and 390 px viewports, inspect a clue through the artwork, exercise keyboard controls and check that a pinned claim survives practice, replay and reload. Automated accessibility scans cover the recovered night state.

The scenarios in `tests/e2e/voyage.spec.ts` include a fresh journey through all seven chapters, selected layout and accessibility checks, alternate routes, evidence invalidation, denied storage, save conflicts and export. The fresh journey uses solution choices from the model and checks the resulting history. It can expose broken controls or a mismatch in replay. It cannot validate the educational answers independently. Check the test output for which browser engines actually ran.

Software checks and screenshot inspection do not establish novice engagement, learning transfer or full assistive-technology usability. Those outcomes require observation with learners.


## Source review hold — 26 October 2026

The local continuation controls and guarded save-replacement work are committed in PR #7. TypeScript, 144 unit tests and the production build pass; the in-app browser exercised gated entry, actual-file import, explicit replacement and restart confirmation. This is source verification, not player acceptance or Pages publication.

Do not merge this candidate until legacy replay is reconciled: an earlier supported version-1 journey could build `lookouts` and seal the `east` outage fallback. The new route constraint rejects that history during parsing without a save-version change. Retain the original save and add an explicit compatibility/migration policy with a fixture from the earlier accepted model before integration. This blocker is separate from the repaired unfinished confirmation UI.

## Legacy replay repair — 29 October 2026

New continuations now use save version 2 and enforce route-specific outage fallbacks. Existing version-1 histories replay under their original route policy, remain exportable without rewriting their actions, and show an earlier-rules notice. The browser storage key stays unchanged so saved journeys remain discoverable. A complete north-relay/east-fallback fixture was generated by the unchanged helper on earlier main commit `0b8c65f`; it replays completely as v1 and is refused as v2. The original source-review hold above is resolved for this demonstrated compatibility failure; learner acceptance and learning outcomes remain unqualified.
