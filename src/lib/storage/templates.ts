import { loadCollection, saveCollection } from './json-store';
import type { Template } from '$lib/types';

const FILE = 'templates.json';

export async function getAllTemplates(): Promise<Template[]> {
  const templates = await loadCollection<Template>(FILE);
  return [...templates].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getTemplate(id: string): Promise<Template | null> {
  const templates = await loadCollection<Template>(FILE);
  return templates.find(t => t.id === id) ?? null;
}

export async function createTemplate(data: Omit<Template, 'id' | 'created_at' | 'updated_at'>): Promise<Template> {
  const templates = await loadCollection<Template>(FILE);
  const template: Template = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  await saveCollection(FILE, [...templates, template]);
  return template;
}

export async function updateTemplate(id: string, data: Partial<Omit<Template, 'id' | 'created_at'>>): Promise<Template> {
  const templates = await loadCollection<Template>(FILE);
  const idx = templates.findIndex(t => t.id === id);
  if (idx === -1) throw new Error(`Template ${id} not found`);
  const updated = { ...templates[idx], ...data, updated_at: new Date().toISOString() };
  const newList = [...templates];
  newList[idx] = updated;
  await saveCollection(FILE, newList);
  return updated;
}

export async function deleteTemplate(id: string): Promise<void> {
  const templates = await loadCollection<Template>(FILE);
  await saveCollection(FILE, templates.filter(t => t.id !== id));
}

export async function reorderTemplates(orderedIds: string[]): Promise<void> {
  const templates = await loadCollection<Template>(FILE);
  const updated = templates.map(t => {
    const idx = orderedIds.indexOf(t.id);
    return idx === -1 ? t : { ...t, sort_order: idx * 100, updated_at: new Date().toISOString() };
  });
  await saveCollection(FILE, updated);
}
