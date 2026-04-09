import { loadCollection, saveCollection } from './json-store';
import type { Fragment } from '$lib/types';

const FILE = 'fragments.json';

export async function getAllFragments(): Promise<Fragment[]> {
  const fragments = await loadCollection<Fragment>(FILE);
  return [...fragments].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getFragment(id: string): Promise<Fragment | null> {
  const fragments = await loadCollection<Fragment>(FILE);
  return fragments.find(f => f.id === id) ?? null;
}

export async function createFragment(data: Omit<Fragment, 'id' | 'created_at' | 'updated_at'>): Promise<Fragment> {
  const fragments = await loadCollection<Fragment>(FILE);
  const fragment: Fragment = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  await saveCollection(FILE, [...fragments, fragment]);
  return fragment;
}

export async function updateFragment(id: string, data: Partial<Omit<Fragment, 'id' | 'created_at'>>): Promise<Fragment> {
  const fragments = await loadCollection<Fragment>(FILE);
  const idx = fragments.findIndex(f => f.id === id);
  if (idx === -1) throw new Error(`Fragment ${id} not found`);
  const updated = { ...fragments[idx], ...data, updated_at: new Date().toISOString() };
  const newList = [...fragments];
  newList[idx] = updated;
  await saveCollection(FILE, newList);
  return updated;
}

export async function deleteFragment(id: string): Promise<void> {
  const fragments = await loadCollection<Fragment>(FILE);
  await saveCollection(FILE, fragments.filter(f => f.id !== id));
}

export async function reorderFragments(orderedIds: string[]): Promise<void> {
  const fragments = await loadCollection<Fragment>(FILE);
  const updated = fragments.map(f => {
    const idx = orderedIds.indexOf(f.id);
    return idx === -1 ? f : { ...f, sort_order: idx * 100, updated_at: new Date().toISOString() };
  });
  await saveCollection(FILE, updated);
}
