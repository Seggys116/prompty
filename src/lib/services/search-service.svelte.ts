import { searchAll } from '$lib/storage/search';
import { promptService } from './prompt-service.svelte';
import { templateService } from './template-service.svelte';
import { categoryService } from './category-service.svelte';
import { projectService } from './project-service.svelte';
import type { SearchResult } from '$lib/types';

class SearchService {
  query = $state('');
  results = $state<SearchResult[]>([]);
  searching = $state(false);

  search(query: string): void {
    this.query = query;
    if (!query.trim()) {
      this.results = [];
      return;
    }
    this.searching = true;
    // Synchronous — all data already in memory via services
    this.results = searchAll(
      query,
      promptService.prompts,
      templateService.templates,
      categoryService.categories,
      projectService.projects,
    );
    this.searching = false;
  }

  clear(): void {
    this.query = '';
    this.results = [];
  }
}

export const searchService = new SearchService();
