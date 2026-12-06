// A small seeded random generator (mulberry32) so the staged screenshot scenes always
// paint the same frame, while a normal game seeds itself from the clock.

export function createRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A deterministic scatter of points inside a rectangle, for stars, rain and embers. */
export function scatter(random, count, x, y, width, height) {
  const points = [];
  for (let index = 0; index < count; index += 1) {
    points.push({ x: x + random() * width, y: y + random() * height, r: 0.5 + random() * 1.6 });
  }
  return points;
}
