# Through Ticket

Open `#skyline/finale` from Skyline. The fourth chapter stands alone. It starts with a reference timetable. **Use a Quay plan** copies the latest signed approach, lift and hold choices among shifts 1–3. The winter terminal has other equipment. Import leaves the original game untouched.

## A classroom run

1. Run opening day without edits. Ask the group how many of the eight visitors they expect aboard if every local check passes. Select **Passenger log** and freeze at the sailing.
2. Account for all eight riders. Why do the four who used the stairs make it? Whose acceptance test includes the ticket check?
3. Spend up to ten credits. Consider the commuter deadline, spare capacity, a bridge closure and the island bus. Any revision needs new evidence on all three days. Compare a rerun to the matching case in the previous tested plan.
4. Sign one design. Try the combined stress test. Decide what service promise, change in design or additional evidence would justify extending the agreement.

The reference pier trial starts at 08:09 and allows 70 seconds. The approach takes 25 seconds. Twin lifts take 42. The local margin is +3 seconds. The real handoff adds an eight-second ticket check. The four stair users reach the water at 08:10:01. The last two pairs arrive at 08:10:15. The 08:10:10 ferry has left. None of the local contracts assigns the check to a team.

## What the model joins

| Stage | Simulator | Handoff |
| --- | --- | --- |
| Pine to Quay | Sound Lines, `network/model.ts` | Eight seats on an express, or two four-seat locals. Reserve one itinerary per rider. Add one minute to each arrival for the walk. |
| Quay to Pier 9 | Bridge Control, `control/model.ts` | A twelve-seat shuttle shares capacity with four or eight commuters. Send departures through the dispatch engine. During works, reserve a five-minute loop or wait until the bridge opens at 08:08. Relief sets use the first free bridge slots from 08:08. |
| Pier 9 to ferry | Asterfall Quay, `service.ts` | Multiply each rider’s landing minute by 60. Add the pier check and the relevant party’s elapsed time in the concert trial. Compare with 540 seconds after 08:00 plus the trial’s departure offset. |

This fictional operation boards visitors in booking order within their priority, with stair users first. The step-free pairs arrive at Pier 9 on the same shuttle for all legal configurations. Commuters leave the system on reaching Pier 9. The dispatch contract ends at 08:11, even when the ferry closes earlier. Boarding exactly at departure counts. A ferry hold above ten seconds loses the bus. The four-credit terminal allowance counts inside the ten-credit service budget. Only upgrades over the installed Pine line cost credits.

## Facilitator key

The test suite enumerates 1,008 combinations that meet the pier limit. Four qualify for the service promise. Each uses express rail, the 08:04 shuttle, visitor priority, a planned diversion and twin lifts. The following settings distinguish them.

| Prepay | Advance doors | Hold ferry | Weakest margin |
| --- | --- | --- | --- |
| Yes | 0 s | 10 s | +3 s |
| Yes | 10 s | 0 s | +3 s |
| No | 10 s | 10 s | +5 s |
| No | 20 s | 0 s | +5 s |

The optional extension combines the crowd and the closure with 20 extra seconds at the pier. Every signed plan misses by 15 or 17 seconds. This is a fixed demonstration of the limits of the evidence. The three original cases stay signed. A natural extension for discussion is to renegotiate the bus departure, then identify which time, capacity and accessibility checks must be repeated.

## Persistence and checks

The local record is scoped to the deployment path. It keeps the working plan, observed case IDs, the last tested revision, a signed service if present and the optional stress observation. Passes are recomputed. Malformed data and conflicting writes are left in place. In those cases and when storage is blocked, the current session supports hash navigation until reload.

Run `node --experimental-strip-types --test tests/skyline-finale.test.ts`. After a production build, run `npx playwright test tests/e2e/skyline-finale.spec.ts` for mobile sign-off, import, keyboard interaction and accessibility checks.
