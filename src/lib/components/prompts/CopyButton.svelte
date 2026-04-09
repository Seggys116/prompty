<script lang="ts">
  import { writeText } from '@tauri-apps/plugin-clipboard-manager';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import { interpolateVariables, getUniqueVariableNames } from '$lib/utils/variables';

  interface Props {
    content: string;
    variables?: string[];
    label?: string;
    size?: 'sm' | 'md';
  }

  let { content, variables = [], label = 'Copy', size = 'md' }: Props = $props();

  let showPopover = $state(false);
  let varValues = $state<Record<string, string>>({});

  let detectedVars = $derived(
    variables.length > 0 ? variables : getUniqueVariableNames(content)
  );

  async function doCopy(text: string) {
    await writeText(text);
    showToast('Copied to clipboard');
    showPopover = false;
    varValues = {};
  }

  async function handleCopy() {
    if (detectedVars.length > 0) {
      showPopover = true;
    } else {
      await doCopy(content);
    }
  }

  async function handleCopyWithVars() {
    await doCopy(interpolateVariables(content, varValues));
  }
</script>

<div class="copy-wrapper">
  <button
    class="copy-btn size-{size}"
    onclick={handleCopy}
    title="Copy to clipboard"
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <rect x="4" y="4" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.5"/>
      <path d="M2 10V3a1 1 0 011-1h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
    {label}
  </button>

  {#if showPopover}
    <div class="popover-backdrop" onclick={() => { showPopover = false; varValues = {}; }}></div>
    <div class="popover">
      <div class="popover-header">Fill in variables</div>
      <div class="popover-body">
        {#each detectedVars as varName}
          <div class="var-field">
            <label for="var-{varName}">{varName}</label>
            <input
              id="var-{varName}"
              type="text"
              placeholder={varName}
              bind:value={varValues[varName]}
            />
          </div>
        {/each}
      </div>
      <div class="popover-footer">
        <button class="btn-cancel" onclick={() => { showPopover = false; varValues = {}; }}>Cancel</button>
        <button class="btn-copy" onclick={handleCopyWithVars}>Copy</button>
      </div>
    </div>
  {/if}
</div>

<style>
  .copy-wrapper { position: relative; display: inline-flex; }
  .copy-btn {
    display: inline-flex; align-items: center; gap: var(--space-1);
    border-radius: var(--radius-md); font-family: var(--font-sans); cursor: pointer;
    font-weight: var(--font-weight-medium); transition: background var(--transition-fast);
    border: 1px solid var(--color-border); background: var(--color-surface);
    color: var(--color-text-secondary);
  }
  .copy-btn.size-md { padding: var(--space-2) var(--space-3); font-size: var(--text-sm); }
  .copy-btn.size-sm { padding: var(--space-1) var(--space-2); font-size: var(--text-xs); }
  .copy-btn:hover { background: var(--color-surface-hover); border-color: var(--color-border-strong); color: var(--color-text-primary); }
  .popover-backdrop { position: fixed; inset: 0; z-index: var(--z-dropdown); }
  .popover {
    position: absolute; bottom: calc(100% + var(--space-2)); right: 0;
    width: 280px; background: var(--color-surface);
    border: 1px solid var(--color-border); border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg); z-index: calc(var(--z-dropdown) + 1);
    overflow: hidden;
  }
  .popover-header {
    padding: var(--space-3) var(--space-4); font-size: var(--text-sm);
    font-weight: var(--font-weight-semibold); color: var(--color-text-primary);
    border-bottom: 1px solid var(--color-border); background: var(--color-bg-secondary);
  }
  .popover-body { padding: var(--space-3) var(--space-4); display: flex; flex-direction: column; gap: var(--space-3); }
  .var-field { display: flex; flex-direction: column; gap: var(--space-1); }
  .var-field label { font-size: var(--text-xs); font-weight: var(--font-weight-medium); color: var(--color-text-tertiary); font-family: var(--font-mono); }
  .var-field input {
    padding: var(--space-2) var(--space-2); border: 1px solid var(--color-border);
    border-radius: var(--radius-sm); font-size: var(--text-sm); font-family: var(--font-sans);
    color: var(--color-text-primary); background: var(--color-surface);
  }
  .var-field input:focus { border-color: var(--color-accent); outline: none; }
  .popover-footer { display: flex; justify-content: flex-end; gap: var(--space-2); padding: var(--space-3) var(--space-4); border-top: 1px solid var(--color-border); }
  .btn-cancel {
    padding: var(--space-1) var(--space-3); font-size: var(--text-sm); border-radius: var(--radius-md);
    border: 1px solid var(--color-border); background: transparent; color: var(--color-text-secondary);
    font-family: var(--font-sans); cursor: pointer;
  }
  .btn-copy {
    padding: var(--space-1) var(--space-3); font-size: var(--text-sm); border-radius: var(--radius-md);
    background: var(--color-accent); color: white; border: none; font-family: var(--font-sans); cursor: pointer;
  }
</style>
