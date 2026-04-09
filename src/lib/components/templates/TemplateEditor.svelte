<script lang="ts">
  import TemplateSectionEditor from './TemplateSectionEditor.svelte';
  import TemplateFieldPreview from './TemplateFieldPreview.svelte';
  import TagInput from '$lib/components/shared/TagInput.svelte';
  import type { Template, TemplateSection } from '$lib/types';

  interface Props {
    initial?: Template;
    loading?: boolean;
    onsubmit?: (data: Omit<Template, 'id' | 'created_at' | 'updated_at'>) => void | Promise<void>;
    oncancel?: () => void;
  }

  let { initial, loading = false, onsubmit, oncancel }: Props = $props();

  let name = $state(initial?.name ?? '');
  let description = $state(initial?.description ?? '');
  let tags = $state<string[]>(initial?.tags ?? []);
  let sections = $state<TemplateSection[]>(
    initial?.sections ? [...initial.sections].sort((a, b) => a.sort_order - b.sort_order) : []
  );
  let showPreview = $state(false);

  let toggleSections = $derived(sections.filter(s => s.type === 'toggle'));

  function addStaticSection() {
    sections = [...sections, {
      id: crypto.randomUUID(),
      type: 'static',
      label: 'Section',
      content: '',
      sort_order: sections.length * 100,
    }];
  }

  function addFieldSection() {
    sections = [...sections, {
      id: crypto.randomUUID(),
      type: 'field',
      label: 'Field',
      field_key: `field_${sections.length}`,
      placeholder: '',
      default_value: '',
      required: false,
      multiline: false,
      sort_order: sections.length * 100,
    }];
  }

  function addToggleSection() {
    sections = [...sections, {
      id: crypto.randomUUID(),
      type: 'toggle',
      label: 'Toggle',
      field_key: `toggle_${sections.length}`,
      content: '',
      default_value: 'true',
      sort_order: sections.length * 100,
    }];
  }

  function addSelectSection() {
    sections = [...sections, {
      id: crypto.randomUUID(),
      type: 'select',
      label: 'Select',
      field_key: `select_${sections.length}`,
      options: [],
      default_value: '',
      sort_order: sections.length * 100,
    }];
  }

  function addCheckboxSection() {
    sections = [...sections, {
      id: crypto.randomUUID(),
      type: 'checkbox',
      label: 'Checkbox',
      field_key: `checkbox_${sections.length}`,
      options: [],
      default_value: '',
      sort_order: sections.length * 100,
    }];
  }

  function removeSection(id: string) {
    sections = sections.filter(s => s.id !== id);
  }

  function updateSection(id: string, update: Partial<TemplateSection>) {
    sections = sections.map(s => s.id === id ? { ...s, ...update } : s);
  }

  function moveSection(id: string, direction: 'up' | 'down') {
    const idx = sections.findIndex(s => s.id === id);
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === sections.length - 1) return;
    const newSections = [...sections];
    const target = direction === 'up' ? idx - 1 : idx + 1;
    [newSections[idx], newSections[target]] = [newSections[target], newSections[idx]];
    sections = newSections.map((s, i) => ({ ...s, sort_order: i * 100 }));
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    if (!name.trim()) return;
    await onsubmit?.({
      name: name.trim(),
      description: description.trim(),
      sections: sections.map((s, i) => ({ ...s, sort_order: i * 100 })),
      tags,
      sort_order: initial?.sort_order ?? 0,
    });
  }
</script>

<form onsubmit={handleSubmit} class="template-editor">
  <div class="editor-fields">
    <div class="field">
      <label for="tmpl-name">Template name</label>
      <input id="tmpl-name" type="text" bind:value={name} placeholder="My Template" required autofocus />
    </div>
    <div class="field">
      <label for="tmpl-desc">Description (optional)</label>
      <input id="tmpl-desc" type="text" bind:value={description} placeholder="What this template is for..." />
    </div>
    <div class="field">
      <label>Tags</label>
      <TagInput bind:tags />
    </div>
  </div>

  <div class="sections-area">
    <div class="sections-header">
      <span class="sections-title">Sections</span>
      <div class="add-btns">
        <button type="button" class="add-section-btn" onclick={addStaticSection}>+ Static</button>
        <button type="button" class="add-section-btn field" onclick={addFieldSection}>+ Field</button>
        <button type="button" class="add-section-btn toggle" onclick={addToggleSection}>+ Toggle</button>
        <button type="button" class="add-section-btn select" onclick={addSelectSection}>+ Select</button>
        <button type="button" class="add-section-btn checkbox" onclick={addCheckboxSection}>+ Checkbox</button>
      </div>
    </div>

    {#if sections.length === 0}
      <div class="sections-empty">Add sections to build your template structure</div>
    {:else}
      <div class="sections-list">
        {#each sections as section, i (section.id)}
          <TemplateSectionEditor
            {section}
            {toggleSections}
            canMoveUp={i > 0}
            canMoveDown={i < sections.length - 1}
            onchange={(update) => updateSection(section.id, update)}
            onremove={() => removeSection(section.id)}
            onmoveup={() => moveSection(section.id, 'up')}
            onmovedown={() => moveSection(section.id, 'down')}
          />
        {/each}
      </div>
    {/if}
  </div>

  {#if sections.length > 0}
    <div class="preview-toggle">
      <button type="button" class="preview-btn" onclick={() => showPreview = !showPreview}>
        {showPreview ? 'Hide' : 'Show'} preview
      </button>
    </div>
    {#if showPreview}
      <TemplateFieldPreview {sections} />
    {/if}
  {/if}

  <div class="actions">
    <button type="button" class="btn-cancel" onclick={oncancel}>Cancel</button>
    <button type="submit" class="btn-primary" disabled={!name.trim() || loading}>
      {loading ? 'Saving...' : 'Save template'}
    </button>
  </div>
</form>

<style>
  .template-editor { display: flex; flex-direction: column; gap: var(--space-6); }
  .editor-fields { display: flex; flex-direction: column; gap: var(--space-4); }
  .field { display: flex; flex-direction: column; gap: var(--space-2); }
  label { font-size: var(--text-sm); font-weight: var(--font-weight-medium); color: var(--color-text-secondary); }
  input {
    padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-base); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
  }
  input:focus { border-color: var(--color-accent); outline: none; }
  .sections-area {
    border: 1px solid var(--color-border); border-radius: var(--radius-lg);
    overflow: hidden; background: var(--color-bg-secondary);
  }
  .sections-header {
    display: flex; align-items: center; justify-content: space-between;
    padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }
  .sections-title { font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-secondary); }
  .add-btns { display: flex; gap: var(--space-2); }
  .add-section-btn {
    padding: var(--space-1) var(--space-3); border-radius: var(--radius-md);
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    border: 1px solid var(--color-border); background: var(--color-surface);
    color: var(--color-text-secondary); font-family: var(--font-sans); cursor: pointer;
    transition: border-color var(--transition-fast), color var(--transition-fast);
  }
  .add-section-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
  .add-section-btn.field { border-color: var(--color-accent-border); color: var(--color-accent); background: var(--color-accent-subtle); }
  .add-section-btn.toggle { border-color: color-mix(in srgb, var(--color-success, #22c55e) 40%, transparent); color: var(--color-success, #16a34a); background: color-mix(in srgb, var(--color-success, #22c55e) 8%, var(--color-surface)); }
  .add-section-btn.select { border-color: color-mix(in srgb, var(--color-warning, #f59e0b) 40%, transparent); color: var(--color-warning, #d97706); background: color-mix(in srgb, var(--color-warning, #f59e0b) 8%, var(--color-surface)); }
  .add-section-btn.checkbox { border-color: color-mix(in srgb, var(--color-info, #6366f1) 40%, transparent); color: var(--color-info, #4f46e5); background: color-mix(in srgb, var(--color-info, #6366f1) 8%, var(--color-surface)); }
  .sections-empty { padding: var(--space-6); text-align: center; color: var(--color-text-tertiary); font-size: var(--text-sm); }
  .sections-list { display: flex; flex-direction: column; gap: 0; }
  .preview-toggle { display: flex; }
  .preview-btn {
    font-size: var(--text-sm); color: var(--color-accent); background: none; border: none;
    font-family: var(--font-sans); cursor: pointer; padding: 0;
  }
  .preview-btn:hover { text-decoration: underline; }
  .actions { display: flex; justify-content: flex-end; gap: var(--space-3); }
  .btn-cancel {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary); background: var(--color-bg-secondary);
    border: 1px solid var(--color-border); font-family: var(--font-sans); cursor: pointer;
  }
  .btn-primary {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    background: var(--color-accent); color: white; border: none;
    font-family: var(--font-sans); cursor: pointer;
  }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
