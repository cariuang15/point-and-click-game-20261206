// Every line of dialogue in the game. Tomas remembers what Mara has already done: his
// greeting changes with the flags, so a player who comes back hears a man who was paying
// attention, not a recording. Mara's own lines are her thoughts aloud.

/** Tomas's greeting, chosen by how far Mara has got. */
export function tomasLine(state) {
  const f = state.flags;
  if (f.lampLit) return 'Tomas: There she burns, lass. There she burns.';
  if (f.wickUp && f.lampFilled) return 'Tomas: Wick up and reservoir full — now give her a flame, and be quick. The ship is close.';
  if (f.crankOiled && !f.wickUp) return 'Tomas: The crank turns now. Raise the wick before you light her, or she will smoke herself out.';
  if (f.hasOil && f.hasMatches) return 'Tomas: Oil and matches both. Up the stairs, lass — and mind the crank. It has been stuck since the spring gales.';
  if (f.hasOil && !f.hasMatches) return 'Tomas: You have the oil. The matches are in the drawer by the door — mind the damp, they strike only when dry.';
  if (!f.hasOil && f.hasMatches) return 'Tomas: Matches in hand. The oil can is on the shelf, where it has always been.';
  if (f.readNote) return 'Tomas: Your father wrote that note the night he first kept the light. He would be proud, lass.';
  if (f.talkedTomas) return 'Tomas: The lamp, Mara. The lamp. A ship is coming in on this storm, and Gull Rock does not forgive a dark night.';
  return 'Tomas: The lamp is out, Mara, and a ship is making for the rocks. The oil can is on the shelf, the matches in the drawer — and the crank up top has been stuck since spring.';
}

/** What Mara says when she looks at something, with no item selected. */
export function lookLine(id, state) {
  const f = state.flags;
  switch (id) {
    case 'oilcan':
      return 'Mara: The oil can — full, and it smells of the sea.';
    case 'matches':
      return 'Mara: Father\'s matches. Dry, thank the saints.';
    case 'note':
      return 'Mara: "Oil the crank, raise the wick, fill the lamp — then, and only then, a flame." Father\'s hand, plain as day.';
    case 'tomas':
      return 'Mara: Old Tomas, keeping the fire as he has for forty years.';
    case 'window':
      return 'Mara: Rain like needles, and somewhere out there a ship feeling its way to the rocks.';
    case 'fireplace':
      return 'Mara: The fire is warm, but it cannot light the lamp. That is my job tonight.';
    case 'door':
      return 'Mara: The stair to the lamp room. Ninety-seven steps, and every one of them mine tonight.';
    case 'lamp':
      if (f.lampLit) return 'Mara: She burns bright enough to be seen from the mainland.';
      if (f.lampFilled && f.wickUp) return 'Mara: Wick up, reservoir full. She only wants a flame now.';
      if (f.lampFilled) return 'Mara: The reservoir is full, but the wick is still down.';
      if (f.wickUp) return 'Mara: The wick is up — but the reservoir is dry as bone.';
      return 'Mara: The great lamp, cold and dark. The wick is down and the reservoir is dry.';
    case 'crank':
      if (f.wickUp) return 'Mara: The crank stands where I left it — the wick is raised.';
      if (f.crankOiled) return 'Mara: The crank turns freely now, oiled and willing.';
      return 'Mara: The crank that raises the wick — rusted solid. It will not budge without oil.';
    case 'lens':
      return 'Mara: The great lens, cut like a jewel. When the lamp burns, this is what throws her light to sea.';
    case 'sea':
      return f.lampLit
        ? 'Mara: The ship is turning — she saw the light. She is safe.'
        : 'Mara: A light out there, low on the water. The ship. She is closer than I feared.';
    case 'stairs':
      return 'Mara: The stairs down to the cottage, warm and waiting.';
    default:
      return 'Mara: Nothing more to see there.';
  }
}

/** What Mara says when she tries to use an item where it does not belong. */
export function misuseLine(itemId, hotspotId, state) {
  const f = state.flags;
  if (itemId === 'matches' && hotspotId === 'lamp') {
    if (!f.lampFilled) return 'Mara: No — the reservoir is dry. A match would only mock me.';
    if (!f.wickUp) return 'Mara: The wick is still down. A flame would catch nothing.';
  }
  if (itemId === 'matches' && hotspotId === 'crank') return 'Mara: A match will not free rust. The crank wants oil.';
  if (itemId === 'matches' && hotspotId === 'tomas') return 'Mara: Tomas just chuckles. "Save your matches for the lamp, lass."';
  if (itemId === 'oil' && hotspotId === 'lamp' && f.lampFilled) return 'Mara: The reservoir is already full. No sense in spilling good oil.';
  if (itemId === 'oil' && hotspotId === 'tomas') return 'Mara: "Oil is for the lamp, not for old men," Tomas says, and goes back to his pipe.';
  if (itemId === 'oil' && hotspotId === 'fireplace') return 'Mara: Oil on an open fire? I would rather not burn the cottage down.';
  return 'Mara: That will not work here.';
}

/** The line spoken when a puzzle step succeeds. */
export function successLine(kind) {
  switch (kind) {
    case 'oil-crank':
      return 'Mara: There — the oil works its way in. The crank turns!';
    case 'turn-crank':
      return 'Mara: The wick rises, slow and steady. Now the lamp can breathe.';
    case 'fill-lamp':
      return 'Mara: The reservoir fills, dark and gleaming. She is ready for a flame.';
    case 'light-lamp':
      return 'Mara: She catches! The lamp of Gull Rock burns again!';
    default:
      return 'Mara: Done.';
  }
}

export const TITLE_LINES = [
  'The Last Light of Gull Rock',
  'A point-and-click tale in two rooms. The lamp is out, a ship is coming, and the night is yours.',
];

export const END_LINES = {
  heading: 'The ship is safe.',
  body: 'The beam of Gull Rock sweeps the storm, and the ship turns for open water. Mara stands in the lamplight — keeper, for tonight, of the last light.',
};
