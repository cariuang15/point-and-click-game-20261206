// Mouse and keyboard input, translated into game events. This file knows nothing about the
// puzzle rules: it only turns a click into a logical canvas position and a key into a named
// action, and hands both to main.js.

import { FIELD } from './config.js';
import { hotspotAt, visibleHotspots } from './scenes.js';
import { MUTE_BUTTON } from './render.js';

/** The inventory slots' hit boxes, matching the renderer's layout. */
function inventorySlotAt(state, x, y) {
  if (y < FIELD.inventoryY + 8 || y > FIELD.inventoryY + 56) return null;
  for (let index = 0; index < state.inventory.length; index += 1) {
    const slotX = 620 + index * 150;
    if (x >= slotX - 60 && x <= slotX + 80) return state.inventory[index];
  }
  return null;
}

function muteButtonAt(x, y) {
  return x >= MUTE_BUTTON.x && x <= MUTE_BUTTON.x + MUTE_BUTTON.w && y >= MUTE_BUTTON.y && y <= MUTE_BUTTON.y + MUTE_BUTTON.h;
}

/** Logical canvas coordinates for a pointer event, whatever the canvas's screen size. */
function logicalPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
    y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
  };
}

export function createInput(canvas, state, handlers) {
  let mouse = { x: -100, y: -100 };

  function updateHover(point) {
    mouse = point;
    if (state.screen !== 'play') {
      state.hover = null;
      canvas.style.cursor = 'default';
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    const slot = hotspot === null ? inventorySlotAt(state, point.x, point.y) : null;
    state.hover = hotspot;
    canvas.style.cursor = hotspot !== null || slot !== null || muteButtonAt(point.x, point.y) ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => updateHover(logicalPoint(canvas, event)));

  canvas.addEventListener('click', (event) => {
    const point = logicalPoint(canvas, event);
    updateHover(point);
    if (muteButtonAt(point.x, point.y)) {
      handlers.onMute();
      return;
    }
    if (state.screen === 'title') {
      handlers.onConfirm();
      return;
    }
    if (state.screen === 'end') {
      handlers.onConfirm();
      return;
    }
    const slot = inventorySlotAt(state, point.x, point.y);
    if (slot !== null) {
      handlers.onInventory(slot);
      return;
    }
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot !== null) {
      handlers.onHotspot(hotspot);
      return;
    }
    handlers.onBackground(point);
  });

  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    handlers.onCancel();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const hotspots = visibleHotspots(state);
    switch (event.key) {
      case 'Enter':
      case ' ':
        event.preventDefault();
        handlers.onConfirm();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        if (state.screen === 'play' && hotspots.length > 0) {
          state.focusIndex = (state.focusIndex - 1 + hotspots.length) % hotspots.length;
          state.hover = null;
        }
        break;
      case 'ArrowRight':
      case 'ArrowDown':
      case 'Tab':
        event.preventDefault();
        if (state.screen === 'play' && hotspots.length > 0) {
          state.focusIndex = (state.focusIndex + 1) % hotspots.length;
          state.hover = null;
        }
        break;
      case '1':
      case '2':
        if (state.screen === 'play') handlers.onInventoryKey(Number(event.key) - 1);
        break;
      case 'Escape':
        handlers.onCancel();
        break;
      case 'm':
      case 'M':
        handlers.onMute();
        break;
      case 'r':
      case 'R':
        if (state.screen === 'end') handlers.onRestart();
        break;
      default:
        break;
    }
  });

  return {
    /** The mouse position in logical coordinates, for the hover label. */
    get mouse() {
      return mouse;
    },
  };
}
