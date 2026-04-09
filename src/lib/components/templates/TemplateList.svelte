<script lang="ts">
  import type { Template } from '$lib/types';

  interface Props {
    templates: Template[];
    getPromptCount: (id: string) => number;
    onedit?: (t: Template) => void;
    ondelete?: (t: Template) => void;
    onuse?: (t: Template) => void;
  }

  let { templates, getPromptCount, onedit, ondelete, onuse }: Props = $props();
</script>

<div class="template-list">
  {#if templates.length === 0}
    <div class="empty">
      <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
        <rect x="8" y="8" width="32" height="32" rx="4" stroke="currentColor" stroke-width="2"/>
        <path d="M16 18h16M16 24h10M16 30h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
      <p>No templates yet</p>
      <span>Create a template to build structured prompts</span>
    </div>
  {:else}
    <div class="grid">
      {#each templates as template (template.id)}
        <div class="template-card">
          <div class="card-header">
            <div class="card-title-row">
              <h3 class="card-title">{template.name}</h3>
              <div class="card-actions">
                <button onclick={() => onedit?.(template)} title="Edit">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button class="danger" onclick={() => ondelete?.(template)} title="Delete">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 4h10M5 4V3h4v1M5 6v4M9 6v4M3 4l.5 7h7L11 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
            {#if template.description}
              <p class="card-desc">{template.description}</p>
            {/if}
          </div>
          <div class="card-body">
            <div class="sections-preview">
              {#each template.sections.slice(0, 4) as section}
                <div class="section-pill" class:field={section.type === 'field'}>
                  {#if section.type === 'field'}
                    <span class="pill-icon">{'{}'}</span>
                  {/if}
                  {section.label}
                </div>
              {/each}
              {#if template.sections.length > 4}
                <span class="more">+{template.sections.length - 4} more</span>
              {/if}
            </div>
          </div>
          <div class="card-footer">
            <span class="count">{getPromptCount(template.id)} prompt{getPromptCount(template.id) !== 1 ? 's' : ''}</span>
            <div class="footer-right">
              {#if template.tags.length > 0}
                <div class="tags">
                  {#each template.tags.slice(0, 3) as tag}
                    <span class="tag">{tag}</span>
                  {/each}
                </div>
              {/if}
              <button class="use-btn" onclick={() => onuse?.(template)} title="Use template">
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                  <rect x="1" y="1" width="11" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/>
                  <path d="M4.5 6.5h4M7 4.5l2 2-2 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Use
              </button>
            </div>
          </div>
        </div>
      {/each}
    </div>
  {/if}
</div>

<style>
  .template-list { flex: 1; overflow-y: auto; padding: var(--space-6); }
  .empty {
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    height: 100%; gap: var(--space-3); color: var(--color-text-tertiary);
    min-height: 300px;
  }
  .empty p { font-size: var(--text-base); font-weight: var(--font-weight-medium); color: var(--color-text-secondary); }
  .empty span { font-size: var(--text-sm); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: var(--space-4); }
  .template-card {
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-lg); display: flex; flex-direction: column;
    transition: box-shadow var(--transition-base);
  }
  .template-card:hover { box-shadow: var(--shadow-md); }
  .card-header { padding: var(--space-4); border-bottom: 1px solid var(--color-border); }
  .card-title-row { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2); }
  .card-title { font-size: var(--text-base); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); }
  .card-desc { font-size: var(--text-sm); color: var(--color-text-tertiary); margin-top: var(--space-1); line-height: var(--line-height-relaxed); }
  .card-actions { display: flex; gap: var(--space-1); flex-shrink: 0; }
  .card-actions button {
    width: 28px; height: 28px; display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-md); color: var(--color-text-tertiary);
    transition: background var(--transition-fast), color var(--transition-fast);
    border: none; background: none; cursor: pointer;
  }
  .card-actions button:hover { background: var(--color-bg-secondary); color: var(--color-text-primary); }
  .card-actions button.danger:hover { background: var(--color-error-subtle); color: var(--color-error); }
  .card-body { padding: var(--space-4); }
  .sections-preview { display: flex; flex-wrap: wrap; gap: var(--space-1); }
  .section-pill {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 2px var(--space-2); border-radius: var(--radius-full);
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    background: var(--color-bg-secondary); color: var(--color-text-secondary);
    border: 1px solid var(--color-border);
  }
  .section-pill.field { background: var(--color-accent-subtle); color: var(--color-accent); border-color: var(--color-accent-border); }
  .pill-icon { font-family: var(--font-mono); font-size: 10px; }
  .more { font-size: var(--text-xs); color: var(--color-text-tertiary); padding: 2px var(--space-2); }
  .card-footer {
    padding: var(--space-3) var(--space-4); border-top: 1px solid var(--color-border);
    display: flex; align-items: center; justify-content: space-between; gap: var(--space-2);
  }
  .count { font-size: var(--text-xs); color: var(--color-text-tertiary); }
  .footer-right { display: flex; align-items: center; gap: var(--space-2); }
  .use-btn {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 3px var(--space-2); border-radius: var(--radius-md);
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    font-family: var(--font-sans); cursor: pointer;
    background: var(--color-accent-subtle); color: var(--color-accent);
    border: 1px solid var(--color-accent-border);
    transition: background var(--transition-fast), border-color var(--transition-fast);
  }
  .use-btn:hover { background: var(--color-accent); color: white; border-color: var(--color-accent); }
  .tags { display: flex; gap: var(--space-1); }
  .tag {
    font-size: var(--text-xs); padding: 1px var(--space-2);
    background: var(--color-bg-secondary); border-radius: var(--radius-full);
    color: var(--color-text-tertiary); border: 1px solid var(--color-border);
  }
</style>
