# The Ninth Light · Skyline

Iona has ten minutes to get eight makers to the deck of Mara’s ferry. Four use the stairs and four need step-free access. Eight neighbours already in the Quay queue need to reach Pier 9 by 20:09. Everyone on the ferry needs the island bus at Drift.

## How the model works

1. At Pine, assign two pairs to the 20:00 train by tapping them or dragging them into the train. The rest take the 20:01 train. Skyline’s express service takes three minutes. Crossing Quay to the shuttle platform takes one more.
2. At Quay, a tall ship blocks the bridge until 20:06. Dispatch shuttles from the map or the dispatch desk. Each seats twelve. The loop takes five minutes and has one permit. The bridge takes three minutes. The queue is first come, first served. Waiting a minute changes the queue and route availability.
3. At Pier 9, two staff can run a second lift, shorten either platform exit by 10 seconds or check tickets in advance. The loop exit normally takes 25 seconds. The bridge exit takes 31. The previous act’s backup radio path clears tickets in advance. With one path the gate waits for the part of the radio delay beyond the four seconds of advance notice.
4. The stairs take 28 seconds. A lift takes 42 seconds for two. One cabin creates a 24-second gap between starts. A second cabin allows both pairs to start together. Each route carries a linked lantern, so the back pair must wait for the front pair. A hold of 10 seconds preserves the last bus. A hold of 20 loses it.
5. Replay the journey or scrub to a particular second. Select a pair in the log to inspect the instant they reach the boat. Select **At sailing** to compare everyone at the departure deadline. Change a single stage and re-run, or send the manifest to the final watch.

## Instructor run

Board Jun and Sol, then Lio and Fen. Launch trains. Send the first twelve via the loop at 20:04. Wait one minute at 20:05 and send the remaining four via the bridge at 20:06. Both shuttles arrive at 20:09. Open twin lifts and shorten the loop exit. Hold 10 seconds, run boarding and send the manifest.

The stair pairs are ready at 20:09:59 plus gate delay. The lift pairs are ready at 20:09:57 plus gate delay. Across all 24 relay inputs this leaves 3 to 11 seconds of margin. The manifest uses seconds from 20:00 in roster order, Ira, Bea, Rue, Oren, Jun, Sol, Fen, Lio. The last boarding time is the maximum of all eight entries.

## Experiments

- Leave one cabin closed. Count the people the first cabin can serve and compare the last two boarding times. Which shared resource determines throughput?
- Exchange the two trains’ passengers and staff the bridge exit instead. The same on-time train arrivals now leave 7 seconds of margin before ticket delay. With a single radio path, 11 seconds of lag leaves zero margin and 12 causes a miss.
- Hold 20 seconds. Explain why getting every passenger aboard can still fail the mission.
- With the instructor timetable and a backup radio path, try no hold. Find the last pair and name the first delay large enough to break the connection.

## Verification

Run `node --experimental-strip-types --test tests/night-rail.test.ts`. The episode reconstructs each saved order against the current timetable. Only a completed run that meets all three obligations returns a service result. The parent commits that result when the player sends the manifest.
