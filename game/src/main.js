// Boot and the one loop: input is read every frame, Mara walks in fixed 1/60 s steps, and
// the renderer paints what is there. The game moves between three screens: title, play and
// the ending. Clicking a hotspot sends Mara walking to it first — she answers only when
// she arrives — which is the whole feel of a point-and-click game.
//
// ?seed=N fixes the decorative random seed. ?shot=start|play|puzzle|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.

import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createGameState, changeScene, elapsedSeconds, examine, isWon, stepWalk, takeItem, turnCrank, useItemOn, walkTo, SCENE_COTTAGE, SCENE_LAMP } from './state.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { visibleHotspots } from './scenes.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;
/** Seconds of lamplight the player watches before the ending screen appears. */
const END_DELAY = 1.4;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);
void createRandom(seed);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const renderer = createRenderer(canvas);

/** A fresh game in the same state object, so the input handlers keep working. */
function resetState(state) {
  const fresh = createGameState();
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const { state, screen } = stageShot(name);
  const time = 1.0;
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, time, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = createGameState();
  const input = createInput(canvas, state, {
    onConfirm() {
      audio.unlock();
      if (state.screen === SCREEN_TITLE) {
        startGame();
      } else if (state.screen === SCREEN_OVER) {
        restart();
      } else if (state.screen === SCREEN_PLAY) {
        const hotspots = visibleHotspots(state);
        const focused = hotspots[state.focusIndex];
        if (focused) activateHotspot(focused);
      }
    },
    onRestart() {
      restart();
    },
    onMute() {
      state.muted = audio.toggleMute();
    },
    onInventory(itemId) {
      audio.unlock();
      audio.click();
      state.selected = state.selected === itemId ? null : itemId;
    },
    onInventoryKey(index) {
      const itemId = state.inventory[index];
      if (itemId) {
        audio.click();
        state.selected = state.selected === itemId ? null : itemId;
      }
    },
    onCancel() {
      state.selected = null;
    },
    onHotspot(hotspot) {
      activateHotspot(hotspot);
    },
    onBackground(point) {
      audio.unlock();
      state.selected = null;
      if (point.y < 600 && !state.mara.walking) walkTo(state, point.x, null);
    },
  });

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    resetState(state);
    state.screen = SCREEN_PLAY;
    state.startedAt = Date.now();
    state.dialogue = 'Mara: The lamp is out, and a ship is coming in on the storm. Oil, matches, and the crank — in that order, if father is to be believed.';
    announce('Playing. The lamp is out, and a ship is coming.');
  }

  function restart() {
    startGame();
  }

  /** What happens when Mara arrives at a hotspot (or when the keyboard fires it at once). */
  function actOnHotspot(hotspot) {
    const id = hotspot.id;
    const selected = state.selected;
    state.selected = null;
    if (id === 'door') {
      audio.use();
      changeScene(state, SCENE_LAMP);
      return;
    }
    if (id === 'stairs') {
      audio.use();
      changeScene(state, SCENE_COTTAGE);
      return;
    }
    if (id === 'oilcan' || id === 'matches') {
      audio.pickup();
      takeItem(state, id === 'oilcan' ? 'oil' : 'matches');
      return;
    }
    if (selected !== null) {
      const result = useItemOn(state, selected, id);
      if (result === 'success') audio.use();
      else if (result === 'light') audio.triumph();
      else audio.denied();
      return;
    }
    if (id === 'crank') {
      const result = turnCrank(state);
      if (result === 'success') audio.use();
      else audio.denied();
      return;
    }
    audio.click();
    examine(state, id);
  }

  function activateHotspot(hotspot) {
    if (state.screen !== SCREEN_PLAY || state.mara.walking) return;
    audio.unlock();
    state.clicks += 1;
    const keyboard = state.hover === null;
    if (keyboard) {
      // The keyboard fires at once: Mara is already standing where the focus ring is.
      actOnHotspot(hotspot);
      return;
    }
    walkTo(state, hotspot.anchorX, () => actOnHotspot(hotspot));
  }

  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      if (state.screen === SCREEN_PLAY) stepWalk(state, STEP);
      accumulator -= STEP;
    }
    if (state.screen === SCREEN_PLAY && isWon(state) && Date.now() - state.finishedAt > END_DELAY * 1000) {
      state.screen = SCREEN_OVER;
      const seconds = elapsedSeconds(state);
      const best = readBest();
      if (best === 0 || seconds < best) saveBest(seconds);
      announce('The lamp is lit. The ship is safe.');
    }
    renderer.draw(state, state.screen, now / 1000, input.mouse);
  }

  announce('The Last Light of Gull Rock. Click or press Enter to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
