# Build report — The Last Light of Gull Rock

Entry for make.fun `best-point-and-click-game-20261206-2000` ($100, 50 paid places,
deadline 8 Dec 2026 03:00 WIB). Account @warisan, GitHub cariuang15 only.
Anchor: `makefun anchor 8dbb00431e9ce12a459bbe5fb3ff3fef88b5e9db round 34594756`
(init run from this repo before the first file write, 7 Dec 03:06 WIB).

## What was built

A complete original point-and-click adventure, all art painted in code (no image or
audio files, no libraries, no network requests):

- **The story** — Mara, a lighthouse keeper's daughter, must relight the lamp of
  Gull Rock before a ship reaches the rocks. Two rooms (keeper's cottage, lamp
  room), a title screen and an ending screen.
- **The puzzle chain (story-ordered, not combine-everything)** — talk to Tomas for
  the task; take the oil can and the matches; read father's note for the order;
  oil the rusted crank; turn it to raise the wick; fill the lamp; light it with
  a match. Every wrong combination answers with a story reason ("A match will
  not free rust. The crank wants oil.").
- **An NPC who remembers** — Tomas's greeting changes with the flags (first talk,
  oil only, matches only, both, crank oiled, wick up, lamp filled).
- **Feel** — Mara walks to a hotspot before she uses it; hover shows a verb label
  ("Take the oil can", "Use oil can on the crank"); focus ring + arrows/Enter/1/2
  keys play the whole game without a mouse; procedural WebAudio blips with mute.
- **Files (one clear job each)** — `game/index.html`; `game/src/config.js`
  (tuning/palette), `random.js` (seeded RNG), `audio.js` (WebAudio synth),
  `dialogue.js` (every line), `state.js` (flags, inventory, puzzle rules),
  `scenes.js` (hotspots + all painted art), `render.js` (frame + dialogue bar +
  inventory strip), `input.js` (mouse/keyboard), `shots.js` (staged scenes),
  `main.js` (boot/loop). `main.ts` hands the entry in via the kit's
  `vendor/makefun-game.ts` (copied unchanged, sha256 matches kit.json).
- **Screenshots (4, all 1280x720 JPEG, 47–63 KiB)** — `1-start.jpg` (cottage,
  Mara + Tomas, 5 glowing hotspots, Tomas's line, inventory with both objects),
  `2-play.jpg` (lamp room, rusted crank), `3-puzzle.jpg` (wick up, reservoir
  full, matches selected), `4-end.jpg` (the lit beam, the ship safe).

## What was NOT built

- Nothing cut. No third room and no extra puzzle were planned; the two-room chain
  is the whole game by design.

## Local grade and checks

- `node /tmp/pnc-logic-test.mjs` — puzzle logic driven through the real state
  functions: **20 passed, 0 failed** (includes wrong-order refusals and Tomas's
  memory). One real bug found and fixed by this test: the first talk to Tomas
  gave the repeat-talk line because the flag was set before the line was read.
- `node /tmp/pnc-browser-test.cjs` (Playwright, Chromium) — full mouse
  playthrough start → talk → oil → matches → note → door → crank (stuck) →
  oil crank → turn crank → fill lamp → light lamp → ending screen, **0 console
  errors, 0 page errors, 0 failed requests**. The ending screenshot shows
  "The lamp burned after 0:40 — in 10 clicks."
- `node /tmp/pnc-keyboard-test.cjs` — keyboard-only play (Enter/arrows): oil can
  taken, dialogue and inventory updated, **0 errors; all 11 requests local
  (127.0.0.1), 0 external requests**.
- `MAKEFUN_OUTPUT_DIR=/tmp/pnc-out1 node main.ts` and a second run to
  `/tmp/pnc-out2` — both exit 0, **byte-identical output (diff -r clean)**.
  Dossier: 370,923 bytes; text 60,440 bytes (cap 163,840); 11 source files,
  4 images, all sources included whole.
- All 24 kit files verified against `kit.json` sha256 before building; the kit
  tarball was downloaded to a file first, never piped to tar; no security notice
  appeared on extraction.
- One visual bug found in the first screenshots and fixed: Tomas's body was
  drawn at the canvas origin instead of his chair (missing `translate`). After
  the fix, Tomas is visible in `1-start.jpg` and in live play.

## Known issues

- None observed. The game has no save system beyond a best-time record in
  localStorage; a fresh visit starts a fresh game, which is the intended scope.
- The ending screen's ship slightly overlaps the heading text at one beam angle;
  cosmetic only, the text stays readable.

## Choices and deviations

- The kit's starter is a dodge-and-collect game; nothing was copied from it. The
  game is written fresh from the competition brief (two rooms, painted scenes,
  dialogue + inventory strip in every play screenshot).
- `main.ts` is my own hand-in program with the same behaviour as the starter's
  (copy game/ + screenshots/, build the dossier, report every refusal); the
  refusal reporter is shorter than the starter's but covers the same caps.
- The cover shot stages the cottage after both objects are collected, so the
  first screenshot shows the dialogue line and the two-object inventory the
  judge's first criterion asks for, while still showing five usable hotspots.
- `serve.ts` was written fresh for local play-testing; it is not part of the
  entry's game/ and is not handed in.

## Tool evidence

- `node --version`: v24.22.1. Playwright Chromium (bundled, ~/.cache/ms-playwright)
  for all browser tests. No Docker, no extra installs.
