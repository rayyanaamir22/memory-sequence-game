// localStorage can be missing or full; the game should still work without it.
const PREFIX = 'memory-sequence-game.inorder.';

export function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(PREFIX + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Not saved. Nothing else to do.
  }
}
