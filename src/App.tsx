import { useEffect, useState } from 'react';
import type {
  AppState,
  CategoriesIndex,
  CategoryMeta,
  CategoryStats,
  LoadedCategory,
  ResultEntry,
} from './types';
import { fetchCategoriesIndex, fetchCategoryBank } from './lib/categories';
import { loadState, saveState } from './lib/storage';
import { Dashboard } from './components/Dashboard';
import { LengthPicker } from './components/LengthPicker';
import { TestRunner } from './components/TestRunner';
import { ResultScreen } from './components/ResultScreen';
import { ReviewQueue } from './components/ReviewQueue';

type View = 'dashboard' | 'picker' | 'running' | 'result' | 'review';

export function App() {
  const [view, setView] = useState<View>('dashboard');
  const [activeCat, setActiveCat] = useState<LoadedCategory | null>(null);
  const [length, setLength] = useState(10);
  const [results, setResults] = useState<ResultEntry[] | null>(null);
  const [appState, setAppState] = useState<AppState>(() => loadState());
  const [categories, setCategories] = useState<CategoriesIndex | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchCategoriesIndex()
      .then(setCategories)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  function persist(next: AppState) {
    setAppState(next);
    saveState(next);
  }

  async function startCategory(meta: CategoryMeta) {
    try {
      const cat = await fetchCategoryBank(meta);
      setActiveCat(cat);
      setView('picker');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  async function startReviewCategory(meta: CategoryMeta) {
    try {
      const cat = await fetchCategoryBank(meta, {
        reviewOnly: true,
        mistakes: appState.mistakes[meta.id] ?? [],
      });
      setActiveCat(cat);
      setView('picker');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function beginTest(n: number) {
    setLength(n);
    setView('running');
  }

  function complete(rs: ResultEntry[]) {
    setResults(rs);
    if (!activeCat) {
      setView('result');
      return;
    }
    const next: AppState = {
      mistakes: { ...appState.mistakes },
      stats: { ...appState.stats },
    };
    const catId = activeCat.id;
    const wrongQs = rs
      .filter((r) => !r.correct)
      .map((r) => ({ prompt: r.question.prompt, type: r.question.type }));
    const correctQs = rs
      .filter((r) => r.correct)
      .map((r) => ({ prompt: r.question.prompt, type: r.question.type }));
    const existing = next.mistakes[catId] ?? [];
    const merged = [...existing];
    for (const w of wrongQs) {
      if (!merged.some((m) => m.prompt === w.prompt && m.type === w.type)) {
        merged.push(w);
      }
    }
    const cleaned = merged.filter(
      (m) => !correctQs.some((c) => c.prompt === m.prompt && c.type === m.type),
    );
    next.mistakes = { ...next.mistakes, [catId]: cleaned };

    const correctCount = rs.filter((r) => r.correct).length;
    const total = rs.length;
    const stats: CategoryStats = next.stats[catId] ?? { best: 0, total };
    if (correctCount > stats.best || stats.total !== total) {
      next.stats = {
        ...next.stats,
        [catId]: { best: Math.max(stats.best, correctCount), total },
      };
    }
    persist(next);
    setView('result');
  }

  function exitToHome() {
    setView('dashboard');
    setActiveCat(null);
    setResults(null);
    setAppState(loadState());
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              exitToHome();
            }}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className="brand-mark">
              Deutsch<span className="accent">.</span>
            </div>
          </a>
          <span className="brand-sub">A1 / A2 · srpski</span>
        </div>
        {view !== 'dashboard' && activeCat && (
          <div className="crumb">{activeCat.title}</div>
        )}
      </header>

      {error && (
        <pre style={{ padding: 24, color: '#b91c1c', fontFamily: 'monospace' }}>
          Greška: {error}
        </pre>
      )}

      {!error && !categories && (
        <div style={{ color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>Učitavanje…</div>
      )}

      {!error && categories && view === 'dashboard' && (
        <Dashboard
          levels={categories.levels}
          state={appState}
          onStart={startCategory}
          onReview={() => setView('review')}
        />
      )}

      {!error && view === 'picker' && activeCat && (
        <LengthPicker
          category={activeCat}
          onStart={beginTest}
          onCancel={exitToHome}
        />
      )}

      {!error && view === 'running' && activeCat && (
        <TestRunner
          category={activeCat}
          length={length}
          onExit={exitToHome}
          onComplete={complete}
        />
      )}

      {!error && view === 'result' && results && activeCat && (
        <ResultScreen
          category={activeCat}
          results={results}
          onRetry={() => setView('running')}
          onExit={exitToHome}
        />
      )}

      {!error && categories && view === 'review' && (
        <ReviewQueue
          levels={categories.levels}
          state={appState}
          onExit={exitToHome}
          onPickCategory={startReviewCategory}
        />
      )}
    </div>
  );
}
