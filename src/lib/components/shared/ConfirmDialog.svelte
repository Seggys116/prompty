<script lang="ts">
  import Modal from './Modal.svelte';

  interface Props {
    open: boolean;
    title?: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    onconfirm?: () => void;
    oncancel?: () => void;
  }

  let {
    open,
    title = 'Confirm',
    message,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    danger = false,
    onconfirm,
    oncancel,
  }: Props = $props();
</script>

<Modal {open} {title} width="400px" onclose={oncancel}>
  <p class="message">{message}</p>

  {#snippet footer()}
    <button class="btn-cancel" onclick={oncancel}>{cancelLabel}</button>
    <button class="btn-confirm" class:danger onclick={onconfirm}>{confirmLabel}</button>
  {/snippet}
</Modal>

<style>
  .message {
    font-size: var(--text-base);
    color: var(--color-text-secondary);
    line-height: var(--line-height-relaxed);
  }

  .btn-cancel {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    color: var(--color-text-secondary);
    background: var(--color-bg-secondary);
    border: 1px solid var(--color-border);
    transition: background var(--transition-fast);
    font-family: var(--font-sans);
    cursor: pointer;
  }

  .btn-cancel:hover {
    background: var(--color-bg-tertiary);
  }

  .btn-confirm {
    padding: var(--space-2) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    background: var(--color-accent);
    color: white;
    border: none;
    transition: background var(--transition-fast);
    font-family: var(--font-sans);
    cursor: pointer;
  }

  .btn-confirm:hover {
    background: var(--color-accent-hover);
  }

  .btn-confirm.danger {
    background: var(--color-error);
  }

  .btn-confirm.danger:hover {
    background: #b91c1c;
  }
</style>
