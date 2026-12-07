// dialogue.js — every spoken line, and Bram's memory.
// Bram the fisherman remembers what Mara has done: what he says depends on
// the flags in state, so the same hotspot talks differently as the story moves.

export const SPEAKERS = {
  mara: 'Mara',
  bram: 'Old Bram',
  narrator: '—',
};

/** Push lines onto the dialogue queue; main.js shows them one at a time. */
export function say(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text });
}

/** Bram's greeting, chosen by what Mara has already done. `firstMeeting` is
 * true the first time Mara ever talks to him, whatever else she has done. */
export function bramLines(state, firstMeeting = false) {
  const f = state.flags;
  if (firstMeeting) {
    return [
      ['bram', 'Mara? Little Mara, all grown and back on the cliff? I watched you leave on the morning boat, ten years gone.'],
      ['mara', 'The light went out, Bram. The ships come at dawn, and nobody is keeping the lamp.'],
      ['bram', 'Aye. Your father kept it thirty years, and the sea has missed him every night since. The key hangs by the cottage door — it was always yours, girl. Go on. I will keep the gulls off your path.'],
    ];
  }
  if (f.lampLit) {
    return [
      ['bram', 'There she burns! I saw the beam turn from my boat, Mara. Your father would have stood right here and cried, and pretended it was the wind.'],
      ['mara', 'He kept the lamp for thirty years. I only had to come home.'],
      ['bram', 'Home is the whole of it. The ships will see it by dawn. Go on up and watch it turn — you earned the view.'],
    ];
  }
  if (f.lensAligned) {
    return [
      ['bram', 'The lens is turning true? Then all that is left is the flame. Light it, Mara. Light it and let the sea remember us.'],
    ];
  }
  if (f.wickInstalled) {
    return [
      ['bram', 'Wick in the lamp, is it? Then the lens is next. Your father\'s letter has the turning — star, gull, home. He made me memorize it, the old fox.'],
    ];
  }
  if (f.letterRead) {
    return [
      ['bram', 'So you read it at last. He wrote that letter the winter his hands got too stiff for the crank. "Star, gull, home," he said. "If she ever comes back, tell her the lens remembers."'],
      ['mara', 'Star, gull, home. The crank has those three marks. I can work with that.'],
      ['bram', 'And mind the wick — a dry wick burns out before the ships are in sight. Soak it in oil first. There is a can in the cottage, if the mice left any.'],
    ];
  }
  if (f.hasKey) {
    return [
      ['bram', 'You found the key, then. It hung by the cottage door since before you were born. The lamp room is yours to open — but read the letter first, Mara. The lens turns a particular way.'],
      ['mara', 'A particular way?'],
      ['bram', 'Your father\'s way. The letter says it plain. He never trusted my memory, and he was right not to.'],
    ];
  }
  // Met before, nothing new to report: a quiet nudge back to the task.
  return [
    ['bram', 'Back again, Mara. The key is still on its hook in the cottage — your father never locked a door against his own blood. Take it, and take your time. The dark can wait a little.'],
  ];
}

/** First-read lines for the letter, the story's central clue. */
export function letterLines() {
  return [
    ['narrator', 'The letter is in her father\'s hand, the ink gone brown with age. "My dear Mara — if you are reading this, the light has gone out and I am gone with it."'],
    ['narrator', '"The lamp is simple, but the lens is proud. Turn the crank to the marks in their order, as the ships come home: first the North Star, then the gull, then home. Star, gull, home. The lens remembers the order. Soak the wick, or it will die before dawn."'],
    ['mara', 'Star, gull, home. All right, Father. Star, gull, home.'],
  ];
}

/** Short examine lines for the scenery hotspots. */
export const EXAMINE = {
  cottageWindow:
    'The window looks over the cliff and the black sea. Somewhere out there, the ships are coming at dawn — and the light is dark.',
  fireplace:
    'Cold ash, and a kettle that has not boiled in ten years. Her father\'s chair still faces the fire, as if he only stepped out.',
  tidepool:
    'A pool of seawater caught between the rocks, full of tiny crabs going about their business. The sea keeps its own time.',
  gullNest:
    'A gull\'s nest tucked in the rocks, lined with rope and one bright shell. The gull watches Mara with one suspicious eye.',
  lanternPost:
    'The path lamp, unlit. Its glass is cracked from the last storm, but the post still stands straight. Like father, like lamp.',
  lampRoomWindow:
    'From up here the whole coast is laid out — the cottage small below, the path, Bram\'s boat, and the sea going on forever.',
  stairsDown:
    'The iron stairs wind down into the dark of the tower. The way back to the cliff path.',
  cottageDoorBack:
    'The cottage door, warm lamplight spilling out of it. Home, for tonight at least.',
};
