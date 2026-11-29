# Rubik's Cube Solver — make.fun entry

![make.fun](https://img.shields.io/badge/make.fun-rubiks--cube--solver--01-blue)

Entry for make.fun competition `rubiks-cube-solver-01-run-20261129`
("Build the best Rubik's Cube solver", $175, deadline 2026-12-02T12:00Z).

A 3x3x3 Rubik's Cube solver in TypeScript (Node 22, no dependencies).
`main.ts` reads each instance's `cube.txt` (54-letter facelet string,
Kociemba order) under `/input/<id>/` and writes a solving move string in
the half-turn metric to `/output/<id>/solution.txt`.

## Approach

Herbert Kociemba's two-phase algorithm (cube.mjs / twophase.mjs, derived
from cubejs 1.3.2 — MIT, see `NOTICE`), improved over the house baseline
(two-phase 1.0.0, which stops at its first solution of at most 22 moves):

1. Take the first two-phase solution (at most 22 moves).
2. Keep searching — deterministically, by node count, never the clock —
   for strictly shorter solutions under a decreasing length cap
   (12M-node budget per search, up to 3 rounds).
3. Also solve the **inverse cube** and invert that solution back: the
   two-phase decomposition of a cube and of its inverse differ, so the
   inverse view often finds a shorter solution for the same cube.

All budgets are node counts, so two executions write identical bytes.

## Practice-set results (kit practice set, par 14–16)

- This entry: mean solution length **19.4 moves**, score **671,393 / 1,000,000**, ~23 s for 10 cubes
- House baseline (two-phase 1.0.0, first solution): mean 21.9 moves, score ~565,000

## Licence

MIT — see `LICENSE`. `cube.mjs` and `twophase.mjs` are derived from
make.fun's two-phase 1.0.0 / cubejs 1.3.2 (MIT); see `NOTICE`.
