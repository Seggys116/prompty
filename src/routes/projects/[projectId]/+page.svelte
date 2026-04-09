<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import AppSidebar from '$lib/components/layout/AppSidebar.svelte';
  import CategoryList from '$lib/components/categories/CategoryList.svelte';
  import ContextMenu from '$lib/components/shared/ContextMenu.svelte';
  import Modal from '$lib/components/shared/Modal.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import ProjectForm from '$lib/components/projects/ProjectForm.svelte';
  import PromptList from '$lib/components/prompts/PromptList.svelte';
  import { projectService } from '$lib/services/project-service.svelte';
  import { categoryService } from '$lib/services/category-service.svelte';
  import { promptService } from '$lib/services/prompt-service.svelte';
  import { templateService } from '$lib/services/template-service.svelte';
  import { fragmentService } from '$lib/services/fragment-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import { goto } from '$app/navigation';

  let projectId = $derived($page.params.projectId ?? '');
  let activeProject = $derived(projectService.projects.find(p => p.id === projectId) ?? null);
  let showEditProject = $state(false);
  let showDeleteConfirm = $state(false);
  let savingProject = $state(false);
  let headerCtxMenu = $state<{ x: number; y: number } | null>(null);

  onMount(async () => {
    await Promise.all([
      promptService.init(),
      templateService.init(),
      fragmentService.init(),
    ]);
  });

  $effect(() => {
    if (projectId) projectService.setActive(projectId);
  });

  async function handleEditProject(data: { name: string; icon_path: string | null }) {
    if (!activeProject) return;
    savingProject = true;
    try {
      await projectService.update(activeProject.id, data);
      showEditProject = false;
      showToast('Project updated');
    } catch {
      showToast('Failed to update project', 'error');
    } finally {
      savingProject = false;
    }
  }

  async function handleDeleteProject() {
    if (!activeProject) return;
    try {
      await projectService.delete(activeProject.id);
      showDeleteConfirm = false;
      showToast('Project deleted');
      goto('/');
    } catch {
      showToast('Failed to delete project', 'error');
    }
  }
</script>

<AppSidebar activeProjectId={projectId} />

<div class="project-view">
  <CategoryList projectId={projectId} />

  <div class="prompt-area">
    {#if !activeProject}
      <div class="empty-state">
        <p>Project not found.</p>
      </div>
    {:else}
      <div class="prompt-area-header">
        <h1 class="project-title">{activeProject.name}</h1>
        <button
          class="more-btn"
          onclick={(e) => { e.stopPropagation(); headerCtxMenu = { x: e.clientX, y: e.clientY }; }}
          title="Project options"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="3" r="1.25" fill="currentColor"/>
            <circle cx="8" cy="8" r="1.25" fill="currentColor"/>
            <circle cx="8" cy="13" r="1.25" fill="currentColor"/>
          </svg>
        </button>
      </div>
      <PromptList
        {projectId}
        categories={categoryService.getCategoriesForProject(projectId)}
      />
    {/if}
  </div>
</div>

{#if headerCtxMenu}
  <ContextMenu
    x={headerCtxMenu.x}
    y={headerCtxMenu.y}
    items={[
      { label: 'Edit project', action: () => { showEditProject = true; headerCtxMenu = null; } },
      { separator: true },
      { label: 'Delete project', danger: true, action: () => { showDeleteConfirm = true; headerCtxMenu = null; } },
    ]}
    onclose={() => (headerCtxMenu = null)}
  />
{/if}

<Modal open={showEditProject} title="Edit Project" width="420px" onclose={() => (showEditProject = false)}>
  {#if activeProject}
    <ProjectForm
      initial={{ name: activeProject.name, icon_path: activeProject.icon_path }}
      loading={savingProject}
      onsubmit={handleEditProject}
      oncancel={() => (showEditProject = false)}
    />
  {/if}
</Modal>

<ConfirmDialog
  open={showDeleteConfirm}
  title="Delete Project"
  message="Delete '{activeProject?.name}'? All categories and prompts will be permanently removed."
  confirmLabel="Delete"
  danger
  onconfirm={handleDeleteProject}
  oncancel={() => (showDeleteConfirm = false)}
/>

<style>
  .project-view {
    flex: 1;
    display: flex;
    overflow: hidden;
  }
  .prompt-area {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    background: var(--color-bg-primary);
  }
  .prompt-area-header {
    padding: var(--space-5) var(--space-6);
    border-bottom: 1px solid var(--color-border);
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .project-title {
    font-size: var(--text-xl);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-primary);
  }
  .more-btn {
    width: 28px; height: 28px;
    display: flex; align-items: center; justify-content: center;
    border-radius: var(--radius-md);
    color: var(--color-text-tertiary);
    transition: background var(--transition-fast), color var(--transition-fast);
    border: none; background: transparent; cursor: pointer;
  }
  .more-btn:hover { background: var(--color-bg-secondary); color: var(--color-text-primary); }
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    gap: var(--space-2);
    color: var(--color-text-secondary);
    font-size: var(--text-base);
  }

</style>
