import type { AppState, CategoryMeta, Level } from '../types';

interface Props {
  levels: Level[];
  state: AppState;
  onStart: (cat: CategoryMeta) => void;
  onReview: () => void;
}

export function Dashboard({ levels, state, onStart, onReview }: Props) {
  const totalMistakes = Object.values(state.mistakes).reduce(
    (a, arr) => a + arr.length,
    0,
  );

  return (
    <div>
      <div className="intro">
        <h1>Učimo nemački — A1 i A2</h1>
        <p>
          Vežbajte gramatiku po kategorijama. Svaki test ima trenutne savete: ako
          pogrešite, pojaviće se hint, a posle drugog pokušaja i puno gramatičko
          pravilo. Imenice su obojene po rodu — <span className="gnoun m">der</span>,{' '}
          <span className="gnoun f">die</span>,{' '}
          <span className="gnoun n">das</span>,{' '}
          <span className="gnoun pl">die (mn.)</span>.
        </p>
      </div>

      {totalMistakes > 0 && (
        <div className="review-banner">
          <div className="info">
            <h3>Imate {totalMistakes} pitanja za ponavljanje</h3>
            <p>
              Vratite se na pitanja koja ste prethodno pogrešili — najefikasniji
              način učenja.
            </p>
          </div>
          <button className="btn btn-primary" onClick={onReview}>
            Pregled grešaka →
          </button>
        </div>
      )}

      {levels.map((level) => (
        <div key={level.id} className="level-section">
          <div className="level-title">
            <span className="level-badge">{level.id}</span>
            <h2>{level.title}</h2>
          </div>
          <div className="cat-grid">
            {level.categories.map((cat, i) => {
              const mist = (state.mistakes[cat.id] ?? []).length;
              const stats = state.stats[cat.id];
              return (
                <button
                  key={cat.id}
                  className="cat-card"
                  onClick={() => onStart(cat)}
                >
                  <span className="cat-num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{cat.title}</h3>
                  <div className="sub">{cat.subtitle}</div>
                  <div className="meta">
                    {stats ? (
                      <span>
                        Najbolji rezultat: {stats.best}/{stats.total}
                      </span>
                    ) : (
                      <span>Nije pokušano</span>
                    )}
                    {mist > 0 && <span className="mistakes">{mist} grešaka</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
