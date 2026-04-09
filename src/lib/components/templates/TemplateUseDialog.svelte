<script lang="ts">
  import { writeText } from '@tauri-apps/plugin-clipboard-manager';
  import Modal from '$lib/components/shared/Modal.svelte';
  import { renderTemplate, getTemplateVariables, getMissingRequiredFields } from '$lib/utils/template-renderer';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import type { Template } from '$lib/types';

  interface Props {
    template: Template | null;
    onclose: () => void;
  }

  let { template, onclose }: Props = $props();

  let fieldValues = $state<Record<string, string>>({});
  let copying = $state(false);

  $effect(() => {
    if (template) {
      const defaults: Record<string, string> = {};
      for (const section of getTemplateVariables(template)) {
        if (section.field_key) {
          defaults[section.field_key] = section.default_value ?? (section.type === 'toggle' ? 'true' : '');
        }
      }
      fieldValues = defaults;
    }
  });

  let fields = $derived(template ? getTemplateVariables(template, fieldValues) : []);
  let rendered = $derived(template ? renderTemplate(template, fieldValues) : '');
  let missingRequired = $derived(template ? getMissingRequiredFields(template, fieldValues) : []);
  let canCopy = $derived(missingRequired.length === 0 && rendered.trim().length > 0);

  // Synthetic inline fields have id starting with 'inline__'
  let inlineFields = $derived(fields.filter(f => f.id.startsWith('inline__')));
  let sectionFields = $derived(fields.filter(f => !f.id.startsWith('inline__')));

  async function handleCopy() {
    if (!canCopy || !template) return;
    copying = true;
    try {
      await writeText(rendered);
      showToast('Copied to clipboard');
      onclose();
    } catch {
      showToast('Failed to copy', 'error');
    } finally {
      copying = false;
    }
  }

  function handleKeydown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCopy();
    }
  }

  function toggleCheckbox(fieldKey: string, optionLabel: string, checked: boolean) {
    const current = new Set((fieldValues[fieldKey] ?? '').split(',').map(s => s.trim()).filter(Boolean));
    if (checked) current.add(optionLabel); else current.delete(optionLabel);
    fieldValues = { ...fieldValues, [fieldKey]: [...current].join(',') };
  }
</script>

<svelte:window onkeydown={handleKeydown} />

<Modal open={!!template} title={template?.name ?? ''} width="560px" onclose={onclose}>
  <div class="use-dialog">
    {#if sectionFields.length > 0}
      <div class="fields">
        {#each sectionFields as field (field.id)}
          <div class="field-row">
            {#if field.type === 'toggle'}
              <label class="toggle-row">
                <input
                  type="checkbox"
                  checked={(fieldValues[field.field_key!] ?? 'true') === 'true'}
                  onchange={(e) => fieldValues = { ...fieldValues, [field.field_key!]: (e.target as HTMLInputElement).checked ? 'true' : 'false' }}
                />
                <span class="toggle-label-text">{field.label}</span>
              </label>
            {:else if field.type === 'select'}
              <label for="field-{field.field_key}">{field.label}</label>
              <select
                id="field-{field.field_key}"
                bind:value={fieldValues[field.field_key!]}
              >
                {#each (field.options ?? []) as opt}
                  <option value={opt.label}>{opt.label}</option>
                {/each}
              </select>
            {:else if field.type === 'checkbox'}
              <label>{field.label}</label>
              <div class="checkbox-group">
                {#each (field.options ?? []) as opt}
                  {@const selected = new Set((fieldValues[field.field_key!] ?? field.default_value ?? '').split(',').map(s => s.trim()).filter(Boolean))}
                  <label class="checkbox-option">
                    <input
                      type="checkbox"
                      checked={selected.has(opt.label)}
                      onchange={(e) => toggleCheckbox(field.field_key!, opt.label, (e.target as HTMLInputElement).checked)}
                    />
                    {opt.label}
                  </label>
                {/each}
              </div>
            {:else if field.multiline}
              <label for="field-{field.field_key}">
                {field.label}
                {#if field.required}<span class="required">*</span>{/if}
              </label>
              <textarea
                id="field-{field.field_key}"
                placeholder={field.placeholder ?? ''}
                rows={4}
                bind:value={fieldValues[field.field_key!]}
              ></textarea>
            {:else}
              <label for="field-{field.field_key}">
                {field.label}
                {#if field.required}<span class="required">*</span>{/if}
              </label>
              <input
                id="field-{field.field_key}"
                type="text"
                placeholder={field.placeholder ?? ''}
                bind:value={fieldValues[field.field_key!]}
              />
            {/if}
          </div>
        {/each}
      </div>
    {/if}

    {#if inlineFields.length > 0}
      <div class="inline-fields-section">
        <div class="inline-fields-header">Inline Fields</div>
        <div class="fields">
          {#each inlineFields as field (field.id)}
            <div class="field-row">
              <label for="inline-{field.field_key}">{field.label}</label>
              <input
                id="inline-{field.field_key}"
                type="text"
                placeholder={field.placeholder || `Value for {{${field.field_key}}}`}
                bind:value={fieldValues[field.field_key!]}
              />
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if rendered.trim()}
      <div class="preview">
        <span class="preview-label">Preview</span>
        <pre class="preview-content">{rendered}</pre>
      </div>
    {/if}

    {#if missingRequired.length > 0}
      <p class="missing-hint">Required: {missingRequired.join(', ')}</p>
    {/if}
  </div>

  {#snippet footer()}
    <button class="btn-cancel" onclick={onclose}>Cancel</button>
    <button class="btn-copy" onclick={handleCopy} disabled={!canCopy || copying}>
      {copying ? 'Copying...' : 'Copy'}&nbsp;<kbd>⌘↵</kbd>
    </button>
  {/snippet}
</Modal>

<style>
  .use-dialog { display: flex; flex-direction: column; gap: var(--space-5); }
  .fields { display: flex; flex-direction: column; gap: var(--space-4); }
  .field-row { display: flex; flex-direction: column; gap: var(--space-2); }
  label {
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
  }
  .required { color: var(--color-accent); margin-left: 2px; }
  input[type="text"], textarea, select {
    width: 100%;
    resize: vertical;
  }
  .toggle-row {
    display: flex; align-items: center; gap: var(--space-3);
    cursor: pointer; font-size: var(--text-sm);
    font-weight: var(--font-weight-medium); color: var(--color-text-secondary);
  }
  .toggle-row input[type="checkbox"] { width: auto; accent-color: var(--color-accent); cursor: pointer; width: 16px; height: 16px; }
  .toggle-label-text { user-select: none; }
  .checkbox-group { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .checkbox-option {
    display: flex; align-items: center; gap: var(--space-2);
    font-size: var(--text-sm); color: var(--color-text-secondary); cursor: pointer;
    font-weight: var(--font-weight-normal);
  }
  .checkbox-option input[type="checkbox"] { width: auto; accent-color: var(--color-accent); cursor: pointer; }
  .inline-fields-section { display: flex; flex-direction: column; gap: var(--space-3); }
  .inline-fields-header {
    font-size: var(--text-xs); font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em;
    padding-bottom: var(--space-1); border-bottom: 1px solid var(--color-border);
  }
  .preview {
    display: flex; flex-direction: column; gap: var(--space-2);
    border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden;
  }
  .preview-label {
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em;
    padding: var(--space-2) var(--space-3); background: var(--color-bg-secondary);
    border-bottom: 1px solid var(--color-border);
  }
  .preview-content {
    font-family: var(--font-mono); font-size: var(--text-xs);
    color: var(--color-text-secondary); line-height: var(--line-height-relaxed);
    white-space: pre-wrap; word-break: break-word; padding: var(--space-3);
    margin: 0; max-height: 200px; overflow-y: auto; background: var(--color-bg-primary);
  }
  .missing-hint { font-size: var(--text-xs); color: var(--color-text-tertiary); }
  .btn-cancel {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary); background: var(--color-bg-secondary);
    border: 1px solid var(--color-border); font-family: var(--font-sans); cursor: pointer;
  }
  .btn-copy {
    display: flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    background: var(--color-accent); color: white; border: none;
    font-family: var(--font-sans); cursor: pointer; transition: background var(--transition-fast);
  }
  .btn-copy:hover:not(:disabled) { background: var(--color-accent-hover); }
  .btn-copy:disabled { opacity: 0.5; cursor: not-allowed; }
  kbd { font-family: var(--font-mono); font-size: var(--text-xs); opacity: 0.7; }
</style>
