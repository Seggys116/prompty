<script lang="ts">
  import type { TemplateSection } from '$lib/types';

  interface Props {
    section: TemplateSection;
    canMoveUp?: boolean;
    canMoveDown?: boolean;
    toggleSections?: TemplateSection[];  // all toggle sections in template for depends_on dropdown
    onchange?: (update: Partial<TemplateSection>) => void;
    onremove?: () => void;
    onmoveup?: () => void;
    onmovedown?: () => void;
  }

  let { section, canMoveUp = true, canMoveDown = true, toggleSections = [], onchange, onremove, onmoveup, onmovedown }: Props = $props();

  function addOption() {
    onchange?.({ options: [...(section.options ?? []), { label: '', content: '' }] });
  }

  function removeOption(index: number) {
    const updated = (section.options ?? []).filter((_, i) => i !== index);
    onchange?.({ options: updated });
  }

  function updateOption(index: number, field: 'label' | 'content', value: string) {
    const updated = (section.options ?? []).map((o, i) => i === index ? { ...o, [field]: value } : o);
    onchange?.({ options: updated });
  }

  const badgeLabel: Record<string, string> = {
    static: 'Static',
    field: 'Field',
    toggle: 'Toggle',
    select: 'Select',
    checkbox: 'Checkbox',
  };

  const inlineFieldHint = '{{field_key}}';
</script>

<div class="section-editor" class:is-field={section.type === 'field'} class:is-toggle={section.type === 'toggle'} class:is-select={section.type === 'select'} class:is-checkbox={section.type === 'checkbox'}>
  <div class="section-header">
    <div class="section-type-badge" class:field={section.type === 'field'} class:toggle={section.type === 'toggle'} class:select={section.type === 'select'} class:checkbox={section.type === 'checkbox'}>
      {badgeLabel[section.type] ?? section.type}
    </div>
    <input
      class="label-input"
      type="text"
      value={section.label}
      placeholder="Section label"
      oninput={(e) => onchange?.({ label: (e.target as HTMLInputElement).value })}
    />
    <div class="section-controls">
      <button type="button" onclick={onmoveup} disabled={!canMoveUp} title="Move up">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 8l4-4 4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button type="button" onclick={onmovedown} disabled={!canMoveDown} title="Move down">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button type="button" class="remove-btn" onclick={onremove} title="Remove">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>

  <div class="section-body">
    {#if section.type === 'static'}
      <textarea
        class="content-input"
        value={section.content ?? ''}
        placeholder="Static text content... Use {inlineFieldHint} to embed inline fields."
        rows="3"
        oninput={(e) => onchange?.({ content: (e.target as HTMLTextAreaElement).value })}
      ></textarea>

    {:else if section.type === 'field'}
      <div class="field-config">
        <div class="field-row">
          <label>Field key</label>
          <input
            type="text"
            class="mono"
            value={section.field_key ?? ''}
            placeholder="field_name"
            oninput={(e) => onchange?.({ field_key: (e.target as HTMLInputElement).value })}
          />
        </div>
        <div class="field-row">
          <label>Placeholder</label>
          <input
            type="text"
            value={section.placeholder ?? ''}
            placeholder="Hint text for this field..."
            oninput={(e) => onchange?.({ placeholder: (e.target as HTMLInputElement).value })}
          />
        </div>
        <div class="field-row">
          <label>Default value</label>
          <input
            type="text"
            value={section.default_value ?? ''}
            placeholder="Optional default..."
            oninput={(e) => onchange?.({ default_value: (e.target as HTMLInputElement).value })}
          />
        </div>
        <div class="field-toggles">
          <label class="toggle">
            <input
              type="checkbox"
              checked={section.required ?? false}
              onchange={(e) => onchange?.({ required: (e.target as HTMLInputElement).checked })}
            />
            Required
          </label>
          <label class="toggle">
            <input
              type="checkbox"
              checked={section.multiline ?? false}
              onchange={(e) => onchange?.({ multiline: (e.target as HTMLInputElement).checked })}
            />
            Multiline
          </label>
        </div>
        {#if toggleSections.length > 0}
          <div class="field-row">
            <label>Depends on</label>
            <select
              value={section.depends_on ?? ''}
              onchange={(e) => onchange?.({ depends_on: (e.target as HTMLSelectElement).value || undefined })}
            >
              <option value="">Always visible</option>
              {#each toggleSections as tgl}
                <option value={tgl.field_key}>{tgl.label} ({tgl.field_key ?? ''})</option>
              {/each}
            </select>
          </div>
        {/if}
      </div>

    {:else if section.type === 'toggle'}
      <div class="field-config">
        <div class="field-row">
          <label>Field key</label>
          <input
            type="text"
            class="mono"
            value={section.field_key ?? ''}
            placeholder="toggle_key"
            oninput={(e) => onchange?.({ field_key: (e.target as HTMLInputElement).value })}
          />
        </div>
        <div class="field-row">
          <label>Default</label>
          <select
            value={section.default_value ?? 'true'}
            onchange={(e) => onchange?.({ default_value: (e.target as HTMLSelectElement).value })}
          >
            <option value="true">ON</option>
            <option value="false">OFF</option>
          </select>
        </div>
        <div class="field-row field-row--col">
          <label>Content (included when ON)</label>
          <textarea
            class="content-input"
            value={section.content ?? ''}
            placeholder="Content to include when this toggle is ON... Use {inlineFieldHint} for inline fields."
            rows="4"
            oninput={(e) => onchange?.({ content: (e.target as HTMLTextAreaElement).value })}
          ></textarea>
        </div>
        {#if toggleSections.length > 0}
          <div class="field-row">
            <label>Depends on</label>
            <select
              value={section.depends_on ?? ''}
              onchange={(e) => onchange?.({ depends_on: (e.target as HTMLSelectElement).value || undefined })}
            >
              <option value="">Always visible</option>
              {#each toggleSections as tgl}
                <option value={tgl.field_key}>{tgl.label} ({tgl.field_key ?? ''})</option>
              {/each}
            </select>
          </div>
        {/if}
      </div>

    {:else if section.type === 'select' || section.type === 'checkbox'}
      <div class="field-config">
        <div class="field-row">
          <label>Field key</label>
          <input
            type="text"
            class="mono"
            value={section.field_key ?? ''}
            placeholder="select_key"
            oninput={(e) => onchange?.({ field_key: (e.target as HTMLInputElement).value })}
          />
        </div>
        {#if section.type === 'select'}
          <div class="field-row">
            <label>Default</label>
            <select
              value={section.default_value ?? ''}
              onchange={(e) => onchange?.({ default_value: (e.target as HTMLSelectElement).value })}
            >
              {#each (section.options ?? []) as opt}
                <option value={opt.label}>{opt.label || '(unnamed)'}</option>
              {/each}
            </select>
          </div>
        {:else}
          <div class="field-row">
            <label>Defaults</label>
            <span class="hint">Check options below to pre-select them</span>
          </div>
        {/if}

        <div class="options-list">
          <div class="options-header">
            <span class="options-label">{section.type === 'checkbox' ? 'Options (multi-select)' : 'Options'}</span>
            <button type="button" class="add-option-btn" onclick={addOption}>+ Option</button>
          </div>
          {#each (section.options ?? []) as opt, i}
            <div class="option-editor">
              <div class="option-header">
                {#if section.type === 'checkbox'}
                  <label class="toggle option-default-check">
                    <input
                      type="checkbox"
                      checked={(section.default_value ?? '').split(',').map(s => s.trim()).includes(opt.label)}
                      onchange={(e) => {
                        const checked = (e.target as HTMLInputElement).checked;
                        const current = (section.default_value ?? '').split(',').map(s => s.trim()).filter(Boolean);
                        const updated = checked
                          ? [...current.filter(l => l !== opt.label), opt.label]
                          : current.filter(l => l !== opt.label);
                        onchange?.({ default_value: updated.join(',') });
                      }}
                    />
                    Default on
                  </label>
                {/if}
                <input
                  type="text"
                  class="option-label-input"
                  value={opt.label}
                  placeholder="Option label"
                  oninput={(e) => updateOption(i, 'label', (e.target as HTMLInputElement).value)}
                />
                <button type="button" class="remove-option-btn" onclick={() => removeOption(i)} title="Remove option">
                  <svg width="10" height="10" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
                </button>
              </div>
              <textarea
                class="option-content-input"
                value={opt.content}
                placeholder="Content included when this option is selected... Use {inlineFieldHint} for inline fields."
                rows="3"
                oninput={(e) => updateOption(i, 'content', (e.target as HTMLTextAreaElement).value)}
              ></textarea>
            </div>
          {/each}
          {#if (section.options ?? []).length === 0}
            <div class="options-empty">No options yet. Click "+ Option" to add one.</div>
          {/if}
        </div>
        {#if toggleSections.length > 0}
          <div class="field-row">
            <label>Depends on</label>
            <select
              value={section.depends_on ?? ''}
              onchange={(e) => onchange?.({ depends_on: (e.target as HTMLSelectElement).value || undefined })}
            >
              <option value="">Always visible</option>
              {#each toggleSections as tgl}
                <option value={tgl.field_key}>{tgl.label} ({tgl.field_key ?? ''})</option>
              {/each}
            </select>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .section-editor {
    border-bottom: 1px solid var(--color-border);
    background: var(--color-surface);
  }
  .section-editor.is-field { background: var(--color-accent-subtle); }
  .section-editor.is-toggle { background: color-mix(in srgb, var(--color-success, #22c55e) 6%, var(--color-surface)); }
  .section-editor.is-select { background: color-mix(in srgb, var(--color-warning, #f59e0b) 6%, var(--color-surface)); }
  .section-editor.is-checkbox { background: color-mix(in srgb, var(--color-info, #6366f1) 6%, var(--color-surface)); }
  .section-header {
    display: flex; align-items: center; gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid var(--color-border);
  }
  .section-type-badge {
    font-size: var(--text-xs); font-weight: var(--font-weight-semibold);
    padding: 2px var(--space-2); border-radius: var(--radius-full);
    background: var(--color-bg-secondary); color: var(--color-text-tertiary);
    flex-shrink: 0; text-transform: uppercase; letter-spacing: 0.04em;
  }
  .section-type-badge.field { background: var(--color-accent-border); color: var(--color-accent); }
  .section-type-badge.toggle { background: color-mix(in srgb, var(--color-success, #22c55e) 20%, transparent); color: var(--color-success, #16a34a); }
  .section-type-badge.select { background: color-mix(in srgb, var(--color-warning, #f59e0b) 20%, transparent); color: var(--color-warning, #d97706); }
  .section-type-badge.checkbox { background: color-mix(in srgb, var(--color-info, #6366f1) 20%, transparent); color: var(--color-info, #4f46e5); }
  .label-input {
    flex: 1; font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    border: none; background: transparent; color: var(--color-text-primary);
    font-family: var(--font-sans); padding: var(--space-1) 0;
  }
  .label-input:focus { outline: none; border-bottom: 1px solid var(--color-accent); }
  .section-controls { display: flex; gap: 2px; flex-shrink: 0; }
  .section-controls button {
    width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm); color: var(--color-text-tertiary);
    transition: background var(--transition-fast); border: none; background: none; cursor: pointer;
  }
  .section-controls button:hover:not(:disabled) { background: var(--color-bg-secondary); color: var(--color-text-primary); }
  .section-controls button:disabled { opacity: 0.3; cursor: not-allowed; }
  .section-controls .remove-btn:hover:not(:disabled) { background: var(--color-error-subtle); color: var(--color-error); }
  .section-body { padding: var(--space-3); }
  .content-input {
    width: 100%; resize: vertical; min-height: 80px;
    padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface); line-height: var(--line-height-relaxed);
    box-sizing: border-box;
  }
  .content-input:focus { border-color: var(--color-accent); outline: none; }
  .field-config { display: flex; flex-direction: column; gap: var(--space-3); }
  .field-row { display: flex; align-items: center; gap: var(--space-3); }
  .field-row--col { flex-direction: column; align-items: stretch; gap: var(--space-1); }
  .field-row label { font-size: var(--text-xs); font-weight: var(--font-weight-medium); color: var(--color-text-tertiary); width: 90px; flex-shrink: 0; }
  .field-row--col label { width: auto; }
  .field-row input, .field-row select {
    flex: 1; padding: var(--space-1) var(--space-2); border: 1px solid var(--color-border);
    border-radius: var(--radius-sm); font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
  }
  .field-row input:focus, .field-row select:focus { border-color: var(--color-accent); outline: none; }
  .field-row input.mono { font-family: var(--font-mono); }
  .field-row .hint { font-size: var(--text-xs); color: var(--color-text-tertiary); font-style: italic; }
  .field-toggles { display: flex; gap: var(--space-4); }
  .toggle {
    display: flex; align-items: center; gap: var(--space-2);
    font-size: var(--text-sm); color: var(--color-text-secondary); cursor: pointer;
  }
  .toggle input[type="checkbox"] { cursor: pointer; accent-color: var(--color-accent); }
  .options-list { display: flex; flex-direction: column; gap: var(--space-2); }
  .options-header { display: flex; align-items: center; justify-content: space-between; }
  .options-label { font-size: var(--text-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-tertiary); text-transform: uppercase; letter-spacing: 0.04em; }
  .add-option-btn {
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    padding: 2px var(--space-2); border-radius: var(--radius-sm);
    border: 1px solid var(--color-border); background: var(--color-surface);
    color: var(--color-text-secondary); font-family: var(--font-sans); cursor: pointer;
  }
  .add-option-btn:hover { border-color: var(--color-accent); color: var(--color-accent); }
  .option-editor {
    border: 1px solid var(--color-border); border-radius: var(--radius-md);
    background: var(--color-surface); overflow: hidden;
  }
  .option-header { display: flex; align-items: center; gap: var(--space-2); padding: var(--space-2) var(--space-2); border-bottom: 1px solid var(--color-border); background: var(--color-bg-secondary); }
  .option-label-input {
    flex: 1; font-size: var(--text-sm); border: none; background: transparent;
    color: var(--color-text-primary); font-family: var(--font-sans); padding: var(--space-1) 0;
  }
  .option-label-input:focus { outline: none; }
  .option-default-check { font-size: var(--text-xs); flex-shrink: 0; }
  .remove-option-btn {
    width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-sm); border: none; background: none; cursor: pointer;
    color: var(--color-text-tertiary); flex-shrink: 0;
  }
  .remove-option-btn:hover { background: var(--color-error-subtle); color: var(--color-error); }
  .option-content-input {
    width: 100%; resize: vertical; min-height: 60px;
    padding: var(--space-2) var(--space-3); border: none;
    font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
    line-height: var(--line-height-relaxed); box-sizing: border-box;
  }
  .option-content-input:focus { outline: 1px solid var(--color-accent); }
  .options-empty { font-size: var(--text-xs); color: var(--color-text-tertiary); text-align: center; padding: var(--space-3); font-style: italic; }
</style>
