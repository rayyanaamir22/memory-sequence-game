import { useState } from 'react';
import Modal from './Modal.jsx';

const PRESETS = [[3, 4], [2, 4], [3, 3], [2, 5], [4, 4]];

export function Choice({ name, value, options, onChange }) {
  return (
    <div className="choice" role="radiogroup" aria-label={name}>
      {options.map(([v, text]) => (
        <label key={v}>
          <input type="radio" name={name} checked={v === value} onChange={() => onChange(v)} />
          <span>{text}</span>
        </label>
      ))}
    </div>
  );
}

export default function Settings({ settings, canResume, onStart, onClose }) {
  const [s, setS] = useState(settings);
  const set = (changes) => setS((old) => ({ ...old, ...changes }));
  const isPreset = !s.custom && PRESETS.some(([r, c]) => r === s.rows && c === s.cols);
  const grid = isPreset ? `${s.rows}x${s.cols}` : 'custom';

  const chooseGrid = (v) => {
    if (v === 'custom') return set({ custom: true });
    const [rows, cols] = v.split('x').map(Number);
    set({ rows, cols, custom: false });
  };
  const submit = (e) => {
    e.preventDefault();
    onStart({ ...s, rows: Number(s.rows), cols: Number(s.cols) });
  };

  return (
    <Modal title="New game" onClose={onClose}>
      <form onSubmit={submit}>
        <p className="how">
          The grid holds each number once, face down. Flip 1, then 2, then 3, and so on. One wrong card and they all
          turn back, and it's the next player's turn. Remember what you see: the first to flip every card in order in
          one turn wins.
        </p>
        <fieldset>
          <legend>Players</legend>
          <Choice name="Players" value={s.players} onChange={(players) => set({ players })} options={[[1, '1'], [2, '2'], [3, '3'], [4, '4']]} />
          {Array.from({ length: s.players - 1 }, (_, k) => k + 1).map((i) => (
            <div className="seat" key={i}>
              <span>Player {i + 1}</span>
              <Choice
                name={`Player ${i + 1}`}
                value={s.ai[i] ? 'ai' : 'human'}
                onChange={(v) => set({ ai: s.ai.map((a, j) => (j === i ? v === 'ai' : a)) })}
                options={[['ai', 'Computer'], ['human', 'Human']]}
              />
            </div>
          ))}
        </fieldset>
        {s.ai.slice(1, s.players).includes(true) && (
          <fieldset>
            <legend>Computer memory</legend>
            <Choice name="Computer memory" value={s.memory} onChange={(memory) => set({ memory })} options={[['weak', 'Weak'], ['normal', 'Normal'], ['perfect', 'Perfect']]} />
          </fieldset>
        )}
        <fieldset>
          <legend>Grid (rows × columns)</legend>
          <Choice name="Grid" value={grid} onChange={chooseGrid} options={[...PRESETS.map(([r, c]) => [`${r}x${c}`, `${r} × ${c}`]), ['custom', 'Custom']]} />
          {grid === 'custom' && (
            <div className="custom">
              <label>Rows <input type="number" min="1" max="5" required value={s.rows} onChange={(e) => set({ rows: e.target.value })} /></label>
              <label>Columns <input type="number" min="2" max="7" required value={s.cols} onChange={(e) => set({ cols: e.target.value })} /></label>
            </div>
          )}
        </fieldset>
        <fieldset>
          <legend>Cards</legend>
          <Choice name="Cards" value={s.look} onChange={(look) => set({ look })} options={[['classic', 'Standard'], ['numbers', 'Numbers only']]} />
        </fieldset>
        <div className="actions">
          {canResume && <button type="button" onClick={onClose}>Cancel</button>}
          <button type="submit" className="primary">Deal</button>
        </div>
      </form>
    </Modal>
  );
}
