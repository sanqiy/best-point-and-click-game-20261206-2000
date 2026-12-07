// input.js — mouse + keyboard, translated into scene coordinates.
// The canvas is a fixed 1280x720, so a click maps straight onto the scene.

export function createInput() {
  return {
    mouseX: 0,
    mouseY: 0,
    clickQueue: [], // {x, y} scene clicks waiting to be handled
    keyQueue: [], // pressed keys waiting to be handled
  };
}

/** Attach listeners to the canvas and the window. */
export function attachInput(input, canvas) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((e.clientX - rect.left) / rect.width) * 1280;
    input.mouseY = ((e.clientY - rect.top) / rect.height) * 720;
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouseX = -100;
    input.mouseY = -100;
  });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.clickQueue.push({
      x: ((e.clientX - rect.left) / rect.width) * 1280,
      y: ((e.clientY - rect.top) / rect.height) * 720,
    });
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keyQueue.push(e.key.toLowerCase());
  });
}

/** Take and clear all queued clicks. */
export function drainClicks(input) {
  const clicks = input.clickQueue;
  input.clickQueue = [];
  return clicks;
}

/** Take and clear all queued keys. */
export function drainKeys(input) {
  const keys = input.keyQueue;
  input.keyQueue = [];
  return keys;
}
