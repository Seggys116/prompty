import * as projectStorage from '$lib/storage/projects';
import type { Project } from '$lib/types';

class ProjectService {
  projects = $state<Project[]>([]);
  activeProjectId = $state<string | null>(null);
  loading = $state(false);
  initialized = $state(false);

  activeProject = $derived(
    this.projects.find(p => p.id === this.activeProjectId) ?? null
  );

  async init(): Promise<void> {
    if (this.initialized) return;
    this.loading = true;
    this.projects = await projectStorage.getAllProjects();
    this.loading = false;
    this.initialized = true;
  }

  async refresh(): Promise<void> {
    this.projects = await projectStorage.getAllProjects();
  }

  async create(data: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
    const project = await projectStorage.createProject(data);
    await this.refresh();
    return project;
  }

  async update(id: string, data: Partial<Omit<Project, 'id' | 'created_at'>>): Promise<Project> {
    const updated = await projectStorage.updateProject(id, data);
    await this.refresh();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await projectStorage.deleteProject(id);
    if (this.activeProjectId === id) this.activeProjectId = null;
    await this.refresh();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await projectStorage.reorderProjects(orderedIds);
    await this.refresh();
  }

  setActive(id: string | null): void {
    this.activeProjectId = id;
  }
}

export const projectService = new ProjectService();
