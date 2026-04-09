<script lang="ts">
  interface Props {
    tags: string[];
    placeholder?: string;
    ontags?: (tags: string[]) => void;
  }

  let { tags = $bindable([]), placeholder = 'Add tag...', ontags }: Props = $props();

  let inputValue = $state('');
  let inputEl: HTMLInputElement;

  function addTag(value: string) {
    const tag = value.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      const newTags = [...tags, tag];
      tags = newTags;
      ontags?.(newTags);
    }
    inputValue = '';
  }

  function removeTag(tag: string) {
    const newTags = tags.filter(t => t !== tag);
    tags = newTags;
    ontags?.(newTags);
  }

  function handleKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<div class="tag-input" onclick={() => inputEl.focus()} onkeydown={() => inputEl.focus()} role="group">
  {#each tags as tag}
    <span class="tag">
      {tag}
      <button class="remove" onclick={() => removeTag(tag)} aria-label="Remove {tag}">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 2l6 6M8 2L2 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </span>
  {/each}
  <input
    bind:this={inputEl}
    bind:value={inputValue}
    {placeholder}
    onkeydown={handleKeydown}
    onblur={() => inputValue && addTag(inputValue)}
    class="input"
  />
</div>

<style>
  .tag-input {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    cursor: text;
    min-height: 38px;
    align-items: center;
    transition: border-color var(--transition-fast);
  }

  .tag-input:focus-within {
    border-color: var(--color-accent);
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
  }

  .tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px var(--space-2);
    background: var(--color-accent-subtle);
    border: 1px solid var(--color-accent-border);
    border-radius: var(--radius-full);
    font-size: var(--text-xs);
    font-weight: var(--font-weight-medium);
    color: var(--color-accent);
  }

  .remove {
    display: flex;
    align-items: center;
    color: currentColor;
    opacity: 0.7;
  }

  .remove:hover {
    opacity: 1;
  }

  .input {
    flex: 1;
    min-width: 80px;
    border: none;
    outline: none;
    padding: 0;
    font-size: var(--text-sm);
    font-family: var(--font-sans);
    color: var(--color-text-primary);
    background: transparent;
  }
</style>
