import type {
  CategoriesIndex,
  CategoryBank,
  CategoryMeta,
  LoadedCategory,
  MistakeRef,
} from '../types';

export async function fetchCategoriesIndex(): Promise<CategoriesIndex> {
  const res = await fetch('data/categories.json');
  if (!res.ok) throw new Error(`Ne mogu da učitam kategorije (${res.status})`);
  return (await res.json()) as CategoriesIndex;
}

export async function fetchCategoryBank(
  meta: CategoryMeta,
  options: { reviewOnly?: boolean; mistakes?: MistakeRef[] } = {},
): Promise<LoadedCategory> {
  const res = await fetch(`data/questions/${meta.file}`);
  if (!res.ok) throw new Error(`Ne mogu da učitam pitanja (${res.status})`);
  const bank = (await res.json()) as CategoryBank;
  let merged: LoadedCategory = { ...meta, ...bank };

  if (options.reviewOnly) {
    const ids = options.mistakes ?? [];
    const filtered = bank.questions.filter((q) =>
      ids.some((m) => m.prompt === q.prompt && m.type === q.type),
    );
    if (filtered.length > 0) {
      merged = { ...merged, questions: filtered };
    }
  }
  return merged;
}
