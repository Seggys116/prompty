import * as categoryStorage from '$lib/storage/categories';
import type { Category } from '$lib/types';

class CategoryService {
  categories = $state<Category[]>([]);
  activeCategoryId = $state<string | null>(null);
  loading = $state(false);
  initialized = $state(false);

  activeCategory = $derived(
    this.categories.find(c => c.id === this.activeCategoryId) ?? null
  );

  getCategoriesForProject(projectId: string): Category[] {
    return this.categories.filter(c => c.project_id === projectId);
  }

  async init(): Promise<void> {
    if (this.initialized) return;
    this.loading = true;
    this.categories = await categoryStorage.getAllCategories();
    this.loading = false;
    this.initialized = true;
  }

  async refresh(): Promise<void> {
    this.categories = await categoryStorage.getAllCategories();
  }

  async refreshForProject(projectId: string): Promise<void> {
    // Re-fetches all categories; the derived getCategoriesForProject will filter correctly
    await this.refresh();
    // If the active category no longer belongs to this project, clear it
    if (this.activeCategoryId) {
      const active = this.categories.find(c => c.id === this.activeCategoryId);
      if (!active || active.project_id !== projectId) {
        this.activeCategoryId = null;
      }
    }
  }

  async create(data: Omit<Category, 'id' | 'created_at' | 'updated_at'>): Promise<Category> {
    const category = await categoryStorage.createCategory(data);
    await this.refresh();
    return category;
  }

  async update(id: string, data: Partial<Omit<Category, 'id' | 'created_at'>>): Promise<Category> {
    const updated = await categoryStorage.updateCategory(id, data);
    await this.refresh();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await categoryStorage.deleteCategory(id);
    if (this.activeCategoryId === id) this.activeCategoryId = null;
    await this.refresh();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await categoryStorage.reorderCategories(orderedIds);
    await this.refresh();
  }

  setActive(id: string | null): void {
    this.activeCategoryId = id;
  }
}

export const categoryService = new CategoryService();
