# Bridge Control

Open `#skyline/control`. Passengers from North and South must reach Pier 9. You choose which train leaves each minute. The five shifts are independent and can be played in any order.

## First three minutes

1. Open **Waves**. Both first groups are due at 08:05. Predict when each train can reach the pier.
2. Send North. The set will reach Pier 9 at 08:03. A second set is available, yet the bridge is occupied.
3. Press **Wait 1**. At 08:02 the bridge opens. Send South and check the dispatch log. That group has no spare time.
4. Continue by hand or press **Run** for a live clock. **Pause** freezes the decisions. Pressing either send button advances one minute and starts the next interval. Backgrounding the game pauses live play.

The top and bottom dots on the time strip mark North and South arrivals. The striped band marks bridge work. Each platform's send button shows how many riders would board, its forecast arrival and any late riders. Touch a platform label to open the full wave list. Choose an available route on the map. A check mark identifies the selected route.

## Mission design

| Shift | Constraint to explore | What to compare |
| --- | --- | --- |
| The morning bell | Two sets, one bridge, 42 passengers | Wait for a path and then wait for a train. Which extra resource would have helped at each instant? |
| The turning tide | Four North riders arrive ahead of eight classmates | Dispatch on arrival, then hold for the full group. Compare empty seats, permits and deadline misses. |
| Span under repair | The bridge closes from 13:04 until 13:10 | A bridge departure at 13:02 fits. A 13:03 departure overlaps work. Compare the loop travel time and the return time of the set. |
| Priority boarding | Sixteen transfers arrive behind other riders | Toggle **Ferry first** before boarding. Identify who gives up a seat and whether that delay breaks another promise. |
| The last sailing | 88 riders, 80 on time, all 16 transfers and at least 38 from each side | Ask whether an acceptable total can hide poor service at a single platform. |

## Review and change one decision

Open **Replay** during a shift or **Review decisions** at closing. Use the slider to revisit an instant. **Take over here** retains the prefix and replaces later orders. Reaching the end again compares the result with the earlier completed run. A previous award survives the experiment. **Download review** records the outcomes and orders for discussion. The Markdown report is not a game save.

A closing report adds a minute on foot after alighting. This tests a changed receiving process without changing any dispatch order or train return. In the morning example an on-time South arrival at 08:05 fails once the pier adds its check. Ask who owns the handoff, where the clock should stop and what new evidence a revised agreement would require.

## Facilitator reference

Each character represents a minute. `N` and `S` send a train on the bridge, lowercase letters use the loop, and a dot waits one minute. An exclamation mark immediately before a letter gives ferry riders priority on that trip. Switch priority off afterwards. Use **Run to close** once everyone has boarded.

| Shift | One passing dispatch sequence | On time |
| --- | --- | ---: |
| 1 | `N.S..N.S` | 42 |
| 2 | `S.N..N.S` | 48 |
| 3 | `N.Ss..n...S` | 58 |
| 4 | `NsN..!S.S.N` | 60 |
| 5 | `S.!N.Ns..n.S.N..S` | 88 |

In shift 5 the sequence `S.!N.S.n..nS..N.S` gets 80 on time and all ferry riders through. North delivers only 36 and South delivers 44. Leave the final group waiting and run the clock to see why the plan fails. Rewind to the first changed order and repair the allocation.

## Assumptions and evidence

Each dispatch takes up to 12 passengers from one queue. The bridge takes three minutes and reserves two minutes from departure. The loop takes five minutes and reserves three. The two-minute bridge slot must clear before planned work starts. Sets return to the shared pool two minutes after arrival. The model assumes separate return tracks and access from the pool to either platform. Orders on the same minute are mutually exclusive. Ties at a deadline count as on time. Riders who miss a deadline remain in their queue until served.

All timings and route rules are fictional. The exercise does not model train separation, interlockings, realistic dwell, stochastic arrivals or real operating procedures. The drawing communicates progress and occupancy. The deterministic order history drives acceptance. Record a separate explanation from the learner about what changed and why.

Progress belongs to this hosting path. Playback uses saved orders, with awards recomputed on load. A conflicting, unreadable or blocked stored copy leaves new play in tab memory. The old stored copy stays untouched.

[Model](../src/skyline/control/model.ts) · [Invariant tests](../tests/skyline-control.test.ts) · [Browser exercises](../tests/e2e/skyline-control.spec.ts)
