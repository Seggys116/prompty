import * as templateStorage from '$lib/storage/templates';
import type { Template } from '$lib/types';

class TemplateService {
  templates = $state<Template[]>([]);
  loading = $state(false);
  initialized = $state(false);

  async init(): Promise<void> {
    if (this.initialized) return;
    this.loading = true;
    this.templates = await templateStorage.getAllTemplates();
    this.loading = false;
    this.initialized = true;
  }

  async refresh(): Promise<void> {
    this.templates = await templateStorage.getAllTemplates();
  }

  getTemplate(id: string): Template | null {
    return this.templates.find(t => t.id === id) ?? null;
  }

  async create(data: Omit<Template, 'id' | 'created_at' | 'updated_at'>): Promise<Template> {
    const template = await templateStorage.createTemplate(data);
    await this.refresh();
    return template;
  }

  async update(id: string, data: Partial<Omit<Template, 'id' | 'created_at'>>): Promise<Template> {
    const updated = await templateStorage.updateTemplate(id, data);
    await this.refresh();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await templateStorage.deleteTemplate(id);
    await this.refresh();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await templateStorage.reorderTemplates(orderedIds);
    await this.refresh();
  }
}

export const templateService = new TemplateService();
