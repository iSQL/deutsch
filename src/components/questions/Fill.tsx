import { useEffect, useRef, useState } from 'react';
import type { FillQuestion } from '../../types';

interface Props {
  question: FillQuestion;
  locked: boolean;
  selected: string | null;
  onAnswer: (answer: string) => void;
}

export function Fill({ question, locked, selected, onAnswer }: Props) {
  const [val, setVal] = useState(selected ?? '');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!locked) {
      setVal('');
      inputRef.current?.focus();
    }
  }, [question, locked]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (locked || !val.trim()) return;
    onAnswer(val.trim());
  }

  const accept = question.accept ?? [question.answer];
  const isCorrect =
    locked && accept.some((a) => a.toLowerCase() === (selected ?? '').toLowerCase());
  let cls = 'fill-input';
  if (locked) cls += isCorrect ? ' correct' : ' wrong';

  return (
    <form onSubmit={submit}>
      <input
        ref={inputRef}
        className={cls}
        type="text"
        value={locked ? selected ?? '' : val}
        onChange={(e) => setVal(e.target.value)}
        disabled={locked}
        placeholder="Upiši odgovor i pritisni Enter…"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
      />
      {!locked && (
        <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>
          Proveri →
        </button>
      )}
      {locked && !isCorrect && (
        <div
          style={{
            marginTop: 12,
            fontFamily: 'var(--mono)',
            fontSize: '0.85rem',
            color: 'var(--bad)',
          }}
        >
          Tačan odgovor:{' '}
          <strong style={{ color: 'var(--good)' }}>{question.answer}</strong>
        </div>
      )}
    </form>
  );
}
