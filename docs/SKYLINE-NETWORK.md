# Sound Lines · Asterfall Sound

Open `#skyline/network` from the Skyline hub. All six contracts are open. Start at **Across the sound** for a first encounter with a timetable. **A loop to rely on** works as a stand-alone network resilience exercise.

## First run

The number beside Pine shows four waiting riders. Every rider needs to reach Point by 08:16. Drag from Quay to Point, press the two stations in turn, or use the **+4** crossing. The number with a plus is the construction cost. A filled circle shows seats per departure on a built line. An E indicates express service.

Select **Run service** and watch the four riders transfer. Try **Rider log**, then select an arrival or departure to inspect the group on the map. Drag the clock to see exactly who is waiting when a vehicle leaves. A tick marks arrivals that are on time so far. An exclamation mark means someone arrived late.

Use **Edit plan** and select the bridge's seat count. Remove the bridge for a full refund and spend the same four credits going through Reef. Predict the arrival time before running again. **Compare** shows the two timetables and their worst results. Use **Probe a failure** to replay the normal timetable without one chosen link. These extra trials leave the required tests and released design unchanged.

## Facilitation

Have one player plan and another review the evidence. Switch roles after a release. A useful answer names a rider, the condition that matters and an observation that could disprove the claim. Download the Markdown log from **Contracts** to support the review.

| Contract | What to do | What the reviewer should challenge |
| --- | --- | --- |
| Across the sound | Spend six credits on a direct service and then a route with a transfer. | Is the direct journey faster at this time of day? |
| The missing minute | Follow the handoff between the Pine feeder and the bridge. | What precise transfer allowance must both timetable owners respect? |
| The festival queue | Bring two groups to Point before 08:17 or on that minute. | Do all riders benefit when the feeder alone gets faster? |
| Bridge inspection | Run both school trips with the bridge available and unavailable. | Can a detour meet the deadline? What if another link fails? |
| The gale warning | Keep both groups moving through separate ferry and rail disruptions. | How many independent options survive the shared weather condition? |
| A loop to rely on | Keep three groups moving under every single built-line outage. | Which unmodelled event could remove multiple links together? |

## Solutions for facilitators

These examples are reproducible. No particular solution is required.

1. The direct bridge gets the group to Point at 08:15. Quay to Reef by ferry, then Reef to Point by rail, gets the same riders there at 08:14. Both designs cost six.
2. The train from Pine arrives at 08:04. The riders can board at 08:05. They miss the 08:03 bridge departure and arrive at 08:15 via the 08:09. Set the first bridge departure to 08:05 for an 08:11 arrival. No new vehicles are needed.
3. Start with the existing network. Make Pine to Quay and Quay to Point express. Set the bridge cycle to 08:00. The final riders arrive at 08:17. The starting plan delivered only four on time.
4. Add Quay to Reef and Reef to Point. Both timetables deliver all eight riders by 08:15.
5. Keep the two feeders and Dock to Isle. Remove both Reef ferries. Add the bridge, Quay to Dock and Point to Isle. Set the bridge to 08:00 and Point to Isle to 08:01. All eight arrive by 08:17 normally, 08:23 during the gale and 08:21 during the separate east rail closure.
6. Add Pine to Mill and Point to Isle to form the outer loop. With default departures four of the six single closures miss their deadlines even though the loop remains connected. Shift the east rail to 08:04 for a 15-credit solution, or keep its 08:00 cycle and upgrade it to express for 17 credits. The latter saves one minute on the slowest detour.

## Model and evidence limits

[The model](../src/skyline/network/model.ts) represents seven stations and eleven possible bidirectional lines. The headway is six minutes for a local service, four for express. Standard capacity is four riders per departure in each direction. An express costs two more credits and saves one minute per trip. It has eight seats on rail and six on a ferry. First departure times wrap within the headway. Rails and ferries have separate vehicles in each direction. Every transfer takes one minute.

Each trial starts at 08:00 with empty vehicles. Riders reserve a complete itinerary in request order, using earliest-arrival search with seats already assigned to earlier riders held fixed. Ties use the model's fixed traversal order. Riders can split across services. Full departures defer boarding. A disconnected rider stays at the origin. Arrival at the exact deadline passes. The method gives reproducible individual bookings. It does not optimize all riders jointly or represent dispatching, actual fleet movements, stochastic dwell or crowd safety.

Every revision requires fresh results. All required conditions run against one plan and the lowest on-time count is shown first. In the last contract the list of outages is rebuilt from the design. A released plan survives later edits until a successful new release. State belongs to this browser and deployment path. A blocked save stays in memory until reload. A conflicting or unreadable local record is preserved. The Markdown export records the latest release for each contract and cannot restore a draft.

[Model tests](../tests/skyline-network.test.ts) check journey arithmetic, continuity, capacities in both directions, blocked links, deadlines, budgets and release validation. [Browser tests](../tests/e2e/skyline-network.spec.ts) exercise all six contracts at phone width, drag and tap construction, recovery, replay, evidence download, keyboard controls and narrow layouts.
