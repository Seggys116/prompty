<script lang="ts">
  import ColorPicker from '$lib/components/shared/ColorPicker.svelte';
  import { PALETTE } from '$lib/components/shared/ColorPicker.svelte';

  interface Props {
    initial?: { name: string; color: string };
    loading?: boolean;
    onsubmit?: (data: { name: string; color: string }) => void;
    oncancel?: () => void;
  }

  let { initial, loading = false, onsubmit, oncancel }: Props = $props();
  let name = $state(initial?.name ?? '');
  let color = $state(initial?.color ?? PALETTE[0]);

  function handleSubmit(e: Event) {
    e.preventDefault();
    if (!name.trim()) return;
    onsubmit?.({ name: name.trim(), color });
  }
</script>

<form onsubmit={handleSubmit}>
  <div class="field">
    <label for="cat-name">Name</label>
    <input id="cat-name" type="text" bind:value={name} placeholder="Category name" required autofocus />
  </div>
  <div class="field">
    <label>Color</label>
    <ColorPicker bind:value={color} />
  </div>
  <div class="actions">
    <button type="button" class="btn-cancel" onclick={oncancel}>Cancel</button>
    <button type="submit" class="btn-primary" disabled={!name.trim() || loading}>
      {loading ? 'Saving...' : 'Save'}
    </button>
  </div>
</form>

<style>
  form { display: flex; flex-direction: column; gap: var(--space-5); }
  .field { display: flex; flex-direction: column; gap: var(--space-2); }
  label { font-size: var(--text-sm); font-weight: var(--font-weight-medium); color: var(--color-text-secondary); }
  input {
    padding: var(--space-2) var(--space-3); border: 1px solid var(--color-border);
    border-radius: var(--radius-md); font-size: var(--text-base); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
    outline: none;
  }
  input:focus { border-color: var(--color-accent); }
  .actions { display: flex; justify-content: flex-end; gap: var(--space-3); }
  .btn-cancel {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary); background: var(--color-bg-secondary);
    border: 1px solid var(--color-border); font-family: var(--font-sans); cursor: pointer;
  }
  .btn-cancel:hover { background: var(--color-bg-tertiary); }
  .btn-primary {
    padding: var(--space-2) var(--space-4); border-radius: var(--radius-md);
    font-size: var(--text-sm); font-weight: var(--font-weight-medium);
    background: var(--color-accent); color: white; border: none;
    font-family: var(--font-sans); cursor: pointer;
    transition: background var(--transition-fast);
  }
  .btn-primary:hover:not(:disabled) { background: var(--color-accent-hover); }
  .btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
