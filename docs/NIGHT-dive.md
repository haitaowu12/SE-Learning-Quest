# Act 2 · Below Pier 9

Iona needs Mara’s deck transmitter to tell Drift who boarded. A sensor fix shows where the transmitter is. A latch receipt provides evidence that Manta closed its claw there. Mara can check the recovered item on deck when Manta returns. These claims have different scopes, just like a gate count and a boarding count.

## Teaching a dive

1. Ask a pair of players to select Sonar, Acoustic and Fix. Launch the bench test. Which event did the recorder capture while the claw was open?
2. Change the recorder to Receipt. Compare the predicted scan coverage and the available charge with Both and Fusion. Ask for a power estimate before steering.
3. Scan the transmitter and move away before closing the claw. Return and try Latch. Have the players explain why the old position cannot be used and recover it with a fresh scan.
4. Compare the battery left at the dock with the minimum dive estimate. Which detour, current or braking choice changed the margin? Ask which choice would help most during a radio outage.
5. Hand over the transmitter. In the next act, compare the effect of a sixth relay cell with the effect of resending a dropped transmission. Ask which risk still needs a different route.

## Instructor routes

Select the listed kit and press **Launch Manta**. Use U, D, L and R for the four thrust directions. S means **Scan**, C means **Latch**, B means **Brake**. One letter is one order. End each route with **Hand over transmitter**. The learner can also drag Manta, tap adjacent rings, or tap the target twice once Manta is over it. Arrow keys steer when the dive has focus.

| Sera’s post | Kit | Orders | Remaining charge |
| --- | --- | --- | --- |
| Either | Sonar, Acoustic, Receipt, Stream | `DDRRDRRDSCULBLLULLUU` | 19 Wh |
| Either | Both, Fusion, Receipt, Buffer | `DDRRDDLSCRURRDSCULBLLULLUU` | 1 Wh |
| Gate | Both, Fusion, Receipt, Buffer | `DDDRDSCRURRDSCULBLLULLUU` | 3 Wh |
| Deck | Both, Fusion, Receipt, Buffer | `DDRRDDLSCRURRDSCULUULLDLLUU` | 2 Wh |

Sera can raise the gate by the shelf at B4 or open the upper deck passage at D2. Gate reduces the trip to both objects to 28 Wh. Deck reduces the direct recovery to 22 Wh and the trip to both objects to 29 Wh. Taking Stream instead of Buffer gives another 3 Wh but prevents a queued retransmission. All combinations of the spare and the buffer are attainable from either post. The challenge uses fictional power costs.

## Model and evidence

The preflight model uses the existing Deep Signal component choices, port connections and sensor compatibility calculation. A fit with echo coverage and a claw-to-recorder connection can launch. Rock also needs an image, so a spare requires Both and Fusion. The 54 Wh budget pays for sensor, tracker and radio mode at launch. Each thrust costs 1 Wh. Entering a blue stream carries Manta another square east unless the player spends 3 extra Wh to hold the position. A scan costs 1 Wh and a latch costs 2 Wh.

A finite order history and the fitted parts define the save. The validator rebuilds charge, positions, current interactions, fixes, receipts and cargo from the trace. The model issues a result only on reaching A1 with the transmitter. A shortest-path search uses the movement rules to estimate return charge, minimum mission cost and both recovery orders. The game carries only the earned spare and buffer settings into radio planning.

Run `node --experimental-strip-types --test tests/night-dive.test.ts` from the project root.
