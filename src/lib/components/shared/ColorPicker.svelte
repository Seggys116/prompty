<script lang="ts" module>
  export const PALETTE = [
    '#c2410c', '#b45309', '#15803d', '#0369a1',
    '#7c3aed', '#be185d', '#0f766e', '#1d4ed8',
    '#92400e', '#166534', '#1e40af', '#6b21a8',
  ];
</script>

<script lang="ts">
  interface Props {
    value: string;
    onchange?: (color: string) => void;
  }

  let { value = $bindable(PALETTE[0]), onchange }: Props = $props();
</script>

<div class="color-picker" role="radiogroup" aria-label="Color">
  {#each PALETTE as color}
    <button
      class="swatch"
      class:selected={value === color}
      style="background: {color}"
      onclick={() => { value = color; onchange?.(color); }}
      aria-label={color}
      aria-checked={value === color}
      role="radio"
    >
      {#if value === color}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 5l2.5 2.5L8 3" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      {/if}
    </button>
  {/each}
</div>

<style>
  .color-picker {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .swatch {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-full);
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform var(--transition-fast), box-shadow var(--transition-fast);
    border: 2px solid transparent;
  }

  .swatch:hover {
    transform: scale(1.15);
  }

  .swatch.selected {
    border-color: white;
    box-shadow: 0 0 0 2px var(--color-text-primary);
  }
</style>
