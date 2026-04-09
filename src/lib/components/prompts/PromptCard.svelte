<script lang="ts">
  import CopyButton from './CopyButton.svelte';
  import type { AnyPrompt, Template } from '$lib/types';
  import { renderTemplate } from '$lib/utils/template-renderer';
  import { getUniqueVariableNames } from '$lib/utils/variables';

  interface Props {
    prompt: AnyPrompt;
    template?: Template | null;
    active?: boolean;
    onclick?: () => void;
    oncontextmenu?: (e: MouseEvent) => void;
  }

  let { prompt, template = null, active = false, onclick, oncontextmenu }: Props = $props();

  let renderedContent = $derived(
    prompt.template_id && template
      ? renderTemplate(template, (prompt as any).field_values ?? {})
      : (prompt as any).content ?? ''
  );

  let variables = $derived(
    prompt.template_id ? [] : getUniqueVariableNames((prompt as any).content ?? '')
  );

  let contentPreview = $derived(renderedContent.slice(0, 160).replace(/\s+/g, ' '));
  let tags = $derived((prompt as any).tags ?? []);
</script>

<div
  class="prompt-card"
  class:active
  role="button"
  tabindex="0"
  {onclick}
  {oncontextmenu}
  onkeydown={(e) => e.key === 'Enter' && onclick?.()}
>
  <div class="card-main">
    <div class="card-header">
      <h3 class="card-title">{prompt.title}</h3>
      <div class="card-actions" onclick={(e) => e.stopPropagation()}>
        <CopyButton content={renderedContent} {variables} label="" size="sm" />
      </div>
    </div>
    {#if contentPreview}
      <p class="card-preview">{contentPreview}{renderedContent.length > 160 ? '...' : ''}</p>
    {/if}
    <div class="card-footer">
      {#if prompt.template_id && template}
        <span class="template-badge">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
            <rect x="1" y="1" width="8" height="8" rx="1" stroke="currentColor" stroke-width="1.2"/>
            <path d="M3 4h4M3 6h2.5" stroke="currentColor" stroke-width="1" stroke-linecap="round"/>
          </svg>
          {template.name}
        </span>
      {/if}
      {#each tags.slice(0, 3) as tag}
        <span class="tag">{tag}</span>
      {/each}
    </div>
  </div>
</div>

<style>
  .prompt-card {
    background: var(--color-surface); border: 1px solid var(--color-border);
    border-radius: var(--radius-lg); cursor: pointer;
    transition: box-shadow var(--transition-base), border-color var(--transition-base);
    user-select: none;
  }
  .prompt-card:hover { box-shadow: var(--shadow-md); border-color: var(--color-border-strong); }
  .prompt-card.active { border-color: var(--color-accent); box-shadow: 0 0 0 2px var(--color-accent-border); }
  .card-main { padding: var(--space-4); }
  .card-header { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--space-2); margin-bottom: var(--space-2); }
  .card-title { font-size: var(--text-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); line-height: var(--line-height-tight); }
  .card-actions { flex-shrink: 0; }
  .card-preview {
    font-size: var(--text-xs); color: var(--color-text-tertiary);
    line-height: var(--line-height-relaxed); margin-bottom: var(--space-3);
    font-family: var(--font-mono); display: -webkit-box;
    -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  }
  .card-footer { display: flex; flex-wrap: wrap; gap: var(--space-1); align-items: center; }
  .template-badge {
    display: inline-flex; align-items: center; gap: 4px;
    font-size: var(--text-xs); font-weight: var(--font-weight-medium);
    padding: 2px var(--space-2); border-radius: var(--radius-full);
    background: var(--color-accent-subtle); color: var(--color-accent);
    border: 1px solid var(--color-accent-border);
  }
  .tag {
    font-size: var(--text-xs); padding: 2px var(--space-2);
    background: var(--color-bg-secondary); border-radius: var(--radius-full);
    color: var(--color-text-tertiary); border: 1px solid var(--color-border);
  }
</style>
