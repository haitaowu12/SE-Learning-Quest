# Skyline · Asterfall Sound

Open `#skyline` and choose any chapter. The hub counts 16 missions across four independent records. Existing Quay saves still work on the same hosting path.

| Chapter | Missions | Player decisions |
| --- | ---: | --- |
| Asterfall Quay | 4 | Set the timetable, step-free route and sailing hold. |
| [Sound Lines](SKYLINE-NETWORK.md) | 6 | Build and retime a seven-station network. Test capacity and individual outages. |
| [Bridge Control](SKYLINE-CONTROL.md) | 5 | Dispatch a shared fleet and rewind a decision. Compare total performance with per-platform service. |
| [Through Ticket](SKYLINE-FINALE.md) | 1 | Join the models, import a signed Quay design if available and test the handoffs. |

**For an experienced group**, start with Through Ticket. Ask three people to take responsibility for rail, dispatch and transfer. Give a fourth the job of following the passengers. Once they identify the missing time, revisit the relevant chapter and challenge its boundary.

## Asterfall Quay

Open `#skyline/quay`. Leave the first timetable alone. Before you press **Run trip**, decide whether an on-time train and an on-time boat guarantee the connection.

Watch the orange group take the stairs and the turquoise group use the step-free route. Drag the clock to sailing time. Which riders reached the pier? Tap a vehicle or use the transfer desk to change one setting. Run again and select **Compare trips**. A gold mark shows when the ferry leaves on each run. **Inspect departure** freezes the current trip at that instant.

## Run a short workshop

Give pairs the same first timetable. Ask one team to adjust the train and the other to adjust the ferry. Compare the two solutions before introducing the island bus. Swap drivers after each shift. Let the observer challenge the claim before signing.

| Shift | What changes | Ask before moving on |
| --- | --- | --- |
| The last ferry | Two of six riders need a step-free route. | Why does a punctual service leave two riders behind? |
| Concert night | Four of eight riders need that route. Holding more than 10 seconds breaks the bus connection. | Does the fastest cabin deliver the last pair first? |
| A ten-second delay | Run the regular concert timetable and one with a later train. | How much of the previous margin survives? Does the same plan pass both? |
| The winter crossing | Test a lift outage, an icy ramp and a late train separately. | Which alternative keeps working when every lift stops? What has yet to be tested? |

After filing the final log, predict what happens when ice and a lift outage coincide. Select **Test both at once**, then run the trip. Ask each pair to write a one-sentence service promise that the evidence supports. Have them suggest a new route or operating arrangement, who would own it, and one test that could show it fails.

For a transfer exercise, open **Games**, choose **All games** and then **Coffee Lab**, and try the morning queue. Ask the observer to identify the counterpart of the last rider and point to a measure that hides a missed connection.

## Facilitator notes and spoilers

The initial train arrives at 25 s. Stairs take 28 s, and a local lift transfer takes 42 s. The ferry sails at 60 s. Four reach the pier at 53 s and two at 67 s. A 10 s hold leaves 3 s to spare. Advancing the train by 10 s gives the same margin without shifting the boat.

A single cabin adds a 24 s wait for the second pair. With an on-time train, express transfers finish at 55 s and 79 s. Twin cabins finish both loads at 67 s. A ferry held until 80 s can collect all eight and still break the onward connection. From shift two the bus allows only 10 s of hold.

One passing sequence uses a 10 s hold in all four shifts, local then twin lifts, a 10 s train advance with twin lifts in shift three, and a 20 s advance with **Express + ramp** in winter. In that last plan the final pair reaches the pier at 53 s with the lifts out, 59 s on ice and 63 s with a late train. The combined disruption strands all four step-free riders. The optional trial preserves the separate results and exposes the limit of the original promise.

## Model and record

Times are fictional seconds from each trial start. Arriving exactly at sailing counts. Transfer times include reaching the pier. Stair capacity and ferry capacity suffice, the bus threshold is fixed, and the combined design sends all step-free riders via the ramp whenever it is available. The game has no random delays or crowd dynamics. Tickets represent a design constraint. These rules cannot establish the performance or accessibility of a real interchange.

The shift log retains signed plans and, on the open shift, the current and previous tested plans. Editing a plan clears its trial credit. Repeating a test cannot replace a missing condition. Saved results are recomputed from inputs. The Markdown download is a discussion record. It cannot restore a game. A browser that blocks storage keeps changes in the current tab until reload. A damaged or changed stored copy is preserved.

The model in [service.ts](../src/skyline/service.ts) drives both the [animated quay](../src/skyline/Quay.tsx) and the [journal](../src/skyline/Journal.tsx). Tests in [skyline.test.ts](../tests/skyline.test.ts) enumerate 93 affordable plans and 202 required plan/condition combinations against an independent arrival table. The four shifts allow 6, 6, 2 and 1 winning plans respectively. [Browser scenarios](../tests/e2e/skyline.spec.ts) exercise the campaign, controls and log. Assess a learner's explanation and proposed next test separately.
