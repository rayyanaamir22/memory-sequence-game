# trash
My go-to for when I don't have WiFi.

A memory game for one to four players on one screen, against people or the computer. A grid holds each number once, face down. Flip 1, then 2, then 3, and so on. One wrong card and they all turn back, and the next player goes. The first to flip every card in order in one turn wins.

## Run it

```sh
npm install   # once, with internet
npm run dev   # from then on, works offline
```

Then open http://localhost:5173.

Settings, best solo scores and the game in progress are saved in the browser. Play with a mouse, touch, or the arrow keys and Enter.

## Code

- `plan.md`: rules and design
- `src/engine.js`: the rules and computer player, with no React or DOM (`npm test` checks them)
- `src/App.jsx`: game state, turns and timers
- `src/Card.jsx`, `Settings.jsx`, `Modal.jsx`: what you see
