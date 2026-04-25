import type { AppState } from '../types';

const STORAGE_KEY = 'german-app-v1';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { mistakes: {}, stats: {} };
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      mistakes: parsed.mistakes ?? {},
      stats: parsed.stats ?? {},
    };
  } catch {
    return { mistakes: {}, stats: {} };
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota / disabled storage
  }
}
