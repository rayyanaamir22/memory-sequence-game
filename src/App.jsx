import { useEffect, useState } from 'react';
import Card, { rankOf } from './Card.jsx';
import Modal from './Modal.jsx';
import Settings, { Choice } from './Settings.jsx';
import { play } from './sound.js';
import { load, save } from './storage.js';
import { aiChoice, canFlip, currentPlayer, endTurn, flip, newGame, nextNumber } from './engine.js';

const DEFAULTS = {
  players: 2, ai: [false, true, true, true], memory: 'normal', rows: 3, cols: 4, custom: false, look: 'classic', sound: true,
};
const COMPUTER_MS = 700; // between a computer's flips
const MISS_MS = 1600; // how long a wrong card stays visible
const savedGame = load('game', null);

function cardName(value, game, look) {
  const rank = rankOf(value, game.cards.length, look);
  const word = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' }[rank];
  return word ? `${word} (${value})` : rank;
}

function statusText(game, look) {
  const player = currentPlayer(game);
  const you = player.name === 'You';
  const wanted = cardName(nextNumber(game), game, look);
  if (game.phase === 'over') return `${player.name} flipped all ${game.cards.length} in order.`;
  if (game.phase === 'miss') return `${cardName(game.cards[game.miss], game, look)}, not ${wanted}. All cards turn back.`;
  return you ? `Find ${wanted}` : `${player.name}: ${player.ai ? 'looking for' : 'find'} ${wanted}`;
}

function Grid({ game, look, canPlay, onFlip }) {
  const { cards, cols, rows, flipped, miss } = game;
  const onKeyDown = (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols }[e.key];
    if (!move) return;
    e.preventDefault();
    const buttons = [...e.currentTarget.children];
    buttons[buttons.indexOf(document.activeElement) + move]?.focus();
  };
  return (
    <div className="grid" style={{ '--c': cols, '--r': rows }} role="group" aria-label="Cards" onKeyDown={onKeyDown}>
      {cards.map((value, i) => {
        const up = flipped.includes(i) || miss === i;
        return (
          <button
            key={i}
            type="button"
            className={`slot ${miss === i ? 'wrong' : ''} ${canPlay && canFlip(game, i) ? 'live' : ''}`}
            onClick={() => onFlip(i)}
            aria-label={`Row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}: ${up ? cardName(value, game, look) : 'face down'}`}
          >
            <Card value={value} suit={game.suit} total={cards.length} up={up} look={look} />
          </button>
        );
      })}
    </div>
  );
}

function Result({ game, onAgain, onSettings }) {
  const winner = game.players[game.winner];
  const tries = `${winner.turns} ${winner.turns === 1 ? 'try' : 'tries'}`;
  return (
    <Modal title={winner.name === 'You' ? 'You win' : `${winner.name} wins`} onClose={onSettings}>
      {game.players.length === 1 ? (
        <p>All {game.cards.length} in order, in {tries}. {game.best === winner.turns ? 'That is your best on this grid.' : `Your best on this grid is ${game.best}.`}</p>
      ) : (
        <table>
          <tbody>
            {game.players.map((p, i) => (
              <tr key={p.name} className={i === game.winner ? 'won' : ''}>
                <td>{p.name}</td>
                <td>best run {p.bestRun} of {game.cards.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="actions">
        <button type="button" onClick={onSettings}>Settings</button>
        <button type="button" className="primary" onClick={onAgain}>Play again</button>
      </div>
    </Modal>
  );
}

export default function App() {
  const [settings, setSettings] = useState(() => ({ ...DEFAULTS, ...load('settings', {}) }));
  const [game, setGame] = useState(() => savedGame ?? newGame(settings));
  const [modal, setModal] = useState(savedGame ? null : 'settings'); // null, 'settings' or 'result'

  useEffect(() => save('settings', settings), [settings]);
  useEffect(() => save('game', game), [game]);

  const { look } = settings;
  const { phase } = game;
  const player = currentPlayer(game);
  const canPlay = phase === 'play' && !player.ai;

  const flipCard = (i) => {
    let next = flip(game, i);
    if (next === game) return;
    if (next.phase === 'over' && next.players.length === 1) {
      const key = `${next.rows}x${next.cols}`;
      const scores = load('best', {});
      const best = Math.min(scores[key] ?? Infinity, next.players[0].turns);
      save('best', { ...scores, [key]: best });
      next = { ...next, best };
    }
    if (settings.sound) play({ over: 'win', miss: 'wrong', play: 'right' }[next.phase]);
    setGame(next);
  };
  const start = (next) => {
    setSettings(next);
    setGame(newGame(next));
    setModal(null);
  };
  const playAgain = () => {
    setGame(newGame(settings, game.starter + 1)); // take turns going first
    setModal(null);
  };

  // Everything that happens without a click. Paused while a dialog is open.
  useEffect(() => {
    if (modal) return;
    let timer;
    if (phase === 'over') timer = setTimeout(() => setModal('result'), 1200);
    else if (phase === 'miss') timer = setTimeout(() => setGame(endTurn(game)), MISS_MS);
    else if (player.ai) timer = setTimeout(() => flipCard(aiChoice(game)), COMPUTER_MS);
    return () => clearTimeout(timer);
  }, [game, modal, settings.sound]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="app" data-look={look}>
      <header>
        <h1>Memory Sequence Game</h1>
        <div className="toolbar">
          <Choice name="Card style" value={look} onChange={(v) => setSettings({ ...settings, look: v })} options={[['classic', 'Standard'], ['numbers', 'Numbers']]} />
          <button type="button" onClick={() => setSettings({ ...settings, sound: !settings.sound })}>Sound {settings.sound ? 'on' : 'off'}</button>
          <button type="button" className="primary" onClick={() => setModal('settings')}>New game</button>
        </div>
      </header>
      <ul className="players">
        {game.players.map((p, i) => (
          <li key={p.name} className={i === game.currentPlayerIndex ? 'active' : ''}>
            <b>{game.players.length === 1 ? `Try ${p.turns}` : p.name}</b>
            <span>Best run {p.bestRun}</span>
          </li>
        ))}
      </ul>
      <main className="board">
        <p className={phase === 'miss' ? 'status wrong' : 'status'} role="status">{statusText(game, look)}</p>
        <div className="area">
          {/* keyed so a new deal starts face down instead of turning over and showing its cards */}
          <Grid key={game.id} game={game} look={look} canPlay={canPlay} onFlip={(i) => canPlay && flipCard(i)} />
        </div>
      </main>
      {modal === 'settings' && <Settings settings={settings} canResume={phase !== 'over'} onStart={start} onClose={() => setModal(null)} />}
      {modal === 'result' && phase === 'over' && <Result game={game} onAgain={playAgain} onSettings={() => setModal('settings')} />}
    </div>
  );
}
