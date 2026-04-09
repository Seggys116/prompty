<script lang="ts">
  import { goto } from '$app/navigation';
  import { searchService } from '$lib/services/search-service.svelte';
  import type { SearchResult } from '$lib/types';

  interface Props {
    onresultselect?: (result: { projectId: string; promptId: string }) => void;
  }

  let { onresultselect }: Props = $props();

  let inputEl = $state<HTMLInputElement | null>(null);
  let showResults = $state(false);
  let activeIdx = $state(-1);
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  export function focus() {
    inputEl?.focus();
    showResults = true;
  }

  function handleInput(e: Event) {
    const query = (e.target as HTMLInputElement).value;
    activeIdx = -1;
    showResults = true;
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      searchService.search(query);
    }, 150);
  }

  function handleFocus() {
    showResults = true;
    if (searchService.query) searchService.search(searchService.query);
  }

  function handleBlur() {
    setTimeout(() => { showResults = false; }, 150);
  }

  function handleKeydown(e: KeyboardEvent) {
    const results = searchService.results;
    if (e.key === 'Escape') {
      showResults = false;
      inputEl?.blur();
      searchService.clear();
      if (inputEl) inputEl.value = '';
      return;
    }
    if (!showResults || results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = Math.min(activeIdx + 1, results.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = Math.max(activeIdx - 1, -1);
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      selectResult(results[activeIdx]);
    }
  }

  function selectResult(result: SearchResult) {
    showResults = false;
    searchService.clear();
    if (inputEl) inputEl.value = '';
    activeIdx = -1;

    if (result.type === 'template') {
      goto('/templates');
    } else {
      onresultselect?.({ projectId: result.project_id!, promptId: result.id });
    }
  }

  // Split title into highlighted segments using precomputed ranges
  function buildTitleSegments(title: string, ranges: [number, number][]): { text: string; highlight: boolean }[] {
    if (ranges.length === 0) return [{ text: title, highlight: false }];
    const segs: { text: string; highlight: boolean }[] = [];
    let cursor = 0;
    for (const [start, end] of ranges) {
      if (start > cursor) segs.push({ text: title.slice(cursor, start), highlight: false });
      segs.push({ text: title.slice(start, end), highlight: true });
      cursor = end;
    }
    if (cursor < title.length) segs.push({ text: title.slice(cursor), highlight: false });
    return segs;
  }
</script>

<div class="search-wrapper">
  <div class="search-input-row">
    <svg class="search-icon" width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="6" cy="6" r="4" stroke="currentColor" stroke-width="1.5"/>
      <path d="M9.5 9.5l2.5 2.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    <input
      bind:this={inputEl}
      class="search-input"
      type="text"
      placeholder="Search… (tag:x  type:template  ⌘K)"
      value={searchService.query}
      oninput={handleInput}
      onfocus={handleFocus}
      onblur={handleBlur}
      onkeydown={handleKeydown}
      autocomplete="off"
      spellcheck={false}
    />
    {#if searchService.searching}
      <span class="spinner"></span>
    {/if}
  </div>

  {#if showResults && searchService.query.trim()}
    <div class="results-dropdown" role="listbox">
      {#if searchService.results.length === 0 && !searchService.searching}
        <div class="no-results">
          No results for <em>"{searchService.query}"</em>
          <span class="hint">Try tag:name or type:template</span>
        </div>
      {:else}
        {#each searchService.results as result, i (result.id + result.type)}
          {@const segs = buildTitleSegments(result.title, result.title_ranges)}
          <button
            class="result-item"
            class:active={i === activeIdx}
            role="option"
            aria-selected={i === activeIdx}
            onmousedown={() => selectResult(result)}
            onmouseenter={() => activeIdx = i}
          >
            <div class="result-top">
              <span class="result-title">
                {#each segs as seg}
                  {#if seg.highlight}
                    <mark>{seg.text}</mark>
                  {:else}
                    {seg.text}
                  {/if}
                {/each}
              </span>
              <span class="result-type" class:is-template={result.type === 'template'}>
                {result.type === 'template' ? 'template' : 'prompt'}
              </span>
            </div>

            {#if result.type === 'prompt' && result.project_name}
              <div class="result-meta">
                <span>{result.project_name}</span>
                <span class="sep">›</span>
                <span>{result.category_name}</span>
              </div>
            {:else if result.type === 'template' && result.section_count !== undefined}
              <div class="result-meta">
                <span>{result.section_count} section{result.section_count !== 1 ? 's' : ''}</span>
              </div>
            {/if}

            {#if result.snippet}
              <div class="result-snippet">{result.snippet}</div>
            {/if}
          </button>
        {/each}
      {/if}

      <div class="results-footer">
        {searchService.results.length} result{searchService.results.length !== 1 ? 's' : ''}
        &nbsp;·&nbsp;↑↓ navigate &nbsp;·&nbsp; ↵ open
      </div>
    </div>
  {/if}
</div>

<style>
  .search-wrapper {
    position: relative;
    width: 100%;
  }

  .search-input-row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: var(--radius-md);
    padding: 0 var(--space-3);
    height: 30px;
    transition: background var(--transition-fast), border-color var(--transition-fast);
  }

  .search-input-row:focus-within {
    background: rgba(255, 255, 255, 0.12);
    border-color: rgba(255, 255, 255, 0.3);
  }

  .search-icon {
    color: rgba(255, 255, 255, 0.4);
    flex-shrink: 0;
  }

  .search-input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    padding: 0;
    font-size: var(--text-sm);
    font-family: var(--font-sans);
    color: var(--color-text-inverse);
    min-width: 0;
  }

  .search-input::placeholder {
    color: rgba(255, 255, 255, 0.3);
    font-size: var(--text-xs);
  }

  .spinner {
    width: 12px;
    height: 12px;
    border: 1.5px solid rgba(255, 255, 255, 0.3);
    border-top-color: rgba(255, 255, 255, 0.7);
    border-radius: 50%;
    animation: spin 0.6s linear infinite;
    flex-shrink: 0;
  }

  @keyframes spin { to { transform: rotate(360deg); } }

  .results-dropdown {
    position: absolute;
    top: calc(100% + var(--space-2));
    left: 50%;
    transform: translateX(-50%);
    width: 520px;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-xl);
    z-index: var(--z-dropdown);
    overflow: hidden;
    max-height: 460px;
    display: flex;
    flex-direction: column;
  }

  .no-results {
    padding: var(--space-5) var(--space-5);
    font-size: var(--text-sm);
    color: var(--color-text-tertiary);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .no-results em {
    font-style: normal;
    color: var(--color-text-secondary);
  }

  .hint {
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
    font-family: var(--font-mono);
  }

  .result-item {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: var(--space-3) var(--space-4);
    width: 100%;
    text-align: left;
    border: none;
    border-bottom: 1px solid var(--color-border);
    background: transparent;
    font-family: var(--font-sans);
    cursor: pointer;
    transition: background var(--transition-fast);
  }

  .result-item:last-of-type {
    border-bottom: none;
  }

  .result-item:hover,
  .result-item.active {
    background: var(--color-bg-secondary);
  }

  .result-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-2);
  }

  .result-title {
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-primary);
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .result-title :global(mark) {
    background: transparent;
    color: var(--color-accent-light);
    font-weight: var(--font-weight-semibold);
  }

  .result-type {
    font-size: var(--text-xs);
    padding: 1px 6px;
    border-radius: var(--radius-full);
    background: var(--color-bg-tertiary);
    color: var(--color-text-tertiary);
    border: 1px solid var(--color-border);
    flex-shrink: 0;
    font-family: var(--font-mono);
  }

  .result-type.is-template {
    background: var(--color-accent-subtle);
    color: var(--color-accent);
    border-color: var(--color-accent-border);
  }

  .result-meta {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
  }

  .sep { opacity: 0.5; }

  .result-snippet {
    font-size: var(--text-xs);
    color: var(--color-text-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-family: var(--font-mono);
    opacity: 0.8;
  }

  .results-footer {
    padding: var(--space-2) var(--space-4);
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
    border-top: 1px solid var(--color-border);
    background: var(--color-bg-secondary);
    flex-shrink: 0;
    font-family: var(--font-mono);
    overflow-y: auto;
    flex: 1;
  }

  /* Scrollable results list */
  .result-item:first-of-type ~ .results-footer {
    margin-top: auto;
  }
</style>
