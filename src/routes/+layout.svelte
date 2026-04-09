<script lang="ts">
  import '../app.css';
  import { goto } from '$app/navigation';
  import { getCurrentWindow } from '@tauri-apps/api/window';
  import Toast from '$lib/components/shared/Toast.svelte';
  import SearchBar from '$lib/components/search/SearchBar.svelte';
  import ExportDialog from '$lib/components/import-export/ExportDialog.svelte';
  import ImportDialog from '$lib/components/import-export/ImportDialog.svelte';
  import { uiEvents } from '$lib/stores/ui-events.svelte';

  let { children } = $props();

  let searchBarEl = $state<{ focus: () => void } | null>(null);
  let showExport = $state(false);
  let showImport = $state(false);

  let sidebarWidth = $state(
    typeof localStorage !== 'undefined'
      ? (localStorage.getItem('sidebarWidth') ?? '220px')
      : '220px'
  );
  let categoryWidth = $state(
    typeof localStorage !== 'undefined'
      ? (localStorage.getItem('categoryWidth') ?? '220px')
      : '220px'
  );

  $effect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sidebarWidth', sidebarWidth);
    }
  });

  $effect(() => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('categoryWidth', categoryWidth);
    }
  });

  function handleKeydown(e: KeyboardEvent) {
    const meta = e.metaKey || e.ctrlKey;
    if (!meta) return;

    const target = e.target as HTMLElement;
    const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';

    if (e.key === 'k') {
      e.preventDefault();
      searchBarEl?.focus();
      return;
    }

    if (isInput) return;

    if (e.key === 'n') {
      e.preventDefault();
      uiEvents.requestNewPrompt();
      return;
    }

    if (e.key === 't') {
      e.preventDefault();
      goto('/templates');
      return;
    }
  }

  function handleSearchSelect(result: { projectId: string; promptId: string }) {
    goto(`/projects/${result.projectId}?prompt=${result.promptId}`);
  }

  function handleTitleBarMousedown(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('button, input, a, textarea, select, [role="button"], [role="textbox"]')) return;
    getCurrentWindow().startDragging();
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<div class="app-shell">
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="title-bar" onmousedown={handleTitleBarMousedown}>
    <div class="title-bar-left"></div>
    <div class="title-bar-center">
      <SearchBar bind:this={searchBarEl} onresultselect={handleSearchSelect} />
    </div>
    <div class="title-bar-right">
      <button class="toolbar-btn" onclick={() => showImport = true} title="Import">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 2v7M4 6l3 3 3-3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 10v1a1 1 0 001 1h8a1 1 0 001-1v-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="toolbar-btn" onclick={() => showExport = true} title="Export">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 9V2M4 5l3-3 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 10v1a1 1 0 001 1h8a1 1 0 001-1v-1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  </div>

  <div class="columns">
    {@render children()}
  </div>
</div>

<Toast />

<ExportDialog open={showExport} onclose={() => showExport = false} />
<ImportDialog open={showImport} onclose={() => showImport = false} />

<style>
  .app-shell {
    display: flex;
    flex-direction: column;
    height: 100vh;
    overflow: hidden;
    background: var(--color-bg-primary);
  }

  .title-bar {
    height: 52px;
    display: grid;
    /* 72px = macOS traffic lights zone */
    grid-template-columns: 72px 1fr auto;
    align-items: center;
    background: var(--color-bg-sidebar);
    border-bottom: 1px solid var(--color-border-inverse);
    flex-shrink: 0;
    padding-right: var(--space-3);
    cursor: default;
    user-select: none;
    -webkit-user-select: none;
  }

  .title-bar-left {
    /* spacer matching macOS traffic lights footprint */
  }

  .title-bar-center {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0 var(--space-3);
  }

  .title-bar-center :global(.search-wrapper) {
    width: 100%;
    max-width: 400px;
  }

  .title-bar-right {
    display: flex;
    align-items: center;
    gap: var(--space-1);
  }

  .toolbar-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: rgba(255, 255, 255, 0.45);
    border-radius: var(--radius-md);
    border: none;
    background: transparent;
    cursor: pointer;
    transition: background var(--transition-fast), color var(--transition-fast);
  }

  .toolbar-btn:hover {
    background: rgba(255, 255, 255, 0.08);
    color: rgba(255, 255, 255, 0.9);
  }

  .columns {
    display: flex;
    flex: 1;
    overflow: hidden;
    min-height: 0;
  }
</style>
