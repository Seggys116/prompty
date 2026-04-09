import { loadCollection, saveCollection } from './json-store';
import type { Category } from '$lib/types';

const FILE = 'categories.json';
const PROMPTS_FILE = 'prompts.json';

export async function getAllCategories(): Promise<Category[]> {
  const categories = await loadCollection<Category>(FILE);
  return [...categories].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getCategoriesForProject(projectId: string): Promise<Category[]> {
  const categories = await loadCollection<Category>(FILE);
  return [...categories]
    .filter(c => c.project_id === projectId)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function getCategory(id: string): Promise<Category | null> {
  const categories = await loadCollection<Category>(FILE);
  return categories.find(c => c.id === id) ?? null;
}

export async function createCategory(data: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> {
  const categories = await loadCollection<Category>(FILE);
  const category: Category = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  await saveCollection(FILE, [...categories, category]);
  return category;
}

export async function updateCategory(id: string, data: Partial<Omit<Category, 'id' | 'created_at'>>): Promise<Category> {
  const categories = await loadCollection<Category>(FILE);
  const idx = categories.findIndex(c => c.id === id);
  if (idx === -1) throw new Error(`Category ${id} not found`);
  const updated = { ...categories[idx], ...data, updated_at: new Date().toISOString() };
  const newList = [...categories];
  newList[idx] = updated;
  await saveCollection(FILE, newList);
  return updated;
}

export async function deleteCategory(id: string): Promise<void> {
  const categories = await loadCollection<Category>(FILE);
  await saveCollection(FILE, categories.filter(c => c.id !== id));
  const { deletePromptsForCategory } = await import('./prompts');
  await deletePromptsForCategory(id);
}

export async function reorderCategories(orderedIds: string[]): Promise<void> {
  const categories = await loadCollection<Category>(FILE);
  const updated = categories.map(c => {
    const idx = orderedIds.indexOf(c.id);
    return idx === -1 ? c : { ...c, sort_order: idx * 100, updated_at: new Date().toISOString() };
  });
  await saveCollection(FILE, updated);
}
