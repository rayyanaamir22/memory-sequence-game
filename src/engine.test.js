import test from 'node:test';
import assert from 'node:assert/strict';
import { aiChoice, canFlip, currentPlayer, endTurn, flip, newGame } from './engine.js';

const base = { players: 2, ai: [false, false, true, true], rows: 3, cols: 4, memory: 'perfect' };
const at = (g, value) => g.cards.indexOf(value);

test('the grid holds each number from 1 to N once', () => {
  assert.deepEqual([...newGame(base).cards].sort((a, b) => a - b), Array.from({ length: 12 }, (_, i) => i + 1));
});

test('a right card stays up and the same player continues', () => {
  let g = newGame(base);
  g = flip(flip(g, at(g, 1)), at(g, 2));
  assert.equal(g.flipped.length, 2);
  assert.equal(g.currentPlayerIndex, 0);
  assert.equal(g.phase, 'play');
});

test('a wrong card turns everything back and passes the turn, and cards do not move', () => {
  const start = newGame(base);
  let g = flip(flip(start, at(start, 1)), at(start, 5));
  assert.equal(g.phase, 'miss');
  assert.equal(g.miss, at(g, 5));
  assert.equal(flip(g, at(g, 2)), g, 'no flipping while the wrong card is shown');
  g = endTurn(g);
  assert.deepEqual([g.flipped, g.miss, g.phase, g.currentPlayerIndex], [[], null, 'play', 1]);
  assert.deepEqual(g.cards, start.cards);
  assert.equal(g.players[0].bestRun, 1);
  assert.equal(flip(g, at(g, 2)).phase, 'miss', 'the next player starts again from 1');
});

test('only a full run in one turn wins', () => {
  let g = newGame(base);
  for (let v = 1; v <= 11; v++) g = flip(g, at(g, v));
  assert.equal(g.phase, 'play');
  g = flip(g, at(g, 12));
  assert.deepEqual([g.phase, g.winner], ['over', 0]);
});

test('face-up cards and positions off the grid cannot be flipped', () => {
  let g = newGame(base);
  g = flip(g, at(g, 1));
  assert.equal(flip(g, at(g, 1)), g);
  assert.equal(canFlip(g, 12), false);
  assert.equal(endTurn(g), g);
});

for (const memory of ['weak', 'normal', 'perfect'])
  for (const [rows, cols] of [[1, 2], [3, 4], [5, 7]])
    test(`computers finish: ${memory} memory, ${rows}x${cols}`, (t) => {
      let turns = 0;
      for (let n = 0; n < 20; n++) {
        let g = newGame({ ...base, players: 4, rows, cols, memory });
        g.players.forEach((p) => { p.ai = true; });
        for (let k = 0; g.phase !== 'over'; k++) {
          assert.ok(k < 50000, 'game stalled');
          if (g.phase === 'miss') { g = endTurn(g); continue; }
          const i = aiChoice(g);
          assert.ok(canFlip(g, i), 'computer chose a card it cannot flip');
          for (const [v, pos] of Object.entries(currentPlayer(g).known)) assert.equal(g.cards[pos], Number(v));
          g = flip(g, i);
        }
        turns += g.players.reduce((sum, p) => sum + p.turns, 0);
      }
      t.diagnostic(`average turns per game: ${turns / 20}`);
    });
