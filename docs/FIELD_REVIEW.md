# Review of the learning games

Reference build `b327db06750d5545b6c8eff760e1279c8af4d968`. This is a design and software review. The learner observations below are prompts for a future playtest. No learner study was performed.

## What to keep

Breakwater gives the player control of a moving cutter and an environment that can change an apparently sound route. In Asterfall, a keeper has a reason to follow a message all the way to the people at risk. Coffee Lab starts with a familiar purchase decision. Harbour Line carries commitments through a rail project. Classic lets an early choice matter many quests later. These experiences make it possible to ask who bears the consequence of an engineering decision.

## What got in the way

| Place | Reproducible problem or design limitation | Change and check |
| --- | --- | --- |
| Overall | Newcomers had to learn piloting, enter a story or read a case before seeing a complete service change. | [Skyline](SKYLINE.md) starts at an operating interchange. A single action runs the whole trip. A second run shows what changed on one clock. |
| Breakwater | A failed hop could disappear from the preview. Grounding could contribute time toward a two-second reply even though the connection had been interrupted. A browser without 3D support could lose the harbour. | Show why a hop fails. Reset interrupted reception. Test on the live clock, including the crossing deadline. Reuse the simulation for the 2D chart. The [Chart room](BREAKWATER.md) isolates radio geometry from steering. |
| Illustrated Asterfall | The opening separated some controls from clues, and a day success left room to assume the night crew would act. Later results needed to distinguish no observation from an observed failure. | Put controls on the scene. Change the night arrangement, try the wrong repair, then restore service without changing the day record. Compare the same quay on the same configuration in the [illustrated campaign](ILLUSTRATED_CAMPAIGN.md). |
| Coffee Lab | The practice allowed all seven facts in one category. A note or average alone could obscure who missed a deadline. | Check individual placements. Run the [queue](LEGACY_EPISODES.md) with different resources and demand. A faster brewer meets the six-person mean target and still leaves two people late. |
| Harbour Line | The opening exercise could accept extra stakeholders. Chapter four asked for a step with wording absent from the options. A high average could hide an open critical issue. | Require two distinct choices, prove all seven exercises have reachable solutions, and cap the debrief at Fragile for an unresolved critical issue or failed launch triage. Explore another decision without overwriting the mission. |
| Lab delivery | A separate game engine drew a background behind native controls. | Use CSS and remove the unused engine. The production lab JavaScript chunk fell from 1,582.51 to 232.11 kB before compression on the same build setup. Other assets are separate. |

## What would count as learning?

Run an unfamiliar case after play. A clinic's booking portal sends all appointment notices on time. Some patients still miss the clinic. Ask each learner to sketch the path from booking to attendance, propose one observation that separates two explanations, and identify a condition under which their proposed fix could fail.

Look for an observable outcome for the affected person, a comparison that holds other conditions fixed, and a limit on what the trial supports. Record which answers required coaching. A player who wins by trying every option may still need help explaining the result. Keep the explanation separate from game completion, reading speed and steering skill.

Classic remains available with its existing 24 quests and saves. The separate multiplayer leadership game, Signal Floor, has its own session service and teaching purpose. This review leaves its rooms and service unchanged.
