import { useEffect, useState } from 'react';
import type { BuildQuestion } from '../../types';

interface Props {
  question: BuildQuestion;
  locked: boolean;
  selected: string[] | null;
  onAnswer: (answer: string[]) => void;
}

function shuffleNotEqual(words: string[]): string[] {
  const arr = [...words];
  for (let attempts = 0; attempts < 5; attempts++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (JSON.stringify(arr) !== JSON.stringify(words)) break;
  }
  return arr;
}

export function Build({ question, locked, selected, onAnswer }: Props) {
  const [shuffled, setShuffled] = useState<string[]>(() => shuffleNotEqual(question.words));
  const [placed, setPlaced] = useState<string[]>(selected ?? []);
  const [usedBank, setUsedBank] = useState<number[]>([]);

  useEffect(() => {
    if (!locked) {
      setPlaced([]);
      setUsedBank([]);
      setShuffled(shuffleNotEqual(question.words));
    }
  }, [question, locked]);

  function addWord(bankIdx: number) {
    if (locked) return;
    if (usedBank.includes(bankIdx)) return;
    setPlaced([...placed, shuffled[bankIdx]]);
    setUsedBank([...usedBank, bankIdx]);
  }

  function removeWord(placedIdx: number) {
    if (locked) return;
    setPlaced(placed.filter((_, i) => i !== placedIdx));
    setUsedBank(usedBank.filter((_, i) => i !== placedIdx));
  }

  function submit() {
    if (locked) return;
    onAnswer(placed);
  }

  return (
    <div>
      <div className={`build-target ${placed.length === 0 ? 'empty' : ''}`}>
        {placed.map((w, i) => (
          <button
            key={i}
            className="build-word placed"
            disabled={locked}
            onClick={() => removeWord(i)}
            title={locked ? '' : 'Klikni da ukloniš'}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="build-bank">
        {shuffled.map((w, i) => (
          <button
            key={i}
            className={`build-word ${usedBank.includes(i) ? 'disabled' : ''}`}
            disabled={locked || usedBank.includes(i)}
            onClick={() => addWord(i)}
          >
            {w}
          </button>
        ))}
      </div>
      {!locked && (
        <button
          className="btn btn-primary"
          style={{ marginTop: 20 }}
          disabled={placed.length !== question.words.length}
          onClick={submit}
        >
          Proveri →
        </button>
      )}
      {locked && (
        <div
          style={{
            marginTop: 12,
            fontFamily: 'var(--mono)',
            fontSize: '0.85rem',
            color: 'var(--ink-2)',
          }}
        >
          Tačan red:{' '}
          <strong style={{ color: 'var(--good)' }}>{question.answer.join(' ')}</strong>
        </div>
      )}
    </div>
  );
}
