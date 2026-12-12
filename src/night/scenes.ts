import type { Speaker } from './Cast.tsx';
import type { Outcomes } from './book.ts';
import { contacts, stamp, type Inputs } from './watch/model.ts';

export const roles: Record<Speaker, string> = {
  Iona: 'Keeper of the sound',
  Mara: 'Ferry captain',
  Lio: 'Lantern maker',
  Pip: 'Clockwork assistant',
  Sera: 'Harbour keeper',
  Kit: 'Lio’s sister',
  Neri: 'Island archivist',
};
export const actions = [
  'Investigate the pier',
  'Rig the Manta',
  'Plot a radio link',
  'Take the controls',
  'Repair the press',
  'Compare crossings',
];
type Scene = { where: string; frame: string; voices: [Speaker, string][] };
export function scene(act: number, o: Outcomes): Scene {
  const { finding: a, salvage: b, relay: c, service: d, ending: e } = o;
  switch (act) {
    case 0:
      return {
        where: '16:40 · Pier 9',
        frame:
          'You’re Iona Vale. Tonight, eight lantern makers take the last ferry home to Drift. On Drift, Kit’s ninth lamp tells their families all eight are aboard.',
        voices: [
          [
            'Mara',
            'Eight on my board. Four on my deck. Yesterday I sailed without Lio and three others. Iona, play back the rehearsal before I take anyone out tonight.',
          ],
          [
            'Lio',
            'Kit folds a little door into every lantern for the last one home. I could see hers burning across the water while I was still waiting for the lift.',
          ],
          [
            'Neri',
            'The two clocks disagree. The ferry horn is on both tapes. Start there and we’ll see just what that light meant.',
          ],
        ],
      };
    case 1:
      return {
        where: '17:30 · The recovery dock',
        frame:
          'The gate fooled Kit. Lio missed the boat by ' +
          a!.late +
          ' seconds. To send a count from the deck, you need the old transmitter. It went overboard in this morning’s swell.',
        voices: [
          [
            'Pip',
            'I found its brass casing under the pier. My little submarine can bring it up. Every instrument I bolt on leaves less power to get home.',
          ],
          [
            'Sera',
            'I’m at the ' +
              a!.proof +
              '. ' +
              (a!.proof === 'gate'
                ? 'I can open the lower passage to the spare cell. I can’t see the deck from here.'
                : 'I can open the upper passage. Come back this way to dodge the current.'),
          ],
          [
            'Lio',
            'Out here, messages get lost between gusts. If you give the transmitter a memory, I can send my name again.',
          ],
        ],
      };
    case 2:
      return {
        where: '18:50 · Breakwater Point',
        frame:
          'The deck transmitter is back. ' +
          (b!.spare
            ? 'Your extra cell gives the radio crew a sixth unit of power.'
            : 'Five cells remain for the radio crew.') +
          (b!.buffer
            ? ' Mara’s transmitter can retry a missed message.'
            : ' There’s no memory for missed receipts.'),
        voices: [
          [
            'Sera',
            'The squall is cutting across the sound. Draw a path for the signal. Then pull a relay out and see what Kit can still hear.',
          ],
          [
            'Kit',
            'Pip sent me two copies of the same message. I heard them both, which is lovely. It still only means one Pip.',
          ],
          [
            'Pip',
            'If both routes pass through the same rock, one bad relay can silence the pair. Check the clock too. A late message can cost us the bus.',
          ],
        ],
      };
    case 3:
      return {
        where: '20:00 · Pine dispatch',
        frame:
          'The radio trial took up to ' +
          c!.lag +
          ' seconds. ' +
          (c!.backup
            ? 'With a second route proven, the crew can check tickets ahead of time.'
            : 'With one proven path, allow ' + Math.max(0, c!.lag - 4) + ' extra seconds at the pier.') +
          ' The last ferry is due out at 20:10.',
        voices: [
          [
            'Lio',
            'Jun, Sol, Fen and I need the lift. Give us a head start, will you? If we’re late, Mara can wait a little. The bus on Drift won’t.',
          ],
          [
            'Mara',
            'Eight neighbours need to reach the pier too. Keep an eye on them while you move our makers across.',
          ],
          [
            'Iona',
            'An early train can still feed a queue. I’ll follow the last person all the way to the deck before I call this a good timetable.',
          ],
        ],
      };
    case 4:
      return {
        where: '20:08 · Drift lamp room',
        frame:
          'All eight make your timetable. The ferry will sail at ' +
          stamp(d!.departure) +
          '. Kit’s press still turns eight scraps of paper into a light. Fix it before the records arrive.',
        voices: [
          [
            'Kit',
            'I’ve taken the flame out. Show me the press can tell eight names from eight messages. Then put me through to my sister. The lantern parade ends at 20:10:20.',
          ],
          [
            'Neri',
            'Try yesterday’s tape first. Keep the four people who really boarded, even though the light must stay dark. Then try echoes and stamps from a different trip.',
          ],
          [
            'Sera',
            'I’m still at the ' +
              a!.proof +
              '. ' +
              (a!.proof === 'deck'
                ? 'When Lio boards I can send a signed deck slip.'
                : 'I can tell you when Lio came through the gate. The deck is out of sight.'),
          ],
        ],
      };
    default:
      return {
        where: stamp(e!.litAt) + ' · Drift Island',
        frame:
          'Eight aboard. The bus is waiting. ' +
          contacts(o as Inputs)[e!.source].name +
          ' brought the missing proof ' +
          (e!.onTime
            ? e!.slack
              ? e!.slack + ' seconds before the bell.'
              : 'at the bell.'
            : Math.abs(e!.slack) + ' seconds after the bell.'),
        voices: [
          [
            'Kit',
            e!.onTime
              ? 'There she is! Lio’s waving a scrap of gold out the window. I’ve opened the paper door I fold for the last one home. Now all nine lights can cross the water together.'
              : 'The parade went round the point without us. I kept the wick dry. Then your message came, and Lio saw the first light go up just for her.',
          ],
          [
            'Lio',
            'I used to think that little door was for the last person home. Now I think it’s for whoever stays up waiting.',
          ],
          [
            'Iona',
            'We got them home. Could we lose a relay and still have lit the lamp in time? I kept the log. Change one decision and try the same night again.',
          ],
        ],
      };
  }
}
