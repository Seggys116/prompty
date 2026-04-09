import * as fragmentStorage from '$lib/storage/fragments';
import type { Fragment } from '$lib/types';

class FragmentService {
  fragments = $state<Fragment[]>([]);
  loading = $state(false);
  initialized = $state(false);

  async init(): Promise<void> {
    if (this.initialized) return;
    this.loading = true;
    this.fragments = await fragmentStorage.getAllFragments();
    this.loading = false;
    this.initialized = true;
  }

  async refresh(): Promise<void> {
    this.fragments = await fragmentStorage.getAllFragments();
  }

  getFragment(id: string): Fragment | null {
    return this.fragments.find(f => f.id === id) ?? null;
  }

  async create(data: Omit<Fragment, 'id' | 'created_at' | 'updated_at'>): Promise<Fragment> {
    const fragment = await fragmentStorage.createFragment(data);
    await this.refresh();
    return fragment;
  }

  async update(id: string, data: Partial<Omit<Fragment, 'id' | 'created_at'>>): Promise<Fragment> {
    const updated = await fragmentStorage.updateFragment(id, data);
    await this.refresh();
    return updated;
  }

  async delete(id: string): Promise<void> {
    await fragmentStorage.deleteFragment(id);
    await this.refresh();
  }

  async reorder(orderedIds: string[]): Promise<void> {
    await fragmentStorage.reorderFragments(orderedIds);
    await this.refresh();
  }
}

export const fragmentService = new FragmentService();
