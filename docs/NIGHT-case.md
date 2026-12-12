# Act I • Pier 9

## What the player must establish

A gate scan and a boarding are different events. The player aligns two recordings, reconstructs the rehearsal, changes what the lamp measures and experiments with the handoff time. The same ferry, riders and decision to sail are held fixed across both tests. Sending Sera commits one witness location for tonight.

## Facilitator key

1. Slide the Drift recording left seven seconds. Both markers should match the pier recording. Select **Sync recordings**.
2. Scrub the replay or use **Next event**. Select **Pin frame** at the Home Light, horn and Lio’s arrival. Use **Compare frames**.
3. Drag **Deck counter** to **Home Light**, or activate each in order. Move five seconds of the check to Pine. Select **Test both nights**.
4. Inspect what changed at the horn. A new measurement alone prevents a false promise. Giving back five seconds also gets four more makers home. Choose where Sera will stand and select **Send Sera**.

| Landmark | Aligned time | Gate scans | On deck | Original lamp |
| --- | --- | ---: | ---: | --- |
| Shuttle doors open | 20:09:00 | 0 | 0 | Dark |
| Batch clears the gate | 20:09:08 | 8 | 0 | Lit |
| Routes split | 20:09:33 | 8 | 0 | Lit |
| Stairs group boards | 20:10:01 | 8 | 4 | Lit |
| Horn sounds | 20:10:10 | 8 | 4 | Lit |
| Lift group reaches ramp | 20:10:15 | 8 | 4 | Lit |

## Evidence and assumptions

Times and people come from Through Ticket’s `run(reference(), 0)` in `src/skyline/finale/model.ts`. The clock renders the evening crossing. Frame times use integer seconds, and boarding exactly at the horn counts. The drawing interpolates between events. Positions are illustrative.

The two recorders receive the same timing signal with no propagation delay. The Drift clock runs seven seconds ahead with a constant offset. A pair of matching peaks supports this correction within the exercise. The gate reports a batch total at check completion. The lift counter sees four riders and cannot establish all eight boarded.

The timing trial moves zero to eight seconds of ticket work to Pine, with no other effects on the train. Each second moved advances both groups by a second. The game checks the chosen sensor against the original schedule and the proposed schedule, rejecting any premature light. The objective minimizes work moved. This deterministic trial leaves zero margin at five seconds and does not establish that tonight’s service will meet its constraints. Later acts address the physical transmitter, communications, timetable and release.

The outgoing finding carries a five-second shortfall and the chosen witness station. Gate duty brings Manta closer to the spare cell. Deck duty brings Manta closer to the transmitter. A witness can attest only to what they observed.

## Debrief

Which repair changed a measurement and which changed what happened to Lio? If the lift took two seconds longer, how much work would have to move to Pine? What evidence would you need before promising Kit that all eight were on board?
