<script lang="ts">
  import { open } from '@tauri-apps/plugin-dialog';
  import { invoke } from '@tauri-apps/api/core';
  import { convertFileSrc } from '@tauri-apps/api/core';

  interface Props {
    iconPath?: string | null;
  }

  let { iconPath = $bindable(null) }: Props = $props();

  let displaySrc = $derived(iconPath ? convertFileSrc(iconPath) : null);
  let picking = $state(false);

  async function pickIcon() {
    picking = true;
    try {
      const selected = await open({
        multiple: false,
        filters: [{ name: 'Image', extensions: ['png', 'svg', 'jpg', 'jpeg', 'webp'] }],
      });
      if (!selected) return;
      const filePath = typeof selected === 'string' ? selected : selected;
      const ext = filePath.split('.').pop()?.toLowerCase() ?? 'png';
      const projectId = crypto.randomUUID();
      const savedPath = await invoke<string>('save_icon', {
        sourcePath: filePath,
        projectId,
        extension: ext,
      });
      iconPath = savedPath;
    } finally {
      picking = false;
    }
  }

  function clearIcon() {
    iconPath = null;
  }
</script>

<div class="icon-picker">
  {#if displaySrc}
    <div class="preview-wrapper">
      <img src={displaySrc} alt="Project icon" class="preview" />
      <button class="clear-btn" onclick={clearIcon} title="Remove icon">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 2l8 8M10 2L2 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  {:else}
    <button class="pick-btn" onclick={pickIcon} disabled={picking}>
      {picking ? 'Picking...' : 'Choose image'}
    </button>
  {/if}
</div>

<style>
  .icon-picker { display: flex; align-items: center; gap: var(--space-3); }
  .preview-wrapper { position: relative; }
  .preview {
    width: 48px; height: 48px; border-radius: var(--radius-md);
    object-fit: cover; border: 1px solid var(--color-border);
  }
  .clear-btn {
    position: absolute; top: -6px; right: -6px;
    width: 18px; height: 18px; border-radius: var(--radius-full);
    background: var(--color-text-primary); color: white;
    display: flex; align-items: center; justify-content: center;
    border: none; cursor: pointer;
  }
  .pick-btn {
    padding: var(--space-2) var(--space-3); border-radius: var(--radius-md);
    font-size: var(--text-sm); color: var(--color-text-secondary);
    border: 1px dashed var(--color-border); background: transparent;
    font-family: var(--font-sans); cursor: pointer;
    transition: border-color var(--transition-fast), color var(--transition-fast);
  }
  .pick-btn:hover:not(:disabled) { border-color: var(--color-accent); color: var(--color-accent); }
  .pick-btn:disabled { opacity: 0.5; cursor: not-allowed; }
</style>
