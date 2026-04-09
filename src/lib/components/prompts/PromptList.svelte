<script lang="ts">
  import PromptCard from './PromptCard.svelte';
  import PromptEditor from './PromptEditor.svelte';
  import Modal from '$lib/components/shared/Modal.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import ContextMenu from '$lib/components/shared/ContextMenu.svelte';
  import { promptService } from '$lib/services/prompt-service.svelte';
  import { templateService } from '$lib/services/template-service.svelte';
  import { categoryService } from '$lib/services/category-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import type { AnyPrompt, Category } from '$lib/types';

  interface Props {
    projectId: string;
    categories: Category[];
  }

  let { projectId, categories }: Props = $props();

  let activeCategoryId = $derived(categoryService.activeCategoryId);

  let visiblePrompts = $derived(
    activeCategoryId
      ? promptService.prompts.filter((p: AnyPrompt) => p.category_id === activeCategoryId)
      : promptService.prompts.filter((p: AnyPrompt) => categories.some(c => c.id === p.category_id))
  );

  let selectedPrompt = $state<AnyPrompt | null>(null);
  let showNew = $state(false);
  let showEdit = $state(false);
  let deletingPrompt = $state<AnyPrompt | null>(null);
  let saving = $state(false);
  let contextMenu = $state<{ x: number; y: number; prompt: AnyPrompt } | null>(null);

  function getTemplate(templateId: string | null) {
    if (!templateId) return null;
    return templateService.templates.find(t => t.id === templateId) ?? null;
  }

  async function savePrompt(data: any) {
    saving = true;
    try {
      if (showEdit && selectedPrompt) {
        await promptService.update(selectedPrompt.id, data);
        showEdit = false;
        showToast('Prompt updated');
      } else {
        await promptService.create({ ...data, category_id: activeCategoryId ?? categories[0]?.id, sort_order: visiblePrompts.length * 100 });
        showNew = false;
        showToast('Prompt created');
      }
    } finally {
      saving = false;
    }
  }

  async function deletePrompt() {
    if (!deletingPrompt) return;
    await promptService.delete(deletingPrompt.id);
    if (selectedPrompt?.id === deletingPrompt.id) selectedPrompt = null;
    deletingPrompt = null;
    showToast('Prompt deleted');
  }
</script>

{#if contextMenu}
  <ContextMenu
    x={contextMenu.x} y={contextMenu.y}
    onclose={() => contextMenu = null}
    items={[
      { label: 'Edit', action: () => { selectedPrompt = contextMenu!.prompt; showEdit = true; contextMenu = null; } },
      { separator: true },
      { label: 'Delete', danger: true, action: () => { deletingPrompt = contextMenu!.prompt; contextMenu = null; } },
    ]}
  />
{/if}

<div class="prompt-list-area">
  <div class="list-header">
    <span class="header-title">
      {activeCategoryId
        ? (categories.find(c => c.id === activeCategoryId)?.name ?? 'Prompts')
        : 'All Prompts'}
      <span class="count">({visiblePrompts.length})</span>
    </span>
    <button class="add-btn" onclick={() => showNew = true}>
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path d="M7 2v10M2 7h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      New prompt
    </button>
  </div>

  <div class="prompt-grid">
    {#if visiblePrompts.length === 0}
      <div class="empty">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="6" y="6" width="28" height="28" rx="3" stroke="currentColor" stroke-width="1.5"/>
          <path d="M13 15h14M13 20h10M13 25h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <p>No prompts yet</p>
        <button class="empty-action" onclick={() => showNew = true}>Create your first prompt</button>
      </div>
    {:else}
      {#each visiblePrompts as prompt (prompt.id)}
        <PromptCard
          {prompt}
          template={getTemplate(prompt.template_id)}
          active={selectedPrompt?.id === prompt.id}
          onclick={() => { selectedPrompt = prompt; showEdit = true; }}
          oncontextmenu={(e) => { e.preventDefault(); contextMenu = { x: e.clientX, y: e.clientY, prompt }; }}
        />
      {/each}
    {/if}
  </div>
</div>

<!-- New/Edit prompt modal -->
<Modal
  open={showNew || showEdit}
  title={showNew ? 'New Prompt' : 'Edit Prompt'}
  width="680px"
  onclose={() => { showNew = false; showEdit = false; selectedPrompt = null; }}
>
  <PromptEditor
    initial={showEdit ? selectedPrompt : null}
    {categories}
    defaultCategoryId={activeCategoryId ?? categories[0]?.id}
    loading={saving}
    onsubmit={savePrompt}
    oncancel={() => { showNew = false; showEdit = false; selectedPrompt = null; }}
  />
</Modal>

<ConfirmDialog
  open={!!deletingPrompt}
  title="Delete prompt"
  message={`Delete "${deletingPrompt?.title}"?`}
  confirmLabel="Delete" danger
  onconfirm={deletePrompt}
  oncancel={() => deletingPrompt = null}
/>

<style>
  .prompt-list-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
  .list-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: var(--space-4) var(--space-6); border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  .header-title { font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-secondary); }
  .count { color: var(--color-text-tertiary); font-weight: var(--font-weight-normal); margin-left: var(--space-1); }
  .add-btn {
    display: flex; align-items: center; gap: var(--space-1);
    padding: var(--space-2) var(--space-3); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    background: var(--color-accent); color: white; border: none;
    font-family: var(--font-sans); cursor: pointer;
    transition: background var(--transition-fast);
  }
  .add-btn:hover { background: var(--color-accent-hover); }
  .prompt-grid {
    flex: 1; overflow-y: auto; padding: var(--space-5) var(--space-6);
    display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-4); align-content: start;
  }
  .empty {
    grid-column: 1 / -1;
    display: flex; flex-direction: column; align-items: center;
    justify-content: center; padding: var(--space-12);
    gap: var(--space-3); color: var(--color-text-tertiary);
    min-height: 240px;
  }
  .empty p { font-size: var(--text-base); font-weight: var(--font-weight-medium); color: var(--color-text-secondary); }
  .empty-action {
    font-size: var(--text-sm); color: var(--color-accent); background: none; border: none;
    font-family: var(--font-sans); cursor: pointer; font-weight: var(--font-weight-medium);
  }
  .empty-action:hover { text-decoration: underline; }
</style>
