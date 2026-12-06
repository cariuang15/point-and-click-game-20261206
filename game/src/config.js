// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
// The scene occupies the top 600 px; a dialogue bar sits at 600-656 and the inventory
// strip at 656-720.

export const FIELD = { width: 1280, height: 720, sceneHeight: 600, dialogueY: 600, inventoryY: 656 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Mara's walking speed across the floor, in logical pixels per second. */
export const WALK_SPEED = 300;

/** How far, in pixels, Mara stands from a hotspot's anchor while she uses it. */
export const STAND_OFF = 70;

export const PALETTE = {
  // Night sea and sky.
  skyTop: '#0b1e3a',
  skyMid: '#16324f',
  skyLow: '#274b63',
  sea: '#0e2a3d',
  seaLight: '#1d4a5e',
  moon: '#f4e9c8',
  // Cottage interior.
  wall: '#4a3423',
  wallDark: '#3a2818',
  floor: '#5d4128',
  floorDark: '#4a3018',
  fireGlow: '#ff9a3c',
  fireCore: '#ffd27a',
  lampWarm: '#ffc46b',
  // Characters.
  maraShawl: '#b03a2e',
  maraDress: '#5b3a6e',
  maraHair: '#2b1a12',
  maraSkin: '#e8b98d',
  tomasCoat: '#2e4a6b',
  tomasBeard: '#d8d3c8',
  tomasSkin: '#d9a67c',
  // Props.
  brass: '#c9973f',
  brassDark: '#8a6a25',
  glass: '#bfe3ea',
  wood: '#6e4a26',
  woodDark: '#54371c',
  paper: '#efe3c2',
  // UI.
  panel: '#14100c',
  panelEdge: '#6e5636',
  text: '#f2e8d5',
  muted: '#b8a888',
  accent: '#ffc46b',
  hotspot: '#ffd27a',
  danger: '#e5534b',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'gull-rock.best-seconds';

/** The two things Mara can carry. The inventory strip never holds more than these two. */
export const ITEMS = {
  oil: { id: 'oil', name: 'Oil can', short: 'Oil' },
  matches: { id: 'matches', name: 'Box of matches', short: 'Matches' },
};

/** The story beats, in the order a first-time player usually meets them. */
export const BEATS = ['talk', 'oil', 'matches', 'note', 'crank', 'wick', 'fill', 'light'];
