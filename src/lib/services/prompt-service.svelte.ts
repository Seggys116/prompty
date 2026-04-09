import * as promptStorage from '$lib/storage/prompts';
import { renderTemplate } from '$lib/utils/template-renderer';
import { templateService } from './template-service.svelte';
import type { AnyPrompt, Template } from '$lib/types';

class PromptService {
  prompts = $state<AnyPrompt[]>([]);
  loading = $state(false);
  initialized = $state(false);

  getPromptsForCategory(categoryId: string): AnyPrompt[] {
    return this.prompts.filter(p => p.category_id === categoryId);
  }

  getRenderedContent(prompt: AnyPrompt): string {
    if (prompt.template_id) {
      const template: Template | null = templateService.getTemplate(prompt.template_id);
      if (template) {
        return renderTemplate(template, (prompt as Extract<AnyPrompt, { template_id: string }>).field_values);
      }
      return '';
    }
    return (prompt as Extract<AnyPrompt, { template_id: null }>).content;
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    this.loading = true;
    this.prompts = await promptStorage.getAllPrompts();
    this.loading = false;
    this.initialized = true;
  }

  async refresh(): Promise<void> {
    this.prompts = await promptStorage.getAllPrompts();
  }

  async create(data: Omit<AnyPrompt, 'id' | 'created_at' | 'updated_at'>): Promise<AnyPrompt> {
    const prompt = await promptStorage.createPrompt(data);
    await this.refresh();
    return prompt;
  }

  async update(id: string, data: Partial<Omit<AnyPrompt, 'id' | 'created_at'>>): Promise<AnyPrompt> {
    const updated = await promptStorage.updatePrompt(id, data);
    await this.refresh();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await promptStorage.deletePrompt(id);
    await this.refresh();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await promptStorage.reorderPrompts(orderedIds);
    await this.refresh();
  }
}

export const promptService = new PromptService();
