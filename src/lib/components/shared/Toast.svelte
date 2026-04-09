<script lang="ts" module>
  import { fly } from 'svelte/transition';

  export type ToastType = 'success' | 'error' | 'info';

  interface Toast {
    id: string;
    message: string;
    type: ToastType;
  }

  let toasts = $state<Toast[]>([]);

  export function showToast(message: string, type: ToastType = 'success', duration = 2500) {
    const id = crypto.randomUUID();
    toasts = [...toasts, { id, message, type }];
    setTimeout(() => {
      toasts = toasts.filter(t => t.id !== id);
    }, duration);
  }
</script>

<div class="toast-container">
  {#each toasts as toast (toast.id)}
    <div
      class="toast toast-{toast.type}"
      transition:fly={{ y: 20, duration: 200 }}
    >
      {#if toast.type === 'success'}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7l3 3 7-6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      {:else if toast.type === 'error'}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 3l8 8M11 3L3 11" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      {/if}
      <span>{toast.message}</span>
    </div>
  {/each}
</div>

<style>
  .toast-container {
    position: fixed;
    bottom: var(--space-6);
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    z-index: var(--z-toast);
    pointer-events: none;
    align-items: center;
  }

  .toast {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-full);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    box-shadow: var(--shadow-lg);
    pointer-events: auto;
  }

  .toast-success {
    background: var(--color-text-primary);
    color: var(--color-text-inverse);
  }

  .toast-error {
    background: var(--color-error);
    color: white;
  }

  .toast-info {
    background: var(--color-text-secondary);
    color: white;
  }
</style>
