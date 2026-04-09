<script lang="ts">
  import type { Category } from '$lib/types';

  interface Props {
    category: Category;
    active?: boolean;
    dragging?: boolean;
    dragOver?: boolean;
    onclick?: () => void;
    oncontextmenu?: (e: MouseEvent) => void;
    ondragstart?: () => void;
    ondragover?: () => void;
  }

  let { category, active = false, dragging = false, dragOver = false, onclick, oncontextmenu, ondragstart, ondragover }: Props = $props();
</script>

<button
  class="category-item"
  class:active
  class:dragging
  class:drag-over={dragOver}
  {onclick}
  {oncontextmenu}
  draggable="true"
  ondragstart={ondragstart}
  ondragover={(e) => { e.preventDefault(); ondragover?.(); }}
>
  <span class="dot" style="background: {category.color}"></span>
  <span class="name">{category.name}</span>
</button>

<style>
  .category-item {
    display: flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    text-align: left; width: 100%;
    transition: background var(--transition-fast), color var(--transition-fast);
    cursor: grab;
    border: none;
    background: transparent;
    font-family: var(--font-sans);
  }
  .category-item:hover { background: var(--color-surface-hover); color: var(--color-text-primary); }
  .category-item.active { background: var(--color-surface-active); color: var(--color-text-primary); }
  .category-item.dragging { opacity: 0.4; }
  .category-item.drag-over { background: var(--color-accent-subtle); }
  .dot {
    width: 8px; height: 8px;
    border-radius: var(--radius-full);
    flex-shrink: 0;
  }
  .name {
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
</style>
