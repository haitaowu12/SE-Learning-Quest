# Signal Floor

A live leadership game for 3–18 people. One team can see a changing checkerboard. Another has the assignment. A third can travel between them. The people moving the pieces decide what to do with the information that reaches them.

[Play Signal Floor](https://asterfall.web.app/signal-floor/). Open a room and share its invitation. Each person uses their own browser.

## Host a session

Use one device or browser tab per person. In **Assembly**, choose your total headcount and how to facilitate. The host counts toward that total. A preset waits until all its seats are filled. **Use the people here** starts with the people already in the room, from three with automatic narration or four with a dedicated coordinator.

| People, including host | Automatic narrator · floor / relay / control | Human coordinator · floor / relay / control |
| --- | --- | --- |
| 4 | 2 / 1 / 1 | 1 / 1 / 1 plus the coordinator |
| 6 | 2 / 2 / 2 | 2 / 2 / 1 plus the coordinator |
| 10 | 4 / 3 / 3 | 3 / 3 / 3 plus the coordinator |

These are the opening teams. On replay, participants rotate through roles. Each floor operator has a piece to move. When several desks staff control, each holds part of the assignment. Runners can divide the trips or compare what they have heard.

Allow about 15–20 minutes for a round and discussion. Give everyone the invitation and let them discover their own instructions. Keep conversations in the game during the round so each room can form its own picture.

## Run and publish

The public game runs on Firebase Hosting. Its Supabase Edge Function uses the same room engine as the local server. Only the function can read the stored room state. Players receive their own view. Rooms expire 24 hours after their last state change. Download the group notes before then.

The room service uses Supabase’s free plan. After a quiet week, Supabase can pause the project. If a room will not open after a long break, the project owner can restore it in the Supabase dashboard. [Project pausing](https://supabase.com/docs/guides/platform/free-project-pausing)

For a local workshop, run `HOST=0.0.0.0 npm run leadership` and open the network address printed by the server. For a rehearsal on one computer use `npm run leadership`. Local rooms end when the Node process stops.

For a public release, apply the migrations in `supabase/migrations` to the dedicated Signal Floor project and deploy the `signal-floor` function using `supabase/config.toml`. The function authenticates each participant with a room-specific seat token. Run `npm run build` and deploy the resulting `dist/` to the configured Firebase site. The build includes only the public client at `/signal-floor/`. To exercise a deployed room with the browser tests, set `SIGNAL_FLOOR_TEST_URL` to its public game URL and run `npm run test:leadership:e2e`.

## Choose how to facilitate

**Automatic narrator.** The host plays. Someone can signal **Need more context** or **Conditions changed** to the people at their station. The narrator also responds to a delayed first briefing, a blocked move, a returning runner, or a unit reaching its station. A runner on the floor receives floor prompts. Control learns what happened there through the people who return.

**Human coordinator.** Choose **I’ll coordinate** to take the observer seat. You see the board, the combined assignment and the round activity. Send a question to one team or everyone. Leave the moves and reports to the players. At the end you can bring the room back early, ask your own follow-ups and choose when to advance.

## Debrief and share

Everyone returns to the common room. The three questions move from what happened to what the teams understood differently, then to one real handoff they could change. An unanswered briefing, a request for context, a cart blocking a move, or an observation becoming stale changes which questions the room receives.

In automatic mode, the narrator picks up a participant’s written response and invites a perspective from another team. People can reply or pass. The question advances when everyone has taken a turn or 90 seconds after the first reply or pass. If the group moves on, use “Reply to” to answer an earlier question. A draft stays with its original question. A silent group gets another prompt and time to think. The host can advance or finish a discussion manually.

**Download group notes** saves the round outcome, questions, coordinator follow-ups and attributed common-room replies in a text file. Replays in the same session include earlier rounds. Control and relay players can prepare handoffs in private notebooks. Each notebook stays in its own browser tab.

For a second round, choose one change together. For example, tell the floor the intended outcome and the limits on its decisions, then agree what it should report back. After rotating roles, compare a particular decision from each round.
