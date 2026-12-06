// The staged scenes behind ?shot=start|play|puzzle|end. Each one puts the real game state
// where a player would really be — inventory, flags, dialogue and all — so the screenshots
// are honest frames of the game itself, and the same seed always gives the same frame.

import { SCENE_COTTAGE, SCENE_LAMP, createGameState } from './state.js';
import { SCREEN_OVER, SCREEN_PLAY } from './render.js';

/**
 * Build the state for a named shot and return the screen to draw over it. Any other name
 * is the title screen.
 */
export function stageShot(name) {
  const state = createGameState();
  state.staging = true;
  state.screen = 'play';
  state.startedAt = Date.now();
  state.mara.bob = 0;
  if (name === 'start') {
    state.scene = SCENE_COTTAGE;
    state.flags.talkedTomas = true;
    state.flags.hasOil = true;
    state.flags.hasMatches = true;
    state.inventory = ['oil', 'matches'];
    state.mara.x = 470;
    state.mara.targetX = 470;
    state.dialogue = 'Tomas: Oil and matches both. Up the stairs, lass — and mind the crank. It has been stuck since the spring gales.';
    return { state, screen: SCREEN_PLAY };
  }
  if (name === 'play') {
    state.scene = SCENE_LAMP;
    state.flags.talkedTomas = true;
    state.flags.hasOil = true;
    state.flags.hasMatches = true;
    state.inventory = ['oil', 'matches'];
    state.mara.x = 780;
    state.mara.targetX = 780;
    state.dialogue = 'Mara: The crank that raises the wick — rusted solid. It will not budge without oil.';
    return { state, screen: SCREEN_PLAY };
  }
  if (name === 'puzzle') {
    state.scene = SCENE_LAMP;
    state.flags.talkedTomas = true;
    state.flags.hasOil = true;
    state.flags.hasMatches = true;
    state.flags.crankOiled = true;
    state.flags.wickUp = true;
    state.flags.lampFilled = true;
    state.inventory = ['oil', 'matches'];
    state.selected = 'matches';
    state.mara.x = 560;
    state.mara.targetX = 560;
    state.dialogue = 'Mara: Wick up, reservoir full. Now — a flame.';
    return { state, screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    state.scene = SCENE_LAMP;
    state.flags.lampLit = true;
    state.startedAt = Date.now() - 214000;
    state.finishedAt = Date.now();
    state.clicks = 23;
    return { state, screen: SCREEN_OVER };
  }
  return { state, screen: SCREEN_PLAY };
}
