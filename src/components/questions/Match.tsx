import { useEffect, useState } from 'react';
import type { MatchAnswer, MatchQuestion } from '../../types';

interface Props {
  question: MatchQuestion;
  locked: boolean;
  selected: MatchAnswer | null;
  onAnswer: (answer: MatchAnswer) => void;
}

function shuffleIndices(n: number): number[] {
  const idx = Array.from({ length: n }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export function Match({ question, locked, onAnswer }: Props) {
  const [pairs, setPairs] = useState<Record<number, number>>({});
  const [activeLeft, setActiveLeft] = useState<number | null>(null);
  const [shuffledRight, setShuffledRight] = useState<number[]>(() =>
    shuffleIndices(question.pairs.length),
  );

  useEffect(() => {
    if (!locked) {
      setPairs({});
      setActiveLeft(null);
      setShuffledRight(shuffleIndices(question.pairs.length));
    }
  }, [question, locked]);

  function pickLeft(i: number) {
    if (locked) return;
    if (pairs[i] !== undefined) return;
    setActiveLeft(i);
  }

  function pickRight(rightIdx: number) {
    if (locked) return;
    if (activeLeft === null) return;
    if (Object.values(pairs).includes(rightIdx)) return;
    const next = { ...pairs, [activeLeft]: rightIdx };
    setPairs(next);
    setActiveLeft(null);
    if (Object.keys(next).length === question.pairs.length) {
      const resolved: MatchAnswer = {};
      for (const [li, ri] of Object.entries(next)) {
        resolved[li] = question.pairs[shuffledRight[ri]].right;
      }
      setTimeout(() => onAnswer(resolved), 250);
    }
  }

  const total = question.pairs.length;

  return (
    <div>
      <div className="match-grid">
        <div className="match-col">
          <div className="match-col-label">Pojam</div>
          {question.pairs.map((p, i) => {
            let cls = 'match-item';
            if (activeLeft === i) cls += ' selected';
            if (pairs[i] !== undefined) {
              if (locked) {
                const yourRight = shuffledRight[pairs[i]];
                cls += yourRight === i ? ' matched' : ' wrong';
              } else {
                cls += ' matched';
              }
            }
            return (
              <button
                key={i}
                className={cls}
                disabled={locked}
                onClick={() => pickLeft(i)}
              >
                <span className="num">{i + 1}.</span>
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="match-col">
          <div className="match-col-label">Odgovor</div>
          {shuffledRight.map((origIdx, rIdx) => {
            const used = Object.values(pairs).includes(rIdx);
            let cls = 'match-item';
            if (used) {
              if (locked) {
                const leftIdx = Object.keys(pairs).find(
                  (k) => pairs[Number(k)] === rIdx,
                );
                cls += Number(leftIdx) === origIdx ? ' matched' : ' wrong';
              } else {
                cls += ' matched';
              }
            }
            return (
              <button
                key={rIdx}
                className={cls}
                disabled={locked || used}
                onClick={() => pickRight(rIdx)}
              >
                {question.pairs[origIdx].right}
              </button>
            );
          })}
        </div>
      </div>
      {!locked && (
        <div
          style={{
            marginTop: 16,
            fontFamily: 'var(--mono)',
            fontSize: '0.78rem',
            color: 'var(--ink-3)',
          }}
        >
          {Object.keys(pairs).length}/{total} spareno
          {Object.keys(pairs).length === total
            ? ' — proverava se…'
            : activeLeft !== null
            ? ' • izaberi odgovor desno'
            : ''}
        </div>
      )}
    </div>
  );
}
