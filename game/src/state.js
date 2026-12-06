// The game's state and its rules: two rooms, two carried objects, and a lamp that only
// lights when its story has been followed — oil the crank, raise the wick, fill the lamp,
// then a flame. Nothing here touches the canvas; the renderer only reads this state.

import { lookLine, misuseLine, successLine, tomasLine } from './dialogue.js';
import { WALK_SPEED, STAND_OFF } from './config.js';

export const SCENE_COTTAGE = 'cottage';
export const SCENE_LAMP = 'lamp';

/** Where Mara stands when a scene opens, and how far she may walk in it. */
export const FLOOR = {
  cottage: { y: 470, minX: 90, maxX: 1190 },
  lamp: { y: 470, minX: 90, maxX: 1190 },
};

export function createGameState() {
  return {
    screen: 'title',
    scene: SCENE_COTTAGE,
    /** The flags the story remembers; Tomas reads these when Mara talks to him. */
    flags: {
      talkedTomas: false,
      hasOil: false,
      hasMatches: false,
      readNote: false,
      crankOiled: false,
      wickUp: false,
      lampFilled: false,
      lampLit: false,
    },
    inventory: [],
    selected: null,
    dialogue: null,
    /** Mara's walk: she goes to a hotspot before she uses it. */
    mara: { x: 640, targetX: 640, walking: false, facing: 1, bob: 0 },
    /** The action waiting for Mara to arrive. */
    pending: null,
    hover: null,
    focusIndex: 0,
    startedAt: 0,
    finishedAt: 0,
    clicks: 0,
    muted: false,
    /** True while a staged screenshot scene is shown; the renderer then highlights every hotspot. */
    staging: false,
    /** A pending scene change, counted down in seconds after Mara reaches the door. */
    sceneChange: null,
  };
}

/** The line currently spoken, or null when the dialogue bar is empty. */
export function setDialogue(state, text) {
  state.dialogue = text;
}

/** Mara walks toward `x`, then `onArrive` runs. While she walks, clicks queue nothing. */
export function walkTo(state, x, onArrive) {
  const floor = FLOOR[state.scene];
  const clamped = Math.max(floor.minX, Math.min(floor.maxX, x));
  state.mara.targetX = clamped;
  state.mara.facing = clamped >= state.mara.x ? 1 : -1;
  state.mara.walking = true;
  state.pending = onArrive;
}

/** Advance the walk by `dt` seconds; run the pending action the moment Mara arrives. */
export function stepWalk(state, dt) {
  const mara = state.mara;
  if (!mara.walking) return;
  const distance = mara.targetX - mara.x;
  const step = WALK_SPEED * dt;
  if (Math.abs(distance) <= step) {
    mara.x = mara.targetX;
    mara.walking = false;
    mara.bob = 0;
    const pending = state.pending;
    state.pending = null;
    if (pending) pending();
    return;
  }
  mara.x += Math.sign(distance) * step;
  mara.bob += dt * 10;
}

/** The one line the player sees when they click a hotspot with nothing selected. */
export function examine(state, hotspotId) {
  if (hotspotId === 'tomas') {
    // Read the line before marking the talk: the first greeting is the long one.
    const line = tomasLine(state);
    state.flags.talkedTomas = true;
    setDialogue(state, line);
    return 'talk';
  }
  setDialogue(state, lookLine(hotspotId, state));
  return 'look';
}

/** Take an object from the room into the inventory strip. */
export function takeItem(state, itemId) {
  if (itemId === 'oil') state.flags.hasOil = true;
  if (itemId === 'matches') state.flags.hasMatches = true;
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
  setDialogue(
    state,
    itemId === 'oil'
      ? 'Mara: The oil can — full, and it smells of the sea.'
      : 'Mara: Father\'s matches. Dry, thank the saints.',
  );
  return 'take';
}

/** Turn the crank: only once it has been oiled, and only while the wick is still down. */
export function turnCrank(state) {
  if (state.flags.wickUp) {
    setDialogue(state, 'Mara: The wick is already raised.');
    return 'denied';
  }
  if (!state.flags.crankOiled) {
    setDialogue(state, 'Mara: Stuck fast — rusted solid. It needs oil before it will turn.');
    return 'denied';
  }
  state.flags.wickUp = true;
  setDialogue(state, successLine('turn-crank'));
  return 'success';
}

/** Use the selected inventory item on a hotspot. Returns 'success', 'denied' or 'take'. */
export function useItemOn(state, itemId, hotspotId) {
  const f = state.flags;
  if (itemId === 'oil' && hotspotId === 'crank' && !f.crankOiled) {
    f.crankOiled = true;
    setDialogue(state, successLine('oil-crank'));
    return 'success';
  }
  if (itemId === 'oil' && hotspotId === 'lamp' && !f.lampFilled) {
    f.lampFilled = true;
    setDialogue(state, successLine('fill-lamp'));
    return 'success';
  }
  if (itemId === 'matches' && hotspotId === 'lamp') {
    if (!f.lampFilled) {
      setDialogue(state, misuseLine(itemId, hotspotId, state));
      return 'denied';
    }
    if (!f.wickUp) {
      setDialogue(state, misuseLine(itemId, hotspotId, state));
      return 'denied';
    }
    f.lampLit = true;
    state.finishedAt = Date.now();
    setDialogue(state, successLine('light-lamp'));
    return 'light';
  }
  setDialogue(state, misuseLine(itemId, hotspotId, state));
  return 'denied';
}

/** Change rooms after Mara reaches the door or the stairs. */
export function changeScene(state, scene) {
  state.scene = scene;
  state.mara.x = scene === SCENE_LAMP ? 200 : 1060;
  state.mara.targetX = state.mara.x;
  state.mara.walking = false;
  state.pending = null;
  state.focusIndex = 0;
  state.hover = null;
  setDialogue(
    state,
    scene === SCENE_LAMP
      ? 'Mara: Ninety-seven steps up, and the lamp room smells of cold brass and rain.'
      : 'Mara: Back in the warm cottage. The fire has not gone out — nor have I.',
  );
}

/** Seconds since the game started, or the finishing time once the lamp is lit. */
export function elapsedSeconds(state) {
  if (state.startedAt === 0) return 0;
  const end = state.finishedAt || Date.now();
  return Math.max(0, Math.round((end - state.startedAt) / 1000));
}

/** True once the lamp burns and the ending may be shown. */
export function isWon(state) {
  return state.flags.lampLit;
}
