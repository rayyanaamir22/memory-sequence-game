// Game rules only: no React, no DOM. Each function takes a game and returns a
// new one, or returns the same game if the move isn't allowed.

/** Chance that a computer player remembers each card it sees. */
export const MEMORY = { weak: 0.35, normal: 0.65, perfect: 1 };

export function shuffle(cards) { // Fisher-Yates
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function newGame({ players: count, ai, rows, cols, memory }, starter = 0) {
  const humans = 1 + ai.slice(1, count).filter((a) => !a).length;
  return {
    id: Math.random(),
    rows,
    cols,
    memory,
    suit: 'shcd'[Math.floor(Math.random() * 4)],
    cards: shuffle(Array.from({ length: rows * cols }, (_, i) => i + 1)),
    flipped: [], // positions face up this turn, in order
    miss: null, // position of a wrong card while it is being shown
    phase: 'play', // play -> miss -> play ... -> over
    winner: null,
    starter: starter % count,
    currentPlayerIndex: starter % count,
    players: Array.from({ length: count }, (_, i) => ({
      name: i > 0 && ai[i] ? `CPU ${i}` : humans > 1 ? `Player ${i + 1}` : 'You',
      ai: i > 0 && ai[i],
      turns: i === starter % count ? 1 : 0,
      bestRun: 0,
      known: {}, // computers only: number -> position
    })),
  };
}

export const currentPlayer = (game) => game.players[game.currentPlayerIndex];
export const nextNumber = (game) => game.flipped.length + 1;
export const canFlip = (game, i) => game.phase === 'play' && i in game.cards && !game.flipped.includes(i);

export function flip(game, i) {
  if (!canFlip(game, i)) return game;
  const value = game.cards[i];
  const right = value === nextNumber(game);
  const flipped = right ? [...game.flipped, i] : game.flipped;
  const won = flipped.length === game.cards.length;
  return {
    ...game,
    flipped,
    miss: right ? null : i,
    phase: won ? 'over' : right ? 'play' : 'miss',
    winner: won ? game.currentPlayerIndex : null,
    players: game.players.map((p, j) => ({
      ...p,
      bestRun: j === game.currentPlayerIndex ? Math.max(p.bestRun, flipped.length) : p.bestRun,
      known: p.ai && Math.random() < MEMORY[game.memory] ? { ...p.known, [value]: i } : p.known,
    })),
  };
}

/** After a wrong card: turn everything back and pass the turn on. */
export function endTurn(game) {
  if (game.phase !== 'miss') return game;
  const next = (game.currentPlayerIndex + 1) % game.players.length;
  return {
    ...game,
    flipped: [],
    miss: null,
    phase: 'play',
    currentPlayerIndex: next,
    players: game.players.map((p, i) => (i === next ? { ...p, turns: p.turns + 1 } : p)),
  };
}

/** The position a computer player flips next. */
export function aiChoice(game) {
  const { known } = currentPlayer(game);
  const remembered = known[nextNumber(game)];
  if (remembered !== undefined) return remembered;
  const recognised = Object.values(known);
  const options = game.cards.map((_, i) => i).filter((i) => canFlip(game, i) && !recognised.includes(i));
  return options[Math.floor(Math.random() * options.length)];
}
