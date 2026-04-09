import { loadCollection, saveCollection } from './json-store';
import type { Project } from '$lib/types';

const FILE = 'projects.json';

export async function getAllProjects(): Promise<Project[]> {
  const projects = await loadCollection<Project>(FILE);
  return [...projects].sort((a, b) => a.sort_order - b.sort_order);
}

export async function getProject(id: string): Promise<Project | null> {
  const projects = await loadCollection<Project>(FILE);
  return projects.find(p => p.id === id) ?? null;
}

export async function createProject(data: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
  const projects = await loadCollection<Project>(FILE);
  const project: Project = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  await saveCollection(FILE, [...projects, project]);
  return project;
}

export async function updateProject(id: string, data: Partial<Omit<Project, 'id' | 'created_at'>>): Promise<Project> {
  const projects = await loadCollection<Project>(FILE);
  const idx = projects.findIndex(p => p.id === id);
  if (idx === -1) throw new Error(`Project ${id} not found`);
  const updated = { ...projects[idx], ...data, updated_at: new Date().toISOString() };
  const newList = [...projects];
  newList[idx] = updated;
  await saveCollection(FILE, newList);
  return updated;
}

export async function deleteProject(id: string): Promise<void> {
  const projects = await loadCollection<Project>(FILE);
  await saveCollection(FILE, projects.filter(p => p.id !== id));
}

export async function reorderProjects(orderedIds: string[]): Promise<void> {
  const projects = await loadCollection<Project>(FILE);
  const updated = projects.map(p => {
    const idx = orderedIds.indexOf(p.id);
    return idx === -1 ? p : { ...p, sort_order: idx * 100, updated_at: new Date().toISOString() };
  });
  await saveCollection(FILE, updated);
}
