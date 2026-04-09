<script lang="ts">
  import type { TemplateSection } from '$lib/types';
  import { renderTemplate, getTemplateVariables } from '$lib/utils/template-renderer';

  interface Props {
    sections: TemplateSection[];
  }

  let { sections }: Props = $props();

  const mockTemplate = $derived({
    id: '', name: '', description: '', sections, tags: [], sort_order: 0, created_at: '', updated_at: ''
  });

  let sampleValues = $state<Record<string, string>>({});

  // Initialize defaults when sections change
  $effect(() => {
    const defaults: Record<string, string> = {};
    for (const v of getTemplateVariables(mockTemplate)) {
      if (!(v.field_key! in sampleValues)) {
        defaults[v.field_key!] = v.default_value ?? (v.type === 'toggle' ? 'true' : '');
      }
    }
    if (Object.keys(defaults).length > 0) {
      sampleValues = { ...defaults, ...sampleValues };
    }
  });

  let rendered = $derived(renderTemplate(mockTemplate, sampleValues));
  let interactiveFields = $derived(getTemplateVariables(mockTemplate, sampleValues));
</script>

<div class="preview-area">
  <div class="preview-header">Live Preview</div>

  {#if interactiveFields.length > 0}
    <div class="preview-inputs">
      {#each interactiveFields as section (section.id)}
        <div class="preview-field">
          {#if section.type === 'toggle'}
            <label class="toggle-label">
              <input
                type="checkbox"
                checked={(sampleValues[section.field_key!] ?? section.default_value ?? 'true') === 'true'}
                onchange={(e) => sampleValues = { ...sampleValues, [section.field_key!]: (e.target as HTMLInputElement).checked ? 'true' : 'false' }}
              />
              {section.label}
            </label>
          {:else if section.type === 'select'}
            <label>{section.label}</label>
            <select
              value={sampleValues[section.field_key!] ?? section.default_value ?? ''}
              onchange={(e) => sampleValues = { ...sampleValues, [section.field_key!]: (e.target as HTMLSelectElement).value }}
            >
              {#each (section.options ?? []) as opt}
                <option value={opt.label}>{opt.label}</option>
              {/each}
            </select>
          {:else if section.type === 'checkbox'}
            <label>{section.label}</label>
            <div class="checkbox-group">
              {#each (section.options ?? []) as opt}
                {@const selected = new Set((sampleValues[section.field_key!] ?? section.default_value ?? '').split(',').map(s => s.trim()).filter(Boolean))}
                <label class="checkbox-option">
                  <input
                    type="checkbox"
                    checked={selected.has(opt.label)}
                    onchange={(e) => {
                      const checked = (e.target as HTMLInputElement).checked;
                      const current = new Set((sampleValues[section.field_key!] ?? section.default_value ?? '').split(',').map(s => s.trim()).filter(Boolean));
                      if (checked) current.add(opt.label); else current.delete(opt.label);
                      sampleValues = { ...sampleValues, [section.field_key!]: [...current].join(',') };
                    }}
                  />
                  {opt.label}
                </label>
              {/each}
            </div>
          {:else if section.multiline}
            <label>{section.label}{section.required ? ' *' : ''}</label>
            <textarea
              placeholder={section.placeholder ?? ''}
              rows="2"
              oninput={(e) => sampleValues = { ...sampleValues, [section.field_key!]: (e.target as HTMLTextAreaElement).value }}
            ></textarea>
          {:else}
            <label>{section.label}{section.required ? ' *' : ''}</label>
            <input
              type="text"
              placeholder={section.placeholder ?? ''}
              oninput={(e) => sampleValues = { ...sampleValues, [section.field_key!]: (e.target as HTMLInputElement).value }}
            />
          {/if}
        </div>
      {/each}
    </div>
  {/if}

  <div class="preview-output">
    {#if rendered}
      <pre class="rendered">{rendered}</pre>
    {:else}
      <span class="empty">Fill in fields above to preview the rendered prompt</span>
    {/if}
  </div>
</div>

<style>
  .preview-area {
    border: 1px solid var(--color-border); border-radius: var(--radius-lg);
    overflow: hidden; background: var(--color-surface);
  }
  .preview-header {
    padding: var(--space-2) var(--space-4); background: var(--color-bg-secondary);
    font-size: var(--text-xs); font-weight: var(--font-weight-semibold);
    color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.06em;
    border-bottom: 1px solid var(--color-border);
  }
  .preview-inputs {
    padding: var(--space-4); display: flex; flex-direction: column; gap: var(--space-3);
    border-bottom: 1px solid var(--color-border);
  }
  .preview-field { display: flex; flex-direction: column; gap: var(--space-1); }
  .preview-field label { font-size: var(--text-xs); font-weight: var(--font-weight-medium); color: var(--color-text-tertiary); }
  .preview-field input[type="text"], .preview-field textarea, .preview-field select {
    padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface); resize: vertical;
  }
  .preview-field input[type="text"]:focus, .preview-field textarea:focus, .preview-field select:focus { border-color: var(--color-accent); outline: none; }
  .toggle-label {
    display: flex; align-items: center; gap: var(--space-2);
    font-size: var(--text-sm); color: var(--color-text-secondary); cursor: pointer;
  }
  .toggle-label input[type="checkbox"] { accent-color: var(--color-accent); cursor: pointer; }
  .checkbox-group { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .checkbox-option {
    display: flex; align-items: center; gap: var(--space-1);
    font-size: var(--text-sm); color: var(--color-text-secondary); cursor: pointer;
  }
  .checkbox-option input[type="checkbox"] { accent-color: var(--color-accent); cursor: pointer; }
  .preview-output { padding: var(--space-4); max-height: 240px; overflow-y: auto; }
  .rendered {
    font-family: var(--font-mono); font-size: var(--text-sm); color: var(--color-text-primary);
    white-space: pre-wrap; word-break: break-word; line-height: var(--line-height-relaxed);
    margin: 0;
  }
  .empty { font-size: var(--text-sm); color: var(--color-text-tertiary); font-style: italic; }
</style>
