# What to learn on the three watches

Breakwater is for learners starting systems engineering. You can steer with the arrow keys or tap the water. Space drops or lifts a buoy. H sounds the horn. P pauses the crossing. On a phone, tap a patch of water to set your destination and use the labelled controls at the bottom.

If 3D graphics cannot start, the title identifies the 2D chart view. All three live watches keep the same timing, radio geometry, controls, reports and saves. On tall screens east points up during a watch. The untimed Chart room always has north up.

The top readout shows the distance from a transmitter to your cutter and the radio range in chart units. A pale dotted line previews a working hop. A cross names a blocked or out-of-range hop in the readout. The preview prefers a clear path, even if a nearer transmitter sits behind a reef. Gold lines show relays already working. On the night watch, the pale ring around the ferry marks horn range.

## Practise without the clock

Open **Chart room** from the title, pause menu or watch report. It works without 3D acceleration. Choose a trial, tap or drag in open water to move the highlighted buoy, or use the direction buttons. For Night, choose when to call the crew. Play or scrub the recording to match changes in the route to both signal traces. Reset restores just that trial. Leaving the chart discards practice changes and preserves the watch and its saved progress.

Each trial asks whether the crew would reply within six seconds. Both recordings start four seconds into the same crossing with buoys in place. The vessels follow identical courses for the full recording, even after a reply. The trial samples the watch’s radio model at 60 Hz. A reply requires two consecutive seconds with a working route and a crew member on watch. The live watch also breaks a pending confirmation if a grounding skips two seconds or lifting a buoy breaks the route.

| Trial | Controlled change | Observation to discuss |
|---|---|---|
| Reef | Move buoy 2 six steps south. | Radios within range still failed across rock. The new two-hop path around the rock produces a reply at 2 s. |
| Traffic | Move buoy 4 seven steps south. | The original route carried the warning for about 1.33 s before the coaster blocked it. The changed route carries it for all 6 s and earns a reply at 2 s. |
| Night | Compare no horn, a horn at 5 s and a horn at 2 s. | All three trials have radio reception. Only the early call leaves two seconds for the crew to reply by the deadline. The cutter is assumed to be alongside. |

Reset Traffic and move buoy 4 just one step south. The crew replies at 2 s, then loses the link at about 2.28 s. Select **Also require signal for all 6 s**. The same recording now fails the added requirement. Ask which requirement the operator needs and what evidence would justify that decision. A six-second trial establishes only that run under the stated conditions.

## Sail the watches

| Watch | What to try | Engineering question |
|---|---|---|
| The mail boat | Light one buoy, follow the last lit hop, then extend the route until the ferry replies. | Which observation verifies a single interface? Which one verifies delivery through the integrated system? |
| The split channel | Sail past the southern reef, then replay with one buoy closer to the coaster’s course. Watch whether the ferry holds the warning for two seconds. | Which properties depend on the arrangement and the moving environment, even though each radio has the same range? |
| The night watch | Reach the receiver while the deckhand is aft, then sound the horn alongside. On a replay, try calling the crew before completing the link. | Who must be inside the system boundary for an alert to produce its intended outcome? How would you observe that outcome? |

The watch log records the first receipt, the successful horn call on the night watch, and the start of the turn. It reports a cargo obstruction only when the same positions would have permitted delivery with the coaster removed. This is a simplified line-of-sight radio model. The moving vessel and reefs can block a path completely.

## Try the same reasoning at the depot

After the last watch, run the floodgate drill. The operator is making night rounds in the yard. Choose how to deliver a flood alarm and where to record evidence of the gate closing within 30 seconds. Interpret the recording, change one setting, and compare the two runs. The desk panel records arrival at 2 seconds on either route. Only the portable radio reaches the operator in this scenario. The gate switch then records closure at 23 seconds. These times and the response are assumptions of the exercise.

For a facilitated session, ask players which configuration they would put into service and what their recording leaves unresolved. Ask for one further trial with a different shift, equipment fault or operating condition. The in-game check evaluates the evidence available in a single trial. A learner’s proposed trial and explanation can show whether they can use this approach in their own work.

## Engineering basis

Product integration examines how components, people and the environment interact. Verification requires evidence against a stated requirement. Validation asks whether the system serves its intended users in representative conditions. Recording the gate position tests a timed closure requirement. Including an operator doing their usual rounds explores whether the alarm design serves the night shift. [NASA Systems Engineering Handbook, sections 5.2–5.4](https://www.nasa.gov/reference/5-0-product-realization/)
