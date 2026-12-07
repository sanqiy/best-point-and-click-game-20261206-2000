// puzzles.js — the three chain puzzles, each solved from the story, not by
// combining everything with everything.
//   1. The brass key opens the lamp-room door.
//   2. Oil + wick makes an oiled wick (see items.js).
//   3. The lens crank must be turned star -> gull -> home, the order the
//      keeper's letter gives. Only then will the lamp light.

export const LENS_MARKS = [
  { id: 'star', label: 'the North Star', hint: 'First: the North Star.' },
  { id: 'gull', label: 'the gull', hint: 'Then: the gull.' },
  { id: 'home', label: 'home', hint: 'Last: home.' },
];

/**
 * Turn the lens crank to one mark. Returns a result the UI can speak:
 * { ok, done, message } — ok means the turn was the next one in order,
 * done means the whole sequence is complete.
 */
export function turnLens(state, markId) {
  const expected = state.lensOrder[state.lensProgress];
  if (state.flags.lensAligned) {
    return { ok: true, done: true, message: 'The lens is already turning true. The light can be lit now.' };
  }
  if (markId === expected) {
    state.lensProgress++;
    state.lensLastTurn = markId;
    if (state.lensProgress >= state.lensOrder.length) {
      state.flags.lensAligned = true;
      return {
        ok: true,
        done: true,
        message: 'Click — the last mark falls into place. The great lens swings round and locks, true as the day it was built. Star, gull, home.',
      };
    }
    const next = LENS_MARKS.find((m) => m.id === state.lensOrder[state.lensProgress]);
    return { ok: true, done: false, message: `The crank turns to ${LENS_MARKS.find((m) => m.id === markId).label}. It holds. ${next.hint}` };
  }
  // Wrong mark: the lens slips back to the start, as the letter warned.
  state.lensProgress = 0;
  state.lensLastTurn = markId;
  return {
    ok: false,
    done: false,
    message: `The crank grinds and slips — the lens will not hold ${LENS_MARKS.find((m) => m.id === markId).label} out of turn. It swings back to the beginning. The letter said: star, gull, home.`,
  };
}

/** Can the lamp be lit right now? It needs the wick in and the lens true. */
export function lampReadiness(state) {
  if (!state.flags.wickInstalled) return 'The lamp is empty — there is no wick in it. A wick, soaked in oil, is what it needs.';
  if (!state.flags.lensAligned) return 'The wick is in, but the lens is not turned true. The crank must go star, gull, home — the letter says so.';
  return null; // ready
}

/** Light the lamp. Returns true when the game is won. */
export function lightLamp(state) {
  if (lampReadiness(state) !== null) return false;
  state.flags.lampLit = true;
  state.won = true;
  state.wonAt = Date.now();
  return true;
}
