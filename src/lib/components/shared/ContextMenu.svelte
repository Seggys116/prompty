<script lang="ts">
  import { fly } from 'svelte/transition';

  interface MenuItem {
    label: string;
    icon?: string;
    action: () => void;
    danger?: boolean;
    separator?: false;
  }

  interface Separator {
    separator: true;
  }

  type MenuEntry = MenuItem | Separator;

  interface Props {
    x: number;
    y: number;
    items: MenuEntry[];
    onclose: () => void;
  }

  let { x, y, items, onclose }: Props = $props();

  function handleAction(item: MenuItem) {
    item.action();
    onclose();
  }

  function handleBackdrop() {
    onclose();
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="backdrop" onclick={handleBackdrop} onkeydown={(e) => e.key === 'Escape' && onclose()} role="presentation"></div>

<div
  class="context-menu"
  style="left: {x}px; top: {y}px"
  transition:fly={{ y: -4, duration: 100 }}
>
  {#each items as item}
    {#if 'separator' in item && item.separator}
      <div class="separator"></div>
    {:else}
      {@const menuItem = item as MenuItem}
      <button
        class="menu-item"
        class:danger={menuItem.danger}
        onclick={() => handleAction(menuItem)}
      >
        {menuItem.label}
      </button>
    {/if}
  {/each}
</div>

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: calc(var(--z-dropdown) - 1);
  }

  .context-menu {
    position: fixed;
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    padding: var(--space-1);
    min-width: 160px;
    z-index: var(--z-dropdown);
  }

  .menu-item {
    display: flex;
    align-items: center;
    width: 100%;
    padding: var(--space-2) var(--space-3);
    font-size: var(--text-sm);
    color: var(--color-text-primary);
    border-radius: var(--radius-md);
    transition: background var(--transition-fast);
    text-align: left;
  }

  .menu-item:hover {
    background: var(--color-surface-hover);
  }

  .menu-item.danger {
    color: var(--color-error);
  }

  .menu-item.danger:hover {
    background: var(--color-error-subtle);
  }

  .separator {
    height: 1px;
    background: var(--color-border);
    margin: var(--space-1);
  }
</style>
