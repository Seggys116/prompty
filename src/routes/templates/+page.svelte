<script lang="ts">
  import { onMount } from 'svelte';
  import AppSidebar from '$lib/components/layout/AppSidebar.svelte';
  import TemplateList from '$lib/components/templates/TemplateList.svelte';
  import TemplateEditor from '$lib/components/templates/TemplateEditor.svelte';
  import TemplateUseDialog from '$lib/components/templates/TemplateUseDialog.svelte';
  import Modal from '$lib/components/shared/Modal.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import { templateService } from '$lib/services/template-service.svelte';
  import { promptService } from '$lib/services/prompt-service.svelte';
  import { writeText } from '@tauri-apps/plugin-clipboard-manager';
  import { renderTemplate, getTemplateVariables } from '$lib/utils/template-renderer';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import type { Template } from '$lib/types';

  let editingTemplate = $state<Template | null>(null);
  let usingTemplate = $state<Template | null>(null);
  let showNew = $state(false);
  let deletingTemplate = $state<Template | null>(null);
  let saving = $state(false);

  onMount(async () => {
    await Promise.all([
      templateService.init(),
      promptService.init(),
    ]);
  });

  function getPromptCount(templateId: string): number {
    return promptService.prompts.filter((p: any) => p.template_id === templateId).length;
  }

  async function createTemplate(data: Omit<Template, 'id' | 'created_at' | 'updated_at'>) {
    saving = true;
    try {
      await templateService.create(data);
      showNew = false;
      showToast('Template created');
    } catch (err) {
      showToast(`Failed to save template: ${String(err)}`, 'error');
    } finally {
      saving = false;
    }
  }

  async function updateTemplate(data: Omit<Template, 'id' | 'created_at' | 'updated_at'>) {
    if (!editingTemplate) return;
    saving = true;
    try {
      await templateService.update(editingTemplate.id, data);
      editingTemplate = null;
      showToast('Template updated');
    } catch (err) {
      showToast(`Failed to update template: ${String(err)}`, 'error');
    } finally {
      saving = false;
    }
  }

  async function handleUse(template: Template) {
    const fields = getTemplateVariables(template);
    if (fields.length === 0) {
      // No fields — build default values from static sections and copy immediately
      const defaults: Record<string, string> = {};
      const rendered = renderTemplate(template, defaults);
      if (rendered.trim()) {
        try {
          await writeText(rendered);
          showToast('Copied to clipboard');
        } catch {
          showToast('Failed to copy', 'error');
        }
      }
    } else {
      usingTemplate = template;
    }
  }

  async function deleteTemplate() {
    if (!deletingTemplate) return;
    await templateService.delete(deletingTemplate.id);
    deletingTemplate = null;
    showToast('Template deleted');
  }
</script>

<AppSidebar />

<div class="templates-page">
  <div class="page-header">
    <div>
      <h1>Templates</h1>
      <p class="subtitle">Reusable prompt structures with fillable fields</p>
    </div>
    <button class="btn-primary" onclick={() => showNew = true}>New template</button>
  </div>

  <TemplateList
    templates={templateService.templates}
    {getPromptCount}
    onedit={(t) => editingTemplate = t}
    ondelete={(t) => deletingTemplate = t}
    onuse={handleUse}
  />
</div>

<TemplateUseDialog template={usingTemplate} onclose={() => usingTemplate = null} />

<!-- New template modal -->
<Modal open={showNew} title="New Template" width="680px" onclose={() => showNew = false}>
  <TemplateEditor
    loading={saving}
    onsubmit={createTemplate}
    oncancel={() => showNew = false}
  />
</Modal>

<!-- Edit template modal -->
<Modal open={!!editingTemplate} title="Edit Template" width="680px" onclose={() => editingTemplate = null}>
  {#if editingTemplate}
    <TemplateEditor
      initial={editingTemplate}
      loading={saving}
      onsubmit={updateTemplate}
      oncancel={() => editingTemplate = null}
    />
  {/if}
</Modal>

<ConfirmDialog
  open={!!deletingTemplate}
  title="Delete template"
  message={`Delete "${deletingTemplate?.name}"? Prompts using this template will lose their template binding.`}
  confirmLabel="Delete" danger
  onconfirm={deleteTemplate}
  oncancel={() => deletingTemplate = null}
/>

<style>
  .templates-page {
    flex: 1; display: flex; flex-direction: column; overflow: hidden;
    background: var(--color-bg-primary);
  }
  .page-header {
    display: flex; align-items: flex-start; justify-content: space-between;
    padding: var(--space-6); border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
  }
  h1 { font-size: var(--text-xl); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
  .subtitle { font-size: var(--text-sm); color: var(--color-text-tertiary); margin-top: var(--space-1); }
  .btn-primary {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    background: var(--color-accent); color: white; border: none;
    font-family: var(--font-sans); cursor: pointer; transition: background var(--transition-fast);
    flex-shrink: 0;
  }
  .btn-primary:hover { background: var(--color-accent-hover); }
</style>
