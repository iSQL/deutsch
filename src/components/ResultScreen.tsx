import type { LoadedCategory, ResultEntry } from '../types';
import { highlightGenders } from '../lib/gender';

interface Props {
  category: LoadedCategory;
  results: ResultEntry[];
  onRetry: () => void;
  onExit: () => void;
}

export function ResultScreen({ category, results, onRetry, onExit }: Props) {
  const correct = results.filter((r) => r.correct).length;
  const total = results.length;
  const pct = total === 0 ? 0 : Math.round((correct / total) * 100);
  const wrong = results.filter((r) => !r.correct);

  let msg = 'Vežbajte još malo!';
  if (pct === 100) msg = 'Savršeno! 🎯';
  else if (pct >= 80) msg = 'Odlično!';
  else if (pct >= 60) msg = 'Dobro, ali može bolje.';

  return (
    <div className="test-shell">
      <div className="result-card">
        <div className="result-score">
          {correct}
          <span className="total">/{total}</span>
        </div>
        <div className="result-msg">{msg}</div>
        <div className="result-sub">
          {category.title} • {pct}% tačno
        </div>
        <div className="result-actions">
          <button className="btn btn-secondary" onClick={onExit}>
            Nazad na kategorije
          </button>
          <button className="btn btn-primary" onClick={onRetry}>
            Pokušaj ponovo →
          </button>
        </div>
      </div>

      {wrong.length > 0 && (
        <div style={{ maxWidth: 760, margin: '32px auto 0' }}>
          <h3 style={{ marginBottom: 16, fontFamily: 'var(--serif)' }}>
            Greške ({wrong.length})
          </h3>
          {wrong.map((r, i) => (
            <div key={i} className="mistake-row">
              <div className="q">
                <div>{highlightGenders(r.question.prompt)}</div>
                {r.question.rule && (
                  <div
                    style={{ marginTop: 6, fontSize: '0.82rem', color: 'var(--ink-3)' }}
                  >
                    {r.question.rule}
                  </div>
                )}
              </div>
              <div className="ans">
                {r.question.type === 'mcq' && (
                  <>
                    <span className="yours">{String(r.userAnswer)}</span>
                    <span className="right">{r.question.answer}</span>
                  </>
                )}
                {r.question.type === 'fill' && (
                  <>
                    {r.userAnswer && (
                      <span className="yours">{String(r.userAnswer)}</span>
                    )}
                    <span className="right">{r.question.answer}</span>
                  </>
                )}
                {(r.question.type === 'build' || r.question.type === 'match') && (
                  <span className="right">vidi pravilo ↑</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
