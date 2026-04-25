import { useState } from 'react';
import type { LoadedCategory } from '../types';

interface Props {
  category: LoadedCategory;
  onStart: (n: number) => void;
  onCancel: () => void;
}

export function LengthPicker({ category, onStart, onCancel }: Props) {
  const max = category.questions.length;
  const filtered = [5, 10, 20].filter((n) => n <= max);
  const options = filtered.length > 0 ? filtered : [max];
  const [len, setLen] = useState<number>(options.includes(10) ? 10 : options[0]);

  return (
    <div>
      <div style={{ marginBottom: 16 }} className="crumb">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onCancel();
          }}
        >
          ← Nazad
        </a>
      </div>
      <div className="length-pick">
        <h2>{category.title}</h2>
        <div className="sub">{category.intro}</div>
        <div className="length-options">
          {options.map((n) => (
            <button
              key={n}
              className={`length-option ${len === n ? 'active' : ''}`}
              onClick={() => setLen(n)}
            >
              <div className="n">{n}</div>
              <div className="l">pitanja</div>
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn btn-secondary" onClick={onCancel}>
            Odustani
          </button>
          <button className="btn btn-primary" onClick={() => onStart(len)}>
            Počni test →
          </button>
        </div>
        <div
          style={{
            marginTop: 16,
            fontFamily: 'var(--mono)',
            fontSize: '0.78rem',
            color: 'var(--ink-3)',
          }}
        >
          {max} pitanja u banci • mešaju se nasumično
        </div>
      </div>
    </div>
  );
}
