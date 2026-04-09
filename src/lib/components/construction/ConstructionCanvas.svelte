<script lang="ts">
  import FragmentBlock from './FragmentBlock.svelte';
  import { fragmentService } from '$lib/services/fragment-service.svelte';
  import type { Fragment } from '$lib/types';

  interface Props {
    fragmentIds: string[];
    onchange?: (ids: string[]) => void;
  }

  let { fragmentIds = $bindable([]), onchange }: Props = $props();

  let dragIndex = $state<number | null>(null);
  let dragOverIndex = $state<number | null>(null);

  let fragments = $derived(
    fragmentIds
      .map(id => fragmentService.getFragment(id))
      .filter((f): f is Fragment => f !== null)
  );

  let composedText = $derived(fragments.map(f => f.content).join('\n\n'));

  function removeFragment(index: number) {
    const next = [...fragmentIds];
    next.splice(index, 1);
    fragmentIds = next;
    onchange?.(next);
  }

  function handleDragStart(e: DragEvent, index: number) {
    dragIndex = index;
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', String(index));
  }

  function handleDragEnd() {
    dragIndex = null;
    dragOverIndex = null;
  }

  function handleDragOver(e: DragEvent, index: number) {
    e.preventDefault();
    e.dataTransfer!.dropEffect = 'move';
    dragOverIndex = index;
  }

  function handleDrop(e: DragEvent, dropIndex: number) {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIndex) {
      dragIndex = null;
      dragOverIndex = null;
      return;
    }
    const next = [...fragmentIds];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    fragmentIds = next;
    onchange?.(next);
    dragIndex = null;
    dragOverIndex = null;
  }

  function handleExternalDrop(e: DragEvent) {
    e.preventDefault();
    const id = e.dataTransfer?.getData('fragment-id');
    if (!id || fragmentIds.includes(id)) return;
    const next = [...fragmentIds, id];
    fragmentIds = next;
    onchange?.(next);
  }

  function handleExternalDragOver(e: DragEvent) {
    e.preventDefault();
    e.dataTransfer!.dropEffect = 'copy';
  }
</script>

<div class="canvas-root">
  <div class="canvas-panel">
    <div class="canvas-header">
      <span class="canvas-label">Canvas</span>
      {#if fragments.length > 0}
        <span class="fragment-count">{fragments.length} fragment{fragments.length !== 1 ? 's' : ''}</span>
      {/if}
    </div>

    <div
      class="drop-zone"
      class:has-fragments={fragmentIds.length > 0}
      ondragover={handleExternalDragOver}
      ondrop={handleExternalDrop}
      role="list"
    >
      {#if fragments.length === 0}
        <div class="drop-hint">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="4" width="24" height="24" rx="3" stroke="currentColor" stroke-width="1.5" stroke-dasharray="4 3"/>
            <path d="M16 11v10M11 16h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          <p>Drag fragments here to compose your prompt</p>
        </div>
      {:else}
        <div class="fragment-list">
          {#each fragments as fragment, i (fragment.id)}
            <div
              class="drop-target"
              class:drag-over={dragOverIndex === i && dragIndex !== i}
            >
              <FragmentBlock
                {fragment}
                index={i}
                dragging={dragIndex === i}
                ondragstart={(e) => handleDragStart(e, i)}
                ondragend={handleDragEnd}
                ondragover={(e) => handleDragOver(e, i)}
                ondrop={(e) => handleDrop(e, i)}
                onremove={() => removeFragment(i)}
              />
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>

  {#if composedText}
    <div class="preview-panel">
      <div class="preview-header">
        <span class="preview-label">Preview</span>
        <span class="char-count">{composedText.length} chars</span>
      </div>
      <pre class="preview-text">{composedText}</pre>
    </div>
  {/if}
</div>

<style>
  .canvas-root { display: flex; flex-direction: column; gap: var(--space-3); height: 100%; }
  .canvas-panel { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .canvas-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-bg-secondary);
  }
  .canvas-label { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; }
  .fragment-count { font-size: var(--text-xs); color: var(--color-text-tertiary); }
  .drop-zone {
    flex: 1; overflow-y: auto; padding: var(--space-3);
    min-height: 120px;
  }
  .drop-hint {
    height: 100%; min-height: 120px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: var(--space-2); color: var(--color-text-tertiary);
    border: 2px dashed var(--color-border); border-radius: var(--radius-md);
    padding: var(--space-6);
  }
  .drop-hint p { font-size: var(--text-sm); text-align: center; }
  .fragment-list { display: flex; flex-direction: column; gap: var(--space-2); }
  .drop-target { transition: padding-top var(--transition-fast); }
  .drop-target.drag-over { padding-top: var(--space-3); }
  .preview-panel {
    border: 1px solid var(--color-border); border-radius: var(--radius-md);
    overflow: hidden; flex-shrink: 0; max-height: 200px; display: flex; flex-direction: column;
  }
  .preview-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: var(--space-2) var(--space-3);
    background: var(--color-bg-secondary); border-bottom: 1px solid var(--color-border);
  }
  .preview-label { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; }
  .char-count { font-size: var(--text-xs); color: var(--color-text-tertiary); }
  .preview-text {
    padding: var(--space-3); font-family: var(--font-mono); font-size: var(--text-xs);
    white-space: pre-wrap; word-break: break-word; color: var(--color-text-secondary);
    line-height: var(--line-height-relaxed); overflow-y: auto; flex: 1; margin: 0;
  }
</style>
