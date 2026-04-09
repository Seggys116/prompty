<script lang="ts">
  import { fragmentService } from '$lib/services/fragment-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import TagInput from '$lib/components/shared/TagInput.svelte';
  import type { Fragment } from '$lib/types';

  interface Props {
    fragmentIds: string[];
  }

  let { fragmentIds = $bindable([]) }: Props = $props();

  let search = $state('');
  let editingFragment = $state<Fragment | null>(null);
  let showNewForm = $state(false);
  let deletingFragment = $state<Fragment | null>(null);
  let saving = $state(false);

  // New fragment form state
  let newName = $state('');
  let newContent = $state('');
  let newTags = $state<string[]>([]);

  // Edit form state
  let editName = $state('');
  let editContent = $state('');
  let editTags = $state<string[]>([]);

  let filteredFragments = $derived(
    search.trim()
      ? fragmentService.fragments.filter(f =>
          f.name.toLowerCase().includes(search.toLowerCase()) ||
          f.content.toLowerCase().includes(search.toLowerCase()) ||
          f.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
        )
      : fragmentService.fragments
  );

  function startEdit(fragment: Fragment) {
    editingFragment = fragment;
    editName = fragment.name;
    editContent = fragment.content;
    editTags = [...fragment.tags];
    showNewForm = false;
  }

  function cancelEdit() {
    editingFragment = null;
    editName = '';
    editContent = '';
    editTags = [];
  }

  function startNew() {
    showNewForm = true;
    editingFragment = null;
    newName = '';
    newContent = '';
    newTags = [];
  }

  function cancelNew() {
    showNewForm = false;
    newName = '';
    newContent = '';
    newTags = [];
  }

  async function saveNew() {
    if (!newName.trim() || !newContent.trim()) return;
    saving = true;
    try {
      await fragmentService.create({
        name: newName.trim(),
        content: newContent.trim(),
        tags: newTags,
        sort_order: fragmentService.fragments.length * 100,
      });
      showToast('Fragment created');
      cancelNew();
    } finally {
      saving = false;
    }
  }

  async function saveEdit() {
    if (!editingFragment || !editName.trim() || !editContent.trim()) return;
    saving = true;
    try {
      await fragmentService.update(editingFragment.id, {
        name: editName.trim(),
        content: editContent.trim(),
        tags: editTags,
      });
      showToast('Fragment updated');
      cancelEdit();
    } finally {
      saving = false;
    }
  }

  async function deleteFragment() {
    if (!deletingFragment) return;
    const id = deletingFragment.id;
    await fragmentService.delete(id);
    // Also remove from canvas if present
    if (fragmentIds.includes(id)) {
      fragmentIds = fragmentIds.filter(fid => fid !== id);
    }
    deletingFragment = null;
    showToast('Fragment deleted');
  }

  function handleDragStart(e: DragEvent, fragment: Fragment) {
    e.dataTransfer!.effectAllowed = 'copy';
    e.dataTransfer!.setData('fragment-id', fragment.id);
  }

  function addToCanvas(fragment: Fragment) {
    if (!fragmentIds.includes(fragment.id)) {
      fragmentIds = [...fragmentIds, fragment.id];
    }
  }
</script>

<ConfirmDialog
  open={!!deletingFragment}
  title="Delete fragment"
  message={`Delete "${deletingFragment?.name}"? This will also remove it from any canvas it is on.`}
  confirmLabel="Delete"
  danger
  onconfirm={deleteFragment}
  oncancel={() => deletingFragment = null}
/>

<div class="palette">
  <div class="palette-header">
    <span class="palette-title">Fragments</span>
    <button class="add-btn" onclick={startNew} title="New fragment" type="button">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </div>

  <div class="palette-search">
    <svg class="search-icon" width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="5" cy="5" r="3.5" stroke="currentColor" stroke-width="1.2"/>
      <path d="M8 8l2.5 2.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
    </svg>
    <input
      type="text"
      placeholder="Search fragments..."
      bind:value={search}
      class="search-input"
    />
  </div>

  {#if showNewForm}
    <div class="inline-form">
      <div class="form-title">New fragment</div>
      <input
        type="text"
        placeholder="Name"
        bind:value={newName}
        class="form-input"
        autofocus
      />
      <textarea
        placeholder="Content..."
        bind:value={newContent}
        rows="4"
        class="form-textarea"
      ></textarea>
      <TagInput bind:tags={newTags} />
      <div class="form-actions">
        <button type="button" class="btn-cancel" onclick={cancelNew}>Cancel</button>
        <button
          type="button"
          class="btn-save"
          onclick={saveNew}
          disabled={!newName.trim() || !newContent.trim() || saving}
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
    </div>
  {/if}

  <div class="fragment-list">
    {#if filteredFragments.length === 0 && !showNewForm}
      <div class="empty">
        {#if search}
          <p>No fragments match "{search}"</p>
        {:else}
          <p>No fragments yet</p>
          <button type="button" class="empty-action" onclick={startNew}>Create one</button>
        {/if}
      </div>
    {:else}
      {#each filteredFragments as fragment (fragment.id)}
        {#if editingFragment?.id === fragment.id}
          <div class="inline-form editing">
            <div class="form-title">Edit fragment</div>
            <input
              type="text"
              placeholder="Name"
              bind:value={editName}
              class="form-input"
            />
            <textarea
              placeholder="Content..."
              bind:value={editContent}
              rows="4"
              class="form-textarea"
            ></textarea>
            <TagInput bind:tags={editTags} />
            <div class="form-actions">
              <button type="button" class="btn-cancel" onclick={cancelEdit}>Cancel</button>
              <button
                type="button"
                class="btn-save"
                onclick={saveEdit}
                disabled={!editName.trim() || !editContent.trim() || saving}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        {:else}
          <div
            class="palette-item"
            draggable="true"
            ondragstart={(e) => handleDragStart(e, fragment)}
            role="listitem"
          >
            <div class="item-drag-handle">
              <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                <circle cx="3" cy="2.5" r="0.9" fill="currentColor"/>
                <circle cx="3" cy="5" r="0.9" fill="currentColor"/>
                <circle cx="3" cy="7.5" r="0.9" fill="currentColor"/>
                <circle cx="7" cy="2.5" r="0.9" fill="currentColor"/>
                <circle cx="7" cy="5" r="0.9" fill="currentColor"/>
                <circle cx="7" cy="7.5" r="0.9" fill="currentColor"/>
              </svg>
            </div>
            <div class="item-body">
              <div class="item-name">{fragment.name}</div>
              {#if fragment.content}
                <div class="item-preview">{fragment.content.slice(0, 80).replace(/\s+/g, ' ')}{fragment.content.length > 80 ? '...' : ''}</div>
              {/if}
              {#if fragment.tags.length > 0}
                <div class="item-tags">
                  {#each fragment.tags.slice(0, 2) as tag}
                    <span class="tag">{tag}</span>
                  {/each}
                </div>
              {/if}
            </div>
            <div class="item-actions">
              <button
                type="button"
                class="item-btn add"
                onclick={() => addToCanvas(fragment)}
                title="Add to canvas"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1v10M1 6h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
                </svg>
              </button>
              <button
                type="button"
                class="item-btn edit"
                onclick={() => startEdit(fragment)}
                title="Edit fragment"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 9.5L3.5 8l5-5 1.5 1.5-5 5L3.5 11 2 9.5z" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M7.5 4l1 1" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                </svg>
              </button>
              <button
                type="button"
                class="item-btn danger"
                onclick={() => deletingFragment = fragment}
                title="Delete fragment"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>
        {/if}
      {/each}
    {/if}
  </div>
</div>

<style>
  .palette { display: flex; flex-direction: column; height: 100%; overflow: hidden; }
  .palette-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-bg-secondary);
    flex-shrink: 0;
  }
  .palette-title { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; }
  .add-btn {
    width: 22px; height: 22px; display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm); border: 1px solid var(--color-border);
    background: var(--color-surface); color: var(--color-text-secondary); cursor: pointer;
    transition: background var(--transition-fast), color var(--transition-fast);
  }
  .add-btn:hover { background: var(--color-accent); color: white; border-color: var(--color-accent); }
  .palette-search {
    display: flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .search-icon { color: var(--color-text-tertiary); flex-shrink: 0; }
  .search-input {
    flex: 1; border: none; outline: none; font-size: var(--text-xs);
    font-family: var(--font-sans); color: var(--color-text-primary); background: transparent;
  }
  .inline-form {
    padding: var(--space-3); border-bottom: 1px solid var(--color-border);
    background: var(--color-bg-secondary); display: flex; flex-direction: column; gap: var(--space-2);
    flex-shrink: 0;
  }
  .inline-form.editing { background: var(--color-accent-subtle); }
  .form-title { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em; }
  .form-input {
    padding: var(--space-1) var(--space-2); border: 1px solid var(--color-border);
    border-radius: var(--radius-sm); font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
  }
  .form-input:focus { border-color: var(--color-accent); outline: none; }
  .form-textarea {
    padding: var(--space-2); border: 1px solid var(--color-border);
    border-radius: var(--radius-sm); font-size: var(--text-xs); font-family: var(--font-mono);
    color: var(--color-text-primary); background: var(--color-surface);
    resize: vertical; line-height: var(--line-height-relaxed);
  }
  .form-textarea:focus { border-color: var(--color-accent); outline: none; }
  .form-actions { display: flex; justify-content: flex-end; gap: var(--space-2); }
  .btn-cancel {
    padding: var(--space-1) var(--space-2); font-size: var(--text-xs); border-radius: var(--radius-sm);
    border: 1px solid var(--color-border); background: transparent; color: var(--color-text-secondary);
    font-family: var(--font-sans); cursor: pointer;
  }
  .btn-save {
    padding: var(--space-1) var(--space-2); font-size: var(--text-xs); border-radius: var(--radius-sm);
    background: var(--color-accent); color: white; border: none; font-family: var(--font-sans); cursor: pointer;
  }
  .btn-save:disabled { opacity: 0.5; cursor: not-allowed; }
  .fragment-list { flex: 1; overflow-y: auto; }
  .empty {
    padding: var(--space-6); display: flex; flex-direction: column; align-items: center;
    justify-content: center; gap: var(--space-2); color: var(--color-text-tertiary);
    font-size: var(--text-xs); text-align: center;
  }
  .empty-action {
    font-size: var(--text-xs); color: var(--color-accent); background: none; border: none;
    font-family: var(--font-sans); cursor: pointer; font-weight: var(--font-weight-medium);
  }
  .empty-action:hover { text-decoration: underline; }
  .palette-item {
    display: flex; align-items: flex-start; gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
    transition: background var(--transition-fast);
    cursor: grab;
  }
  .palette-item:hover { background: var(--color-surface-hover); }
  .item-drag-handle { flex-shrink: 0; color: var(--color-text-tertiary); padding-top: 2px; cursor: grab; }
  .item-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .item-name { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
  .item-preview {
    font-size: var(--text-xs); color: var(--color-text-tertiary); font-family: var(--font-mono);
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  }
  .item-tags { display: flex; flex-wrap: wrap; gap: 2px; }
  .tag {
    font-size: 10px; padding: 1px 6px;
    background: var(--color-bg-secondary); border-radius: var(--radius-full);
    color: var(--color-text-tertiary); border: 1px solid var(--color-border);
  }
  .item-actions { display: flex; align-items: flex-start; gap: 2px; flex-shrink: 0; }
  .item-btn {
    width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm); border: none; background: transparent; cursor: pointer;
    color: var(--color-text-tertiary); transition: background var(--transition-fast), color var(--transition-fast);
  }
  .item-btn.add:hover { background: var(--color-accent-subtle); color: var(--color-accent); }
  .item-btn.edit:hover { background: var(--color-bg-secondary); color: var(--color-text-primary); }
  .item-btn.danger:hover { background: var(--color-error-subtle); color: var(--color-error); }
</style>
