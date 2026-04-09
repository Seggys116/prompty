<script lang="ts">
  import type { Fragment } from '$lib/types';

  interface Props {
    fragment: Fragment;
    index: number;
    dragging?: boolean;
    ondragstart?: (e: DragEvent) => void;
    ondragend?: (e: DragEvent) => void;
    ondragover?: (e: DragEvent) => void;
    ondrop?: (e: DragEvent) => void;
    onremove?: () => void;
  }

  let {
    fragment,
    index,
    dragging = false,
    ondragstart,
    ondragend,
    ondragover,
    ondrop,
    onremove,
  }: Props = $props();

  let preview = $derived(fragment.content.slice(0, 120).replace(/\s+/g, ' '));
</script>

<div
  class="fragment-block"
  class:dragging
  draggable="true"
  ondragstart={ondragstart}
  ondragend={ondragend}
  ondragover={ondragover}
  ondrop={ondrop}
  role="listitem"
>
  <div class="drag-handle" title="Drag to reorder">
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="4" cy="3" r="1" fill="currentColor"/>
      <circle cx="4" cy="6" r="1" fill="currentColor"/>
      <circle cx="4" cy="9" r="1" fill="currentColor"/>
      <circle cx="8" cy="3" r="1" fill="currentColor"/>
      <circle cx="8" cy="6" r="1" fill="currentColor"/>
      <circle cx="8" cy="9" r="1" fill="currentColor"/>
    </svg>
  </div>
  <div class="block-index">{index + 1}</div>
  <div class="block-body">
    <div class="block-name">{fragment.name}</div>
    {#if preview}
      <div class="block-preview">{preview}{fragment.content.length > 120 ? '...' : ''}</div>
    {/if}
    {#if fragment.tags.length > 0}
      <div class="block-tags">
        {#each fragment.tags.slice(0, 3) as tag}
          <span class="tag">{tag}</span>
        {/each}
      </div>
    {/if}
  </div>
  <button class="remove-btn" onclick={onremove} title="Remove from canvas" type="button">
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  </button>
</div>

<style>
  .fragment-block {
    display: flex; align-items: flex-start; gap: var(--space-2);
    padding: var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); background: var(--color-surface);
    transition: border-color var(--transition-fast), box-shadow var(--transition-fast), opacity var(--transition-fast);
    cursor: grab;
  }
  .fragment-block:hover { border-color: var(--color-border-strong); box-shadow: var(--shadow-sm); }
  .fragment-block.dragging { opacity: 0.4; border-color: var(--color-accent); }
  .drag-handle {
    flex-shrink: 0; color: var(--color-text-tertiary); cursor: grab;
    padding-top: 2px;
  }
  .block-index {
    flex-shrink: 0; width: 20px; height: 20px;
    display: flex; align-items: center; justify-content: center;
    background: var(--color-bg-secondary); border-radius: var(--radius-full);
    font-size: var(--text-xs); font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary); margin-top: 1px;
  }
  .block-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--space-1); }
  .block-name { font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
  .block-preview {
    font-size: var(--text-xs); color: var(--color-text-tertiary);
    font-family: var(--font-mono); line-height: var(--line-height-relaxed);
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .block-tags { display: flex; flex-wrap: wrap; gap: var(--space-1); }
  .tag {
    font-size: var(--text-xs); padding: 1px var(--space-2);
    background: var(--color-bg-secondary); border-radius: var(--radius-full);
    color: var(--color-text-tertiary); border: 1px solid var(--color-border);
  }
  .remove-btn {
    flex-shrink: 0; width: 20px; height: 20px;
    display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm); color: var(--color-text-tertiary);
    border: none; background: transparent; cursor: pointer;
    transition: background var(--transition-fast), color var(--transition-fast);
  }
  .remove-btn:hover { background: var(--color-error-subtle); color: var(--color-error); }
</style>
