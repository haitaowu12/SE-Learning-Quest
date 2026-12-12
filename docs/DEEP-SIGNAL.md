# Deep Signal · Model-based systems engineering

Open `#mbse`. The crew needs a lost research pod back on the ship. Manta, the underwater vehicle, already has much of the equipment she needs. Ask a learner to predict what will happen on the first dive before changing any wiring.

## How to play

- **Build** shows parts, their implementations and typed connections. Drag an output to a receiving part or activate the filled dot and then the ring. Use Tab and Enter for the same action. Inspect a part to change its implementation or remove its input.
- **Logic** shows the mission sequence and, as contracts progress, the transition rules and cruise settings. Inspect the time and energy assumptions before deciding what to change.
- **Evidence** lets you inspect an applicable requirement before the test and follow its links to the functions and parts. Run a condition, then select an event or scrub the clock. The active block and the ocean follow the selected instant. Some successive events happen in the same simulated second. The event log lets you inspect them separately.
- Sign when every required condition passes on one revision. **Log → Export model** downloads a JSON record of the signed designs, the open design and the previous tested revision of the open contract when there is one. An edit clears credit for the open contract. Signing advances the same design to a new set of obligations.

## Workshop

Pair a modeller with a reviewer. The modeller states a prediction and makes one change. The reviewer names an observation that could disprove the prediction. Switch roles when the ship loses radio contact.

| Contract | Question for the reviewer | What to look for |
| --- | --- | --- |
| A missing signal | Which information crosses the boundary between tracking and guidance? | Find the position fix in the event log, then identify where it stops. |
| Proof of recovery | Can two valid events prove different things? | A fix witnesses location. A collector receipt witnesses a latch. Delivery back to the ship remains a separate check. |
| A cloud of sand | Which implementation can use the available signal? | The sensor, environment and decoder all have to agree on a usable channel. |
| Out of contact | Does moving guidance on board eliminate dependence on the ship? | Check the response to loss of contact and the path of the receipt. |
| The deep channel | Can one allocation satisfy the rock, current and radio cases? | Compare the time and energy margins on the same revision. |
| Bring her home | When is an empty return the required outcome? | In blackout the applicable claim changes. In the other four tests recovery and proof are still required. |

After contract six, use **Negotiate a change**. Predict which condition forces the largest concession. Change the battery, pickup time or collector, and re-run all five cases by moving a slider or selecting the other collector. The signed record stays fixed. Export a feasible offer before leaving this experiment.

### Transfer beyond the game

Open [Through Ticket](SKYLINE-FINALE.md). A shuttle arrival is logged at the pier. What is the railway equivalent of mistaking the pod’s location for a receipt? Sketch one event that would witness a completed transfer. Change the boarding deadline and mark the observations that need to be repeated.

Assess the explanation separately from completion. Look for a claim with an explicit condition, a trace to a design decision, a counterexample and a defensible retest boundary. A successful game run alone does not establish that a learner can apply these ideas to another system.

## Facilitator key

1. Connect Tracker to Pilot. The initial design reports position to Recorder.
2. Feed Recorder from Collector. Either signal is admissible at the event port.
3. Sonar with acoustic processing works in silt and clear water. Fusion also reads echoes.
4. Use an onboard Pilot, **Continue locally** and **Store & forward**. Waiting for contact adds 45 seconds. Retaining a live stream loses the receipt.
5. Use both sensors with fusion and quiet cruise. The standard collector in the rip current takes 98 s and 68 Wh.
6. Select **Surface empty** and **Trim**. Blackout takes 58 s. In the current, the standard collector takes 78 s and 84 Wh. The lightweight collector takes 84 s and 80 Wh.
7. The change request offers 80 s and 81 Wh. With a standard collector the cheapest deal adds three watt-hours. With a lightweight one the feasible deal adds four seconds. Neither amendment changes the 65 s blackout obligation. The four-credit cap also admits two more expensive standard-collector offers.

## Model and evidence limits

[The simulator](../src/mbse/model.ts) uses fictional numbers, a fixed five-function architecture, a small typed connection language and deterministic event transitions. The energy meter counts charges at events. A receipt uploaded before depletion still reaches the ship. A receipt held on board during radio loss requires a successful return. A run with insufficient battery shows the planned totals and a stranded outcome. It does not estimate the physical depletion point. The artwork is illustrative. The checks use the event data.

The exercise teaches model consistency, allocation, interfaces, conditional behaviour, parametric constraints, verification and change impact. It uses a custom JSON format and has no SysML parser or interchange claim. Observations are recomputed from stored designs and condition IDs. They count as evidence inside this simulation only. The design change rule deliberately invalidates the entire open test set. Ask learners which evidence could be carried over if a real change assessment showed independence.

[Model tests](../tests/mbse.test.ts) enumerate the 1,296 final implementation and behaviour combinations on the correct wiring and all 50 change offers. [Browser checks](../tests/e2e/mbse.spec.ts) include an incorrect connection, animated and reduced-motion play, all 14 required test runs, a changed contract, model and offer downloads, reload and storage denial.
