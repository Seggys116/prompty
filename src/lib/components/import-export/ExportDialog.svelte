<script lang="ts">
  import { save } from '@tauri-apps/plugin-dialog';
  import { writeTextFile } from '@tauri-apps/plugin-fs';
  import Modal from '$lib/components/shared/Modal.svelte';
  import { projectService } from '$lib/services/project-service.svelte';
  import { exportProjects } from '$lib/utils/import-export';
  import { showToast } from '$lib/components/shared/Toast.svelte';

  interface Props {
    open: boolean;
    onclose?: () => void;
  }

  let { open, onclose }: Props = $props();

  let selectedIds = $state<Set<string>>(new Set());
  let exporting = $state(false);

  $effect(() => {
    if (open) {
      // Select all by default when opened
      selectedIds = new Set(projectService.projects.map(p => p.id));
    }
  });

  function toggleProject(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    selectedIds = next;
  }

  function toggleAll() {
    if (selectedIds.size === projectService.projects.length) {
      selectedIds = new Set();
    } else {
      selectedIds = new Set(projectService.projects.map(p => p.id));
    }
  }

  async function handleExport() {
    if (selectedIds.size === 0) return;
    exporting = true;
    try {
      const data = await exportProjects([...selectedIds]);
      const json = JSON.stringify(data, null, 2);
      const filePath = await save({
        defaultPath: `prompty-export-${new Date().toISOString().slice(0, 10)}.json`,
        filters: [{ name: 'JSON', extensions: ['json'] }],
      });
      if (!filePath) return;
      await writeTextFile(filePath, json);
      showToast('Export saved');
      onclose?.();
    } catch (err) {
      showToast(`Export failed: ${err}`, 'error');
    } finally {
      exporting = false;
    }
  }
</script>

<Modal {open} title="Export Projects" onclose={onclose} width="440px">
  <div class="export-body">
    {#if projectService.projects.length === 0}
      <p class="empty-msg">No projects to export.</p>
    {:else}
      <div class="select-header">
        <button class="select-all-btn" onclick={toggleAll}>
          {selectedIds.size === projectService.projects.length ? 'Deselect all' : 'Select all'}
        </button>
        <span class="selection-count">{selectedIds.size} selected</span>
      </div>

      <div class="project-list">
        {#each projectService.projects as project (project.id)}
          <label class="project-row">
            <input
              type="checkbox"
              checked={selectedIds.has(project.id)}
              onchange={() => toggleProject(project.id)}
            />
            <span class="project-name">{project.name}</span>
          </label>
        {/each}
      </div>
    {/if}
  </div>

  {#snippet footer()}
    <button class="btn-cancel" onclick={onclose}>Cancel</button>
    <button
      class="btn-primary"
      onclick={handleExport}
      disabled={selectedIds.size === 0 || exporting}
    >
      {exporting ? 'Exporting...' : 'Export'}
    </button>
  {/snippet}
</Modal>

<style>
  .export-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .empty-msg {
    font-size: var(--text-sm);
    color: var(--color-text-tertiary);
    text-align: center;
    padding: var(--space-4) 0;
  }

  .select-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .select-all-btn {
    font-size: var(--text-sm);
    color: var(--color-accent);
    background: transparent;
    border: none;
    cursor: pointer;
    font-family: var(--font-sans);
    padding: 0;
  }

  .select-all-btn:hover {
    text-decoration: underline;
  }

  .selection-count {
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
  }

  .project-list {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .project-row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    cursor: pointer;
    transition: background var(--transition-fast);
  }

  .project-row:hover {
    background: var(--color-surface-hover);
  }

  .project-name {
    font-size: var(--text-sm);
    color: var(--color-text-primary);
  }

  input[type="checkbox"] {
    accent-color: var(--color-accent);
    width: 15px;
    height: 15px;
    cursor: pointer;
  }

  .btn-cancel {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    background: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    font-family: var(--font-sans);
    cursor: pointer;
  }

  .btn-cancel:hover {
    background: var(--color-bg-tertiary);
  }

  .btn-primary {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    background: var(--color-accent);
    color: white;
    border: none;
    font-family: var(--font-sans);
    cursor: pointer;
    transition: background var(--transition-fast);
  }

  .btn-primary:hover:not(:disabled) {
    background: var(--color-accent-hover);
  }

  .btn-primary:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
</style>
