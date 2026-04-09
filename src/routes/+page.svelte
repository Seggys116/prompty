<script lang="ts">
  import { goto } from '$app/navigation';
  import { onMount } from 'svelte';
  import AppSidebar from '$lib/components/layout/AppSidebar.svelte';
  import { projectService } from '$lib/services/project-service.svelte';

  onMount(async () => {
    await new Promise(r => setTimeout(r, 50));
    if (projectService.initialized && projectService.projects.length > 0) {
      goto(`/projects/${projectService.projects[0].id}`);
    }
  });
</script>

<AppSidebar />

<div class="main-area">
  <div class="welcome">
    {#if projectService.loading}
      <p class="hint">Loading...</p>
    {:else if projectService.projects.length === 0}
      <h2>Welcome to Prompty</h2>
      <p class="hint">Create your first project using the + button in the sidebar.</p>
    {:else}
      <p class="hint">Select a project from the sidebar.</p>
    {/if}
  </div>
</div>

<style>
  .main-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--color-bg-primary);
  }

  .welcome {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: var(--space-3);
    color: var(--color-text-secondary);
  }

  h2 {
    font-size: var(--text-lg);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
  }

  .hint {
    font-size: var(--text-sm);
    color: var(--color-text-tertiary);
  }

</style>
