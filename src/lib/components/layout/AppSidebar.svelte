<script lang="ts">
  import { goto } from '$app/navigation';
  import Sidebar from './Sidebar.svelte';
  import Modal from '$lib/components/shared/Modal.svelte';
  import ContextMenu from '$lib/components/shared/ContextMenu.svelte';
  import ConfirmDialog from '$lib/components/shared/ConfirmDialog.svelte';
  import ProjectForm from '$lib/components/projects/ProjectForm.svelte';
  import { projectService } from '$lib/services/project-service.svelte';
  import { categoryService } from '$lib/services/category-service.svelte';
  import { promptService } from '$lib/services/prompt-service.svelte';
  import { templateService } from '$lib/services/template-service.svelte';
  import { showToast } from '$lib/components/shared/Toast.svelte';
  import { onMount } from 'svelte';
  import type { Project } from '$lib/types';

  interface Props {
    activeProjectId?: string | null;
  }

  let { activeProjectId = null }: Props = $props();

  // Modal state
  let showCreateModal = $state(false);
  let showEditModal = $state(false);
  let editingProject = $state<Project | null>(null);
  let showDeleteConfirm = $state(false);
  let deletingProject = $state<Project | null>(null);
  let formLoading = $state(false);

  // Context menu
  let ctxMenu = $state<{ x: number; y: number; projectId: string } | null>(null);

  // Drag state
  let dragId = $state<string | null>(null);
  let dragOverId = $state<string | null>(null);

  onMount(async () => {
    await projectService.init();
    await categoryService.init();
    await promptService.init();
    await templateService.init();
  });

  function openContextMenu(e: MouseEvent, id: string) {
    ctxMenu = { x: e.clientX, y: e.clientY, projectId: id };
  }

  function getProject(id: string): Project | undefined {
    return projectService.projects.find(p => p.id === id);
  }

  async function handleCreate(data: { name: string; icon_path: string | null }) {
    formLoading = true;
    try {
      const maxOrder = projectService.projects.reduce((m, p) => Math.max(m, p.sort_order), -100);
      const project = await projectService.create({ ...data, sort_order: maxOrder + 100 });
      showCreateModal = false;
      showToast('Project created');
      goto(`/projects/${project.id}`);
    } catch {
      showToast('Failed to create project', 'error');
    } finally {
      formLoading = false;
    }
  }

  async function handleEdit(data: { name: string; icon_path: string | null }) {
    if (!editingProject) return;
    formLoading = true;
    try {
      await projectService.update(editingProject.id, data);
      showEditModal = false;
      editingProject = null;
      showToast('Project updated');
    } catch {
      showToast('Failed to update project', 'error');
    } finally {
      formLoading = false;
    }
  }

  async function handleDelete() {
    if (!deletingProject) return;
    try {
      const id = deletingProject.id;
      await projectService.delete(id);
      showDeleteConfirm = false;
      deletingProject = null;
      showToast('Project deleted');
      goto('/');
    } catch {
      showToast('Failed to delete project', 'error');
    }
  }

  function handleDragStart(id: string) {
    dragId = id;
  }

  function handleDragOver(id: string) {
    if (dragId !== id) dragOverId = id;
  }

  async function handleDrop() {
    if (!dragId || !dragOverId || dragId === dragOverId) {
      dragId = null;
      dragOverId = null;
      return;
    }
    const ids = projectService.projects.map(p => p.id);
    const fromIdx = ids.indexOf(dragId);
    const toIdx = ids.indexOf(dragOverId);
    const reordered = [...ids];
    reordered.splice(fromIdx, 1);
    reordered.splice(toIdx, 0, dragId);
    dragId = null;
    dragOverId = null;
    await projectService.reorder(reordered);
  }
</script>

<Sidebar
  projects={projectService.projects}
  {activeProjectId}
  draggingProjectId={dragId}
  dragOverProjectId={dragOverId}
  onProjectSelect={(id) => goto(`/projects/${id}`)}
  onNewProject={() => (showCreateModal = true)}
  onTemplatesClick={() => goto('/templates')}
  onProjectContextMenu={openContextMenu}
  onProjectDragStart={handleDragStart}
  onProjectDragOver={handleDragOver}
  onProjectDrop={handleDrop}
/>

{#if ctxMenu}
  {@const proj = getProject(ctxMenu.projectId)}
  <ContextMenu
    x={ctxMenu.x}
    y={ctxMenu.y}
    items={[
      { label: 'Edit', action: () => { editingProject = proj ?? null; showEditModal = true; ctxMenu = null; } },
      { separator: true },
      { label: 'Delete', danger: true, action: () => { deletingProject = proj ?? null; showDeleteConfirm = true; ctxMenu = null; } },
    ]}
    onclose={() => (ctxMenu = null)}
  />
{/if}

<Modal open={showCreateModal} title="New Project" width="420px" onclose={() => (showCreateModal = false)}>
  <ProjectForm
    loading={formLoading}
    onsubmit={handleCreate}
    oncancel={() => (showCreateModal = false)}
  />
</Modal>

<Modal open={showEditModal} title="Edit Project" width="420px" onclose={() => { showEditModal = false; editingProject = null; }}>
  {#if editingProject}
    <ProjectForm
      initial={{ name: editingProject.name, icon_path: editingProject.icon_path }}
      loading={formLoading}
      onsubmit={handleEdit}
      oncancel={() => { showEditModal = false; editingProject = null; }}
    />
  {/if}
</Modal>

<ConfirmDialog
  open={showDeleteConfirm}
  title="Delete Project"
  message="Delete '{deletingProject?.name}'? All categories and prompts inside will also be deleted."
  confirmLabel="Delete"
  danger
  onconfirm={handleDelete}
  oncancel={() => { showDeleteConfirm = false; deletingProject = null; }}
/>
