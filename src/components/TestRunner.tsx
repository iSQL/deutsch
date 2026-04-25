import { useMemo, useState } from 'react';
import type {
  AnswerPayload,
  LoadedCategory,
  MatchAnswer,
  Question,
  ResultEntry,
} from '../types';
import { checkAnswer } from '../lib/scoring';
import { highlightGenders } from '../lib/gender';
import { MCQ } from './questions/MCQ';
import { Fill } from './questions/Fill';
import { Match } from './questions/Match';
import { Build } from './questions/Build';

function shuffleArr<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Props {
  category: LoadedCategory;
  length: number;
  onExit: () => void;
  onComplete: (results: ResultEntry[]) => void;
}

export function TestRunner({ category, length, onExit, onComplete }: Props) {
  const questions = useMemo(() => {
    const pool = shuffleArr(category.questions);
    return pool.slice(0, Math.min(length, pool.length));
  }, [category, length]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<AnswerPayload | null>(null);
  const [locked, setLocked] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [results, setResults] = useState<ResultEntry[]>([]);

  const q: Question | undefined = questions[idx];
  if (!q) {
    return (
      <div className="test-shell">
        <div className="result-card">
          <div className="result-msg">Nema pitanja u ovoj kategoriji.</div>
          <div className="result-actions">
            <button className="btn btn-primary" onClick={onExit}>
              Nazad
            </button>
          </div>
        </div>
      </div>
    );
  }

  function handleAnswer(ans: AnswerPayload) {
    if (locked) return;
    const isCorrect = checkAnswer(q!, ans);
    const newAttempts = attempts + 1;

    if (
      !isCorrect &&
      newAttempts === 1 &&
      q!.type !== 'match' &&
      q!.type !== 'build'
    ) {
      setHintShown(true);
      setAttempts(newAttempts);
      setSelected(null);
      return;
    }

    setSelected(ans);
    setLocked(true);
    setHintShown(true);
    setResults([
      ...results,
      {
        question: q!,
        correct: isCorrect,
        userAnswer: ans,
        attempts: newAttempts,
      },
    ]);
  }

  function next() {
    if (idx + 1 >= questions.length) {
      onComplete(results);
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setLocked(false);
    setHintShown(false);
    setAttempts(0);
  }

  function showAnswer() {
    if (locked) return;
    let payload: AnswerPayload = '';
    if (q!.type === 'mcq') payload = q!.answer;
    if (q!.type === 'build') payload = [];
    setSelected(payload);
    setLocked(true);
    setResults([
      ...results,
      {
        question: q!,
        correct: false,
        userAnswer: payload,
        attempts: attempts + 1,
      },
    ]);
  }

  const progress = ((idx + (locked ? 1 : 0)) / questions.length) * 100;
  const lastResult = results[results.length - 1];
  const showFeedback = locked && lastResult && lastResult.question === q;

  return (
    <div className="test-shell">
      <div style={{ marginBottom: 16 }} className="crumb">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onExit();
          }}
        >
          ← Nazad na kategorije
        </a>
      </div>

      <div className="test-header">
        <div className="test-title">{category.title}</div>
        <div className="test-meta">
          <span className="num">
            Pitanje <strong>{idx + 1}</strong> / {questions.length}
          </span>
          <span>
            Tačno: <strong>{results.filter((r) => r.correct).length}</strong>
          </span>
        </div>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="q-card">
        <div className="q-prompt">{highlightGenders(q.prompt)}</div>

        {q.type === 'mcq' && (
          <MCQ
            question={q}
            locked={locked}
            selected={typeof selected === 'string' ? selected : null}
            onAnswer={handleAnswer}
          />
        )}
        {q.type === 'fill' && (
          <Fill
            question={q}
            locked={locked}
            selected={typeof selected === 'string' ? selected : null}
            onAnswer={handleAnswer}
          />
        )}
        {q.type === 'match' && (
          <Match
            question={q}
            locked={locked}
            selected={
              selected && typeof selected === 'object' && !Array.isArray(selected)
                ? (selected as MatchAnswer)
                : null
            }
            onAnswer={handleAnswer}
          />
        )}
        {q.type === 'build' && (
          <Build
            question={q}
            locked={locked}
            selected={Array.isArray(selected) ? selected : null}
            onAnswer={handleAnswer}
          />
        )}

        {hintShown && !locked && q.hint && (
          <div className="hint-card">
            <div className="label">💡 Savet</div>
            <div className="body">{q.hint}</div>
          </div>
        )}

        {showFeedback && (
          <>
            <div className="feedback-row">
              <div className={`feedback-pill ${lastResult.correct ? 'good' : 'bad'}`}>
                {lastResult.correct
                  ? lastResult.attempts === 1
                    ? '✓ Tačno!'
                    : '✓ Tačno (iz drugog pokušaja)'
                  : '✗ Netačno'}
              </div>
            </div>
            {q.hint && !lastResult.correct && (
              <div className="hint-card">
                <div className="label">💡 Savet</div>
                <div className="body">{q.hint}</div>
              </div>
            )}
            {q.rule && (
              <div className="hint-card rule">
                <div className="label">📘 Pravilo</div>
                <div className="body">{q.rule}</div>
              </div>
            )}
          </>
        )}

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 24,
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          {!locked ? (
            <button className="btn btn-ghost" onClick={showAnswer}>
              Preskoči / pokaži odgovor
            </button>
          ) : (
            <span />
          )}
          {locked && (
            <button className="btn btn-primary" onClick={next}>
              {idx + 1 >= questions.length ? 'Vidi rezultate →' : 'Sledeće pitanje →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
