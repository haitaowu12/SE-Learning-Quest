# Breakwater · Radio watch

Manta has brought back a deck transmitter. Iona needs to tell Kit how much time a message takes to cross Asterfall Sound. The lamp stays dark throughout the exercise. A test pulse proves delivery, while the final watch must decide what counts as boarding evidence.

## Play

Tap a dotted destination or drag from the current site, one hop at a time. Tap a used relay to recover that relay and everything beyond it on the selected line. Undo removes one hop. Close each route at Drift. A second route must have separate relay sites. Both lines still share the transmitter, receiver and weather.

The chart tests straight segments against a 365-unit range and three circular headlands. The initial hop takes one second. Masts cost one cell and take two seconds to forward a copy. Towers cost two cells and take one second. Floats cost one cell and take one second. All timings, terrain and failure rules are game assumptions.

Each relay opens at its assigned slot on a four-second cycle. For no waiting select the arrival time modulo four, starting at the pier. A pulse arriving at 5 s misses slot 0 and waits until 8 s, while slot 1 forwards it at once. Changing a slot upstream changes the arrival downstream.

Clear water allows 8 s. A squall allows 12 s and drops any line containing a float. A recovered recorder resends that line from the pier after four seconds when the water settles. The first arriving copy wins. **Cut a relay** repeats the squall with each deployed relay offline in turn. The player can inspect each cut and scrub the trace. Only a successful sweep earns backup. Publishing carries the slowest first arrival across the passed trials into the later watch. Route and timing edits invalidate earlier trials.

## Instructor routes

Select sites in the order shown and tap **Drift** after each line. Use **Add backup** before building a second line. Choose **Tune slots** and set the slot beside each letter, then **Back to chart**, **Send test** and **Test squall**. For paired lines also choose **Cut a relay**. Finish with **Publish link**.

| Recovery | Gold sites and slots | Blue sites and slots | Clear | Squall | Worst cut | Published |
| --- | --- | --- | --- | --- | --- | --- |
| Any | D1 E2 | — | 3 s | 3 s | Lost | 3 s, no backup |
| Any | H1 I3 | A1 B3 C1 | 5 s | 5 s | 7 s | 7 s, backup |
| Sixth cell, with or without recorder | D1 E2 | H1 I3 | 3 s | 3 s | 5 s | 5 s, backup |
| Recorder, with or without sixth cell | F1 J2 G3 | H1 I3 | 4 s | 5 s | 8 s | 8 s, backup |
| No recorder | F1 J2 G3 | H1 I3 | 4 s | 5 s | Lost | 5 s, no backup |

## Debrief

- Run H and I on slot 0. Where did five seconds go? Use the arrival, wait and send times to distinguish transmission from queuing.
- Pair F J G with H I. Which failure does a second route tolerate during the storm? Which extra recovery makes the second route count as backup?
- Compare D E alone with a protected design. What time should the dispatcher promise when one relay may fail?
- If the crew sends a gate count in place of a deck count, which tests detect that error? Where should Iona check the meaning of the message?
