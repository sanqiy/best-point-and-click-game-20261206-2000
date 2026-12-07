// scenes.js — the three places Mara walks between, and their hotspots.
// A hotspot is { id, x, y, r, label, walkX, when, kind }:
//   x,y,r — where it sits and how big the click target is (scene pixels)
//   label — what the hover tooltip says (a string, or a function of state)
//   walkX — where Mara walks to before she uses it
//   when  — optional predicate: the hotspot only exists while it is true
//   kind  — what main.js does with it: take / read / talk / door / examine /
//           crank / mark / lamp
// Nothing here draws anything; render.js paints the scenes from these.

export const SCENE_INFO = {
  cottage: { name: 'The Cottage', groundY: 566 },
  cliff: { name: 'The Cliff Path', groundY: 586 },
  lamp: { name: 'The Lamp Room', groundY: 606 },
};

const always = () => true;

export const SCENES = {
  cottage: {
    id: 'cottage',
    hotspots: [
      {
        id: 'letter', x: 336, y: 428, r: 46, walkX: 420,
        label: (s) => (s.flags.letterRead ? 'The letter (read)' : 'A letter on the desk'),
        kind: 'read',
      },
      {
        id: 'oilcan', x: 528, y: 470, r: 44, walkX: 560,
        label: 'An oil can',
        kind: 'take',
        when: (s) => !s.flags.oilTaken,
      },
      {
        id: 'drawer', x: 886, y: 452, r: 48, walkX: 860,
        label: (s) => (s.flags.wickTaken ? 'The open drawer' : 'A drawer, stuck shut'),
        kind: 'take',
        when: (s) => !s.flags.wickTaken,
      },
      {
        id: 'key', x: 1124, y: 326, r: 40, walkX: 1060,
        label: 'A brass key on its hook',
        kind: 'take',
        when: (s) => !s.flags.hasKey,
      },
      {
        id: 'door', x: 1196, y: 470, r: 62, walkX: 1150,
        label: 'The door, out to the cliff path',
        kind: 'door',
      },
      {
        id: 'window', x: 648, y: 296, r: 72, walkX: 640,
        label: 'The window, over the sea',
        kind: 'examine',
      },
      {
        id: 'fireplace', x: 148, y: 470, r: 64, walkX: 240,
        label: 'The cold fireplace',
        kind: 'examine',
      },
    ],
  },

  cliff: {
    id: 'cliff',
    hotspots: [
      {
        id: 'bram', x: 424, y: 452, r: 66, walkX: 520,
        label: 'Old Bram, the fisherman',
        kind: 'talk',
      },
      {
        id: 'lighthouseDoor', x: 1070, y: 512, r: 58, walkX: 990,
        label: (s) => (s.flags.doorUnlocked ? 'The lamp-room door (open)' : 'The lamp-room door (locked)'),
        kind: 'door',
      },
      {
        id: 'gullNest', x: 178, y: 516, r: 48, walkX: 260,
        label: "A gull's nest in the rocks",
        kind: 'examine',
      },
      {
        id: 'lanternPost', x: 762, y: 436, r: 44, walkX: 720,
        label: 'The unlit path lamp',
        kind: 'examine',
      },
      {
        id: 'tidepool', x: 606, y: 600, r: 48, walkX: 600,
        label: 'A tide pool between the rocks',
        kind: 'examine',
      },
      {
        id: 'cottageDoor', x: 76, y: 470, r: 58, walkX: 130,
        label: 'Back to the cottage',
        kind: 'door',
      },
    ],
  },

  lamp: {
    id: 'lamp',
    hotspots: [
      {
        id: 'lamp', x: 640, y: 296, r: 84, walkX: 640,
        label: (s) => {
          if (s.flags.lampLit) return 'The lamp, burning bright';
          if (!s.flags.wickInstalled) return 'The great lamp (no wick)';
          if (!s.flags.lensAligned) return 'The great lamp (lens untrue)';
          return 'The great lamp — light it!';
        },
        kind: 'lamp',
      },
      {
        id: 'markStar', x: 534, y: 190, r: 38, walkX: 560,
        label: 'Crank mark: the North Star',
        kind: 'mark',
      },
      {
        id: 'markGull', x: 746, y: 190, r: 38, walkX: 720,
        label: 'Crank mark: the gull',
        kind: 'mark',
      },
      {
        id: 'markHome', x: 640, y: 146, r: 38, walkX: 640,
        label: 'Crank mark: home',
        kind: 'mark',
      },
      {
        id: 'lampWindow', x: 152, y: 300, r: 66, walkX: 260,
        label: 'The lamp-room window',
        kind: 'examine',
      },
      {
        id: 'stairsDown', x: 1156, y: 560, r: 58, walkX: 1100,
        label: 'The stairs, down to the cliff',
        kind: 'door',
      },
    ],
  },
};

/** Hotspots that exist right now in a scene, in draw order. */
export function visibleHotspots(state, sceneId) {
  return SCENES[sceneId].hotspots.filter((h) => (h.when ?? always)(state));
}

/** The label the hover tooltip shows for a hotspot. */
export function hotspotLabel(state, hotspot) {
  return typeof hotspot.label === 'function' ? hotspot.label(state) : hotspot.label;
}

/** Find the hotspot under a scene point, nearest first. */
export function hotspotAt(state, sceneId, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const h of visibleHotspots(state, sceneId)) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d <= h.r && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}
