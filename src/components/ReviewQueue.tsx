import type { AppState, CategoryMeta, Level } from '../types';

interface Props {
  levels: Level[];
  state: AppState;
  onExit: () => void;
  onPickCategory: (cat: CategoryMeta) => void;
}

export function ReviewQueue({ levels, state, onExit, onPickCategory }: Props) {
  const cats: { cat: CategoryMeta; count: number; level: string }[] = [];
  for (const level of levels) {
    for (const cat of level.categories) {
      const arr = state.mistakes[cat.id] ?? [];
      if (arr.length > 0) cats.push({ cat, count: arr.length, level: level.id });
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }} className="crumb">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            onExit();
          }}
        >
          ← Nazad
        </a>
      </div>
      <div className="intro">
        <h1>Pregled grešaka</h1>
        <p>Kategorije u kojima ste pravili greške. Kliknite da vežbate ponovo.</p>
      </div>
      {cats.length === 0 ? (
        <div
          style={{
            padding: 32,
            background: 'var(--bg-2)',
            borderRadius: 6,
            textAlign: 'center',
            color: 'var(--ink-3)',
          }}
        >
          Nema grešaka za pregled.
        </div>
      ) : (
        <div className="cat-grid">
          {cats.map(({ cat, count, level }) => (
            <button
              key={cat.id}
              className="cat-card"
              onClick={() => onPickCategory(cat)}
            >
              <span className="cat-num">{level}</span>
              <h3>{cat.title}</h3>
              <div className="sub">{cat.subtitle}</div>
              <div className="meta">
                <span className="mistakes">{count} grešaka za ponavljanje</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
