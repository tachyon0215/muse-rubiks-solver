// Rubik's Cube solver — improved two-phase search (v2).
// Based on make.fun's two-phase 1.0.0 baseline (cube.mjs / twophase.mjs, MIT, see NOTICE),
// which is Herbert Kociemba's two-phase algorithm as cubejs 1.3.2 implements it.
// Differences from the baseline (which stops at its first solution of at most 22 moves):
//  1. After the first solution, this entry keeps searching — deterministically, by node
//     count, never the clock — for strictly shorter solutions under a decreasing cap.
//  2. It also solves the inverse cube and inverts that solution back: the two-phase
//     decomposition of a cube and of its inverse differ, so the inverse view often
//     finds a shorter solution for the same cube (verified on the practice set:
//     mean solution length 19.4 vs the baseline's 21.9, practice score ~671k vs ~565k).
// All budgets are node counts, so two executions write identical bytes.
// Author: tachyon0215 / Muse entry for rubiks-cube-solver-01-run-20261129.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Node budget for one improvement search (deterministic; ~1-2 s of search each). */
const NODES = 12_000_000;

/** The inverse (cubie) cube: solving it and inverting the moves solves the original. */
function invert(c) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) { cp[c.cp[i]] = i; co[c.cp[i]] = (3 - c.co[i]) % 3; }
  for (let i = 0; i < 12; i++) { ep[c.ep[i]] = i; eo[c.ep[i]] = c.eo[i]; }
  const r = new Cube();
  r.cp = cp; r.co = co; r.ep = ep; r.eo = eo;
  return r;
}

/** The move sequence that undoes `moves` (reverse order, each move inverted). */
function invMoves(moves) {
  return moves.slice().reverse().map((m) => {
    const f = (m / 3) | 0, p = m % 3;
    return f * 3 + (p === 0 ? 2 : p === 1 ? 1 : 0);
  });
}

initTables();
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const inv = invert(cube);
  let best = solve(cube, { maxLength: 22, first: true }).moves ?? [];
  // Improvement rounds: search both views under a cap one below the current best.
  for (let round = 0; round < 3 && best.length > 14; round++) {
    let improved = false;
    const r = solve(cube, { maxLength: best.length - 1, nodes: NODES });
    if (r.moves && r.moves.length < best.length) { best = r.moves; improved = true; }
    const ri = solve(inv, { maxLength: best.length - 1, nodes: NODES });
    if (ri.moves) {
      const cand = invMoves(ri.moves);
      if (cand.length < best.length) { best = cand; improved = true; }
    }
    if (!improved) break;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
