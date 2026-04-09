<script lang="ts">
  import { open } from '@tauri-apps/plugin-dialog';
  import { readTextFile } from '@tauri-apps/plugin-fs';
  import Modal from '$lib/components/shared/Modal.svelte';
  import { importData, validateExportData, type ExportData } from '$lib/utils/import-export';
  import { projectService } from '$lib/services/project-service.svelte';
  import { categoryService } from '$lib/services/category-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';

  interface Props {
    open: boolean;
    onclose?: () => void;
  }

  let { open: isOpen, onclose }: Props = $props();

  interface Preview {
    projects: number;
    categories: number;
    prompts: number;
    templates: number;
    fragments: number;
    data: ExportData;
  }

  let preview = $state<Preview | null>(null);
  let parseError = $state<string | null>(null);
  let importing = $state(false);
  let picking = $state(false);

  $effect(() => {
    if (!isOpen) {
      preview = null;
      parseError = null;
    }
  });

  async function pickFile() {
    picking = true;
    preview = null;
    parseError = null;
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'JSON', extensions: ['json'] }],
      });
      if (!selected) return;
      const filePath = typeof selected === 'string' ? selected : selected;
      const text = await readTextFile(filePath);
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        parseError = 'File is not valid JSON.';
        return;
      }
      if (!validateExportData(parsed)) {
        parseError = 'File does not appear to be a valid Prompty export (missing version or required fields).';
        return;
      }
      const data = parsed as ExportData;
      let totalCategories = 0;
      let totalPrompts = 0;
      for (const p of data.projects) {
        totalCategories += p.categories.length;
        for (const c of p.categories) {
          totalPrompts += c.prompts.length;
        }
      }
      preview = {
        projects: data.projects.length,
        categories: totalCategories,
        prompts: totalPrompts,
        templates: data.templates.length,
        fragments: data.fragments.length,
        data,
      };
    } finally {
      picking = false;
    }
  }

  async function handleImport() {
    if (!preview) return;
    importing = true;
    try {
      await importData(preview.data);
      await Promise.all([
        projectService.refresh(),
        categoryService.refresh(),
      ]);
      showToast(`Imported ${preview.projects} project${preview.projects !== 1 ? 's' : ''} successfully`);
      onclose?.();
    } catch (err) {
      showToast(`Import failed: ${err}`, 'error');
    } finally {
      importing = false;
    }
  }
</script>

<Modal open={isOpen} title="Import" onclose={onclose} width="440px">
  <div class="import-body">
    <button class="choose-btn" onclick={pickFile} disabled={picking}>
      {picking ? 'Opening...' : 'Choose export file...'}
    </button>

    {#if parseError}
      <div class="error-msg">{parseError}</div>
    {/if}

    {#if preview}
      <div class="preview-box">
        <div class="preview-title">File preview</div>
        <div class="preview-stats">
          <div class="stat-row">
            <span class="stat-label">Projects</span>
            <span class="stat-value">{preview.projects}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Categories</span>
            <span class="stat-value">{preview.categories}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Prompts</span>
            <span class="stat-value">{preview.prompts}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Templates</span>
            <span class="stat-value">{preview.templates}</span>
          </div>
          <div class="stat-row">
            <span class="stat-label">Fragments</span>
            <span class="stat-value">{preview.fragments}</span>
          </div>
        </div>
        <p class="preview-note">All imported records will receive new IDs and will be added to your existing data.</p>
      </div>
    {/if}
  </div>

  {#snippet footer()}
    <button class="btn-cancel" onclick={onclose}>Cancel</button>
    <button
      class="btn-primary"
      onclick={handleImport}
      disabled={!preview || importing}
    >
      {importing ? 'Importing...' : 'Import'}
    </button>
  {/snippet}
</Modal>

<style>
  .import-body {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }

  .choose-btn {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    background: var(--color-bg-secondary);
    border: 1px dashed var(--color-border);
    font-family: var(--font-sans);
    cursor: pointer;
    width: 100%;
    transition: border-color var(--transition-fast), color var(--transition-fast);
  }

  .choose-btn:hover:not(:disabled) {
    border-color: var(--color-accent);
    color: var(--color-accent);
  }

  .choose-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .error-msg {
    padding: var(--space-3);
    background: var(--color-error-subtle);
    border: 1px solid var(--color-error);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    color: var(--color-error);
  }

  .preview-box {
    background: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }

  .preview-title {
    font-size: var(--text-xs);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary);
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .preview-stats {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .stat-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stat-label {
    font-size: var(--text-sm);
    color: var(--color-text-secondary);
  }

  .stat-value {
    font-size: var(--text-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
  }

  .preview-note {
    font-size: var(--text-xs);
    color: var(--color-text-tertiary);
    line-height: var(--line-height-relaxed);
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
