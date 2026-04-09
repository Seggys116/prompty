<script lang="ts">
  import { goto } from '$app/navigation';
  import TagInput from '$lib/components/shared/TagInput.svelte';
  import FragmentPalette from '$lib/components/construction/FragmentPalette.svelte';
  import ConstructionCanvas from '$lib/components/construction/ConstructionCanvas.svelte';
  import { templateService } from '$lib/services/template-service.svelte';
  import { renderTemplate, getMissingRequiredFields } from '$lib/utils/template-renderer';
  import type { AnyPrompt, Category, Template, TemplateSection } from '$lib/types';

  type PromptMode = 'plain' | 'composite' | 'template';

  interface Props {
    initial?: AnyPrompt | null;
    categories: Category[];
    defaultCategoryId?: string;
    loading?: boolean;
    onsubmit?: (data: any) => void;
    oncancel?: () => void;
  }

  let { initial, categories, defaultCategoryId, loading = false, onsubmit, oncancel }: Props = $props();

  let title = $state(initial?.title ?? '');
  let categoryId = $state((initial as any)?.category_id ?? defaultCategoryId ?? '');
  let tags = $state<string[]>((initial as any)?.tags ?? []);

  // Mode
  let mode = $state<PromptMode>(
    initial?.template_id ? 'template'
    : (initial as any)?.is_composite ? 'composite'
    : 'plain'
  );

  // Freeform state
  let content = $state((initial as any)?.content ?? '');
  let fragmentIds = $state<string[]>((initial as any)?.fragment_ids ?? []);

  // Template state
  let selectedTemplateId = $state<string | null>(initial?.template_id ?? null);
  let fieldValues = $state<Record<string, string>>((initial as any)?.field_values ?? {});

  let templates = $derived(templateService.templates);
  let selectedTemplate = $derived(templates.find((t: Template) => t.id === selectedTemplateId) ?? null);
  let fieldSections = $derived(
    selectedTemplate?.sections.filter((s: TemplateSection) => s.type === 'field').sort((a: TemplateSection, b: TemplateSection) => a.sort_order - b.sort_order) ?? []
  );
  let renderedPreview = $derived(
    selectedTemplate ? renderTemplate(selectedTemplate, fieldValues) : ''
  );
  let missingFields = $derived(
    selectedTemplate ? getMissingRequiredFields(selectedTemplate, fieldValues) : []
  );

  function handleSubmit(e: Event) {
    e.preventDefault();
    if (!title.trim() || !categoryId) return;

    if (mode === 'template') {
      onsubmit?.({
        title: title.trim(),
        category_id: categoryId,
        template_id: selectedTemplateId,
        field_values: fieldValues,
        tags,
      });
    } else if (mode === 'composite') {
      onsubmit?.({
        title: title.trim(),
        category_id: categoryId,
        template_id: null,
        content: '',
        variables: [],
        is_composite: true,
        fragment_ids: fragmentIds,
        tags,
      });
    } else {
      onsubmit?.({
        title: title.trim(),
        category_id: categoryId,
        template_id: null,
        content,
        variables: [],
        is_composite: false,
        fragment_ids: [],
        tags,
      });
    }
  }
</script>

<form onsubmit={handleSubmit} class="prompt-editor">
  <div class="top-fields">
    <div class="field">
      <label for="prompt-title">Title</label>
      <input id="prompt-title" type="text" bind:value={title} placeholder="Prompt title" required autofocus />
    </div>
    <div class="field">
      <label for="prompt-category">Category</label>
      <select id="prompt-category" bind:value={categoryId}>
        {#each categories as cat}
          <option value={cat.id}>{cat.name}</option>
        {/each}
      </select>
    </div>
  </div>

  <!-- Mode selector -->
  <div class="mode-tabs">
    <button type="button" class="mode-tab" class:active={mode === 'plain'} onclick={() => mode = 'plain'}>Plain text</button>
    <button type="button" class="mode-tab" class:active={mode === 'composite'} onclick={() => mode = 'composite'}>Composite</button>
    <button type="button" class="mode-tab" class:active={mode === 'template'} onclick={() => mode = 'template'}>From template</button>
  </div>

  <!-- Plain text mode -->
  {#if mode === 'plain'}
    <div class="field">
      <label>Content <span class="hint">Use &#123;&#123;variable&#125;&#125; for placeholders</span></label>
      <textarea
        bind:value={content}
        placeholder={"Write your prompt here... Use {{variable_name}} for dynamic parts."}
        rows="10"
        class="mono-textarea"
      ></textarea>
    </div>
  {/if}

  <!-- Composite mode -->
  {#if mode === 'composite'}
    <div class="composite-area">
      <div class="composite-palette">
        <FragmentPalette bind:fragmentIds />
      </div>
      <div class="composite-canvas">
        <ConstructionCanvas bind:fragmentIds />
      </div>
    </div>
  {/if}

  <!-- Template mode -->
  {#if mode === 'template'}
    <div class="field">
      <label for="template-select">Template</label>
      <select id="template-select" bind:value={selectedTemplateId}>
        <option value={null}>Select a template...</option>
        {#each templates as t}
          <option value={t.id}>{t.name}</option>
        {/each}
      </select>
      {#if templates.length === 0}
        <span class="no-templates">
          No templates yet.
          <button type="button" class="link-btn" onclick={() => { oncancel?.(); goto('/templates'); }}>Create one</button>
        </span>
      {/if}
    </div>

    {#if selectedTemplate}
      <div class="template-fields">
        {#each fieldSections as section}
          <div class="field">
            <label>
              {section.label}
              {#if section.required}<span class="required">*</span>{/if}
            </label>
            {#if section.multiline}
              <textarea
                value={fieldValues[section.field_key!] ?? section.default_value ?? ''}
                placeholder={section.placeholder ?? ''}
                rows="4"
                oninput={(e) => fieldValues = { ...fieldValues, [section.field_key!]: (e.target as HTMLTextAreaElement).value }}
              ></textarea>
            {:else}
              <input
                type="text"
                value={fieldValues[section.field_key!] ?? section.default_value ?? ''}
                placeholder={section.placeholder ?? ''}
                oninput={(e) => fieldValues = { ...fieldValues, [section.field_key!]: (e.target as HTMLInputElement).value }}
              />
            {/if}
          </div>
        {/each}

        {#if missingFields.length > 0}
          <p class="missing-hint">Required fields: {missingFields.join(', ')}</p>
        {/if}

        {#if renderedPreview}
          <div class="template-preview">
            <div class="preview-label">
              Preview <span class="template-link" onclick={() => goto('/templates')}>({selectedTemplate.name})</span>
            </div>
            <pre class="preview-content">{renderedPreview}</pre>
          </div>
        {/if}
      </div>
    {/if}
  {/if}

  <div class="field">
    <label>Tags</label>
    <TagInput bind:tags />
  </div>

  <div class="actions">
    <button type="button" class="btn-cancel" onclick={oncancel}>Cancel</button>
    <button type="submit" class="btn-primary" disabled={!title.trim() || !categoryId || loading}>
      {loading ? 'Saving...' : 'Save prompt'}
    </button>
  </div>
</form>

<style>
  .prompt-editor { display: flex; flex-direction: column; gap: var(--space-5); }
  .top-fields { display: grid; grid-template-columns: 1fr auto; gap: var(--space-4); }
  .field { display: flex; flex-direction: column; gap: var(--space-2); }
  label {
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary); display: flex; align-items: center; gap: var(--space-2);
  }
  .hint { font-size: var(--text-xs); color: var(--color-text-tertiary); font-weight: var(--font-weight-normal); font-family: var(--font-mono); }
  .required { color: var(--color-error); }
  input, select {
    padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-base); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
  }
  input:focus, select:focus, textarea:focus { border-color: var(--color-accent); outline: none; }
  textarea {
    padding: var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-sm);
    color: var(--color-text-primary); background: var(--color-surface);
    resize: vertical; line-height: var(--line-height-relaxed); font-family: var(--font-sans);
  }
  .mono-textarea { font-family: var(--font-mono); }
  .mode-tabs { display: flex; border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; }
  .mode-tab {
    flex: 1; padding: var(--space-2); font-size: var(--text-sm);
    font-weight: var(--font-weight-medium); color: var(--color-text-secondary);
    background: var(--color-surface); border: none; font-family: var(--font-sans); cursor: pointer;
    border-right: 1px solid var(--color-border); transition: background var(--transition-fast);
  }
  .mode-tab:last-child { border-right: none; }
  .mode-tab:hover { background: var(--color-surface-hover); color: var(--color-text-primary); }
  .mode-tab.active { background: var(--color-accent); color: white; }
  .composite-area {
    display: grid; grid-template-columns: 220px 1fr;
    border: 1px solid var(--color-border); border-radius: var(--radius-md);
    overflow: hidden; min-height: 320px;
  }
  .composite-palette { border-right: 1px solid var(--color-border); overflow: hidden; display: flex; flex-direction: column; }
  .composite-canvas { overflow: hidden; display: flex; flex-direction: column; padding: var(--space-3); }
  .no-templates { font-size: var(--text-sm); color: var(--color-text-tertiary); }
  .link-btn { background: none; border: none; color: var(--color-accent); font-family: var(--font-sans); cursor: pointer; font-size: var(--text-sm); }
  .link-btn:hover { text-decoration: underline; }
  .template-fields { display: flex; flex-direction: column; gap: var(--space-4); padding: var(--space-4); border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-bg-secondary); }
  .missing-hint { font-size: var(--text-xs); color: var(--color-error); }
  .template-preview { border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; }
  .preview-label {
    padding: var(--space-2) var(--space-3); font-size: var(--text-xs); font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary); background: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border); text-transform: uppercase; letter-spacing: 0.06em;
  }
  .template-link { color: var(--color-accent); cursor: pointer; text-transform: none; font-weight: var(--font-weight-normal); letter-spacing: 0; }
  .template-link:hover { text-decoration: underline; }
  .preview-content {
    padding: var(--space-3); font-family: var(--font-mono); font-size: var(--text-xs);
    white-space: pre-wrap; word-break: break-word; color: var(--color-text-secondary);
    max-height: 200px; overflow-y: auto; line-height: var(--line-height-relaxed); margin: 0;
  }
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
