import { memo } from 'react';

const SUITS = {
  h: 'M12 22C5 16 1.500 12.500 1.500 7.800 1.500 4.500 4 2 7 2c2 0 4 1.200 5 3.200C13 3.200 15 2 17 2c3 0 5.500 2.500 5.500 5.800C22.500 12.500 19 16 12 22z',
  d: 'M12 1c2.500 4.500 5 8 8 11-3 3-5.500 6.500-8 11-2.500-4.500-5-8-8-11 3-3 5.500-6.500 8-11z',
  s: 'M12 1c6 6 10 9 10 13.500a5 5 0 0 1-8.700 3.300c.3 2.200 1.200 3.900 3 5.200H7.700c1.800-1.300 2.700-3 3-5.200A5 5 0 0 1 2 14.500C2 10 6 7 12 1z',
  c: 'M12 1a5 5 0 0 1 4.200 7.900A5.200 5.200 0 1 1 13.400 17c.3 2.500 1.200 4.500 3 6H7.600c1.800-1.500 2.700-3.500 3-6a5.200 5.200 0 1 1-2.800-8.100A5 5 0 0 1 12 1z',
};

// Pip positions in percent, as on a normal deck
const L = 34, M = 50, R = 66;
const pair = (y) => [[L, y], [R, y]];
const PIPS = {
  2: [[M, 19], [M, 81]],
  3: [[M, 19], [M, 50], [M, 81]],
  4: [...pair(19), ...pair(81)],
  5: [...pair(19), [M, 50], ...pair(81)],
  6: [...pair(19), ...pair(50), ...pair(81)],
  7: [...pair(19), [M, 34.5], ...pair(50), ...pair(81)],
  8: [...pair(19), [M, 34.5], ...pair(50), [M, 65.5], ...pair(81)],
  9: [...pair(19), ...pair(39.7), [M, 50], ...pair(60.3), ...pair(81)],
  10: [...pair(19), [M, 29.3], ...pair(39.7), ...pair(60.3), [M, 70.7], ...pair(81)],
};

function Suit({ s, className, style }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} aria-hidden="true">
      <path d={SUITS[s]} />
    </svg>
  );
}

/** What a number is called: with 13 cards or fewer, 11 to 13 are Jack, Queen and King. */
export function rankOf(value, total, look) {
  if (look === 'numbers') return String(value);
  if (value === 1) return 'A';
  return (total <= 13 && { 11: 'J', 12: 'Q', 13: 'K' }[value]) || String(value);
}

function Face({ value, suit, total, look }) {
  const rank = rankOf(value, total, look);
  if (look === 'numbers') return <span className="face front"><span className="big">{rank}</span></span>;
  const corner = (<>{rank}<Suit s={suit} /></>);
  return (
    <span className={`face front ${'hd'.includes(suit) ? 'red' : ''}`}>
      <span className="corner">{corner}</span>
      {PIPS[value]?.map(([x, y]) => (
        <Suit key={`${x},${y}`} s={suit} className={y > 50 ? 'pip down' : 'pip'} style={{ left: `${x}%`, top: `${y}%` }} />
      ))}
      {value === 1 && <Suit s={suit} className="ace" />}
      {value > 10 && <span className="letter">{rank}</span>}
      <span className="corner end">{corner}</span>
      {/* shown instead of the details when the card is very small */}
      <span className="big small-only">{rank}</span>
    </span>
  );
}

/** One playing card. Both sides are always there so it can turn over in either direction. */
export default memo(function Card({ value, suit, total, up, look }) {
  return (
    <span className={up ? 'card up' : 'card'} aria-hidden="true">
      <span className="inner">
        <span className="face back" />
        <Face value={value} suit={suit} total={total} look={look} />
      </span>
    </span>
  );
});
