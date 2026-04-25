import type { ReactNode } from 'react';

const GENDER_RE = /\((m|f|n|pl)\)/g;

const LABELS: Record<string, string> = {
  m: 'der',
  f: 'die',
  n: 'das',
  pl: 'pl',
};

export function highlightGenders(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;
  for (const match of text.matchAll(GENDER_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      out.push(text.slice(lastIndex, start));
    }
    const g = match[1];
    out.push(
      <span key={`g-${key++}`} className={`gender-chip ${g}`}>
        {LABELS[g]}
      </span>,
    );
    lastIndex = start + match[0].length;
  }
  if (lastIndex < text.length) {
    out.push(text.slice(lastIndex));
  }
  return out;
}
