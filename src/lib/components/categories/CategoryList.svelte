<script lang="ts">
  import CategoryItem from './CategoryItem.svelte';
  import CategoryForm from './CategoryForm.svelte';
  import Modal from '$lib/components/shared/Modal.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import ContextMenu from '$lib/components/shared/ContextMenu.svelte';
  import { categoryService } from '$lib/services/category-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import type { Category } from '$lib/types';

  interface Props {
    projectId: string;
  }

  let { projectId }: Props = $props();

  let categories = $derived(
    categoryService.categories
      .filter(c => c.project_id === projectId)
      .sort((a, b) => a.sort_order - b.sort_order)
  );
  let activeCategoryId = $derived(categoryService.activeCategoryId);

  let showNew = $state(false);
  let editingCategory = $state<Category | null>(null);
  let deletingCategory = $state<Category | null>(null);
  let saving = $state(false);
  let contextMenu = $state<{ x: number; y: number; category: Category } | null>(null);

  // Drag state
  let dragId = $state<string | null>(null);
  let dragOverId = $state<string | null>(null);

  async function createCategory(data: { name: string; color: string }) {
    saving = true;
    try {
      await categoryService.create({ ...data, project_id: projectId, sort_order: categories.length * 100 });
      showNew = false;
      showToast('Category created');
    } finally {
      saving = false;
    }
  }

  async function editCategory(data: { name: string; color: string }) {
    if (!editingCategory) return;
    saving = true;
    try {
      await categoryService.update(editingCategory.id, data);
      editingCategory = null;
      showToast('Category updated');
    } finally {
      saving = false;
    }
  }

  async function deleteCategory() {
    if (!deletingCategory) return;
    await categoryService.delete(deletingCategory.id);
    deletingCategory = null;
    showToast('Category deleted');
  }

  function handleDragStart(id: string) { dragId = id; }
  function handleDragOver(id: string) { dragOverId = id; }
  async function handleDrop() {
    if (!dragId || !dragOverId || dragId === dragOverId) { dragId = null; dragOverId = null; return; }
    const ids = categories.map(c => c.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(dragOverId);
    const reordered = [...ids];
    reordered.splice(from, 1);
    reordered.splice(to, 0, dragId);
    await categoryService.reorder(reordered);
    dragId = null; dragOverId = null;
  }
</script>

{#if contextMenu}
  <ContextMenu
    x={contextMenu.x} y={contextMenu.y}
    onclose={() => contextMenu = null}
    items={[
      { label: 'Edit', action: () => { editingCategory = contextMenu!.category; contextMenu = null; } },
      { separator: true },
      { label: 'Delete', danger: true, action: () => { deletingCategory = contextMenu!.category; contextMenu = null; } },
    ]}
  />
{/if}

<div class="category-list">
  <div class="list-header">
    <span class="header-title">Categories</span>
    <button class="add-btn" onclick={() => showNew = true} title="New category">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 2v10M2 7h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </div>

  <nav class="items" ondrop={handleDrop} ondragover={(e) => e.preventDefault()}>
    <button
      class="all-item"
      class:active={activeCategoryId === null}
      onclick={() => categoryService.setActive(null)}
    >
      All prompts
    </button>
    {#each categories as category (category.id)}
      <CategoryItem
        {category}
        active={activeCategoryId === category.id}
        dragging={dragId === category.id}
        dragOver={dragOverId === category.id}
        onclick={() => categoryService.setActive(category.id)}
        oncontextmenu={(e) => { e.preventDefault(); contextMenu = { x: e.clientX, y: e.clientY, category }; }}
        ondragstart={() => handleDragStart(category.id)}
        ondragover={() => handleDragOver(category.id)}
      />
    {:else}
      <div class="empty-cats">No categories yet</div>
    {/each}
  </nav>
</div>

<Modal open={showNew} title="New Category" onclose={() => showNew = false}>
  <CategoryForm loading={saving} onsubmit={createCategory} oncancel={() => showNew = false} />
</Modal>

<Modal open={!!editingCategory} title="Edit Category" onclose={() => editingCategory = null}>
  {#if editingCategory}
    <CategoryForm
      initial={{ name: editingCategory.name, color: editingCategory.color }}
      loading={saving}
      onsubmit={editCategory}
      oncancel={() => editingCategory = null}
    />
  {/if}
</Modal>

<ConfirmDialog
  open={!!deletingCategory}
  title="Delete category"
  message={`Delete "${deletingCategory?.name}" and all its prompts?`}
  confirmLabel="Delete" danger
  onconfirm={deleteCategory}
  oncancel={() => deletingCategory = null}
/>

<style>
  .category-list {
    width: 220px;
    flex-shrink: 0;
    background: var(--color-bg-secondary);
    border-right: 1px solid var(--color-border);
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  .list-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4) var(--space-4) var(--space-2);
    flex-shrink: 0;
  }
  .header-title {
    font-size: var(--text-xs);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .add-btn {
    width: 24px; height: 24px;
    display: flex; align-items: center; justify-content: center;
    color: var(--color-text-tertiary);
    border-radius: var(--radius-md);
    transition: background var(--transition-fast), color var(--transition-fast);
    border: none;
    background: transparent;
    cursor: pointer;
  }
  .add-btn:hover { background: var(--color-bg-tertiary); color: var(--color-text-primary); }
  .items {
    flex: 1; overflow-y: auto;
    padding: var(--space-1) var(--space-2) var(--space-2);
    display: flex; flex-direction: column; gap: 2px;
  }
  .all-item {
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    text-align: left; width: 100%;
    transition: background var(--transition-fast), color var(--transition-fast);
    border: none;
    background: transparent;
    font-family: var(--font-sans);
    cursor: pointer;
  }
  .all-item:hover { background: var(--color-surface-hover); color: var(--color-text-primary); }
  .all-item.active { background: var(--color-surface-active); color: var(--color-text-primary); }
  .empty-cats {
    padding: var(--space-4) var(--space-3);
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
    text-align: center;
  }
</style>
