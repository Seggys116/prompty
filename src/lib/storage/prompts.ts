import { loadCollection, saveCollection } from './json-store';
import type { AnyPrompt } from '$lib/types';

const FILE = 'prompts.json';

export async function getAllPrompts(): Promise<AnyPrompt[]> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  return [...prompts].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getPromptsForCategory(categoryId: string): Promise<AnyPrompt[]> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  return [...prompts]
    .filter(p => p.category_id === categoryId)
    .sort((a, b) => a.sort_order - b.sort_order);
}

export async function getPromptsForTemplate(templateId: string): Promise<AnyPrompt[]> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  return prompts.filter(p => p.template_id === templateId);
}

export async function getPrompt(id: string): Promise<AnyPrompt | null> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  return prompts.find(p => p.id === id) ?? null;
}

export async function createPrompt(data: Omit<AnyPrompt, 'id' | 'created_at' | 'updated_at'>): Promise<AnyPrompt> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  const prompt = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as AnyPrompt;
  await saveCollection(FILE, [...prompts, prompt]);
  return prompt;
}

export async function updatePrompt(id: string, data: Partial<Omit<AnyPrompt, 'id' | 'created_at'>>): Promise<AnyPrompt> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  const idx = prompts.findIndex(p => p.id === id);
  if (idx === -1) throw new Error(`Prompt ${id} not found`);
  const updated = { ...prompts[idx], ...data, updated_at: new Date().toISOString() } as AnyPrompt;
  const newList = [...prompts];
  newList[idx] = updated;
  await saveCollection(FILE, newList);
  return updated;
}

export async function deletePrompt(id: string): Promise<void> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  await saveCollection(FILE, prompts.filter(p => p.id !== id));
}

export async function deletePromptsForCategory(categoryId: string): Promise<void> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  await saveCollection(FILE, prompts.filter(p => p.category_id !== categoryId));
}

export async function reorderPrompts(orderedIds: string[]): Promise<void> {
  const prompts = await loadCollection<AnyPrompt>(FILE);
  const updated = prompts.map(p => {
    const idx = orderedIds.indexOf(p.id);
    return idx === -1 ? p : { ...p, sort_order: idx * 100, updated_at: new Date().toISOString() };
  }) as AnyPrompt[];
  await saveCollection(FILE, updated);
}
