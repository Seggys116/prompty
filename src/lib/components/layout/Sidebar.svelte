<script lang="ts">
  import { page } from '$app/stores';
  import { convertFileSrc } from '@tauri-apps/api/core';

  interface ProjectItem {
    id: string;
    name: string;
    icon_path: string | null;
    sort_order: number;
  }

  interface Props {
    activeProjectId?: string | null;
    onProjectSelect?: (id: string) => void;
    onNewProject?: () => void;
    onTemplatesClick?: () => void;
    onProjectContextMenu?: (e: MouseEvent, id: string) => void;
    onProjectDragStart?: (id: string) => void;
    onProjectDragOver?: (id: string) => void;
    onProjectDrop?: () => void;
    projects?: ProjectItem[];
    draggingProjectId?: string | null;
    dragOverProjectId?: string | null;
  }

  let {
    activeProjectId = null,
    onProjectSelect,
    onNewProject,
    onTemplatesClick,
    onProjectContextMenu,
    onProjectDragStart,
    onProjectDragOver,
    onProjectDrop,
    projects = [],
    draggingProjectId = null,
    dragOverProjectId = null,
  }: Props = $props();

  let onTemplatesPage = $derived($page.url.pathname.startsWith('/templates'));
</script>

<aside class="sidebar" ondrop={onProjectDrop} ondragover={(e) => e.preventDefault()}>
  <div class="sidebar-header">
    <button class="new-project-btn" onclick={onNewProject} title="New Project">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
      </svg>
    </button>
  </div>

  <nav class="project-list" aria-label="Projects">
    {#each projects as project (project.id)}
      <button
        class="project-item"
        class:active={activeProjectId === project.id}
        class:dragging={draggingProjectId === project.id}
        class:drag-over={dragOverProjectId === project.id}
        onclick={() => onProjectSelect?.(project.id)}
        oncontextmenu={(e) => { e.preventDefault(); onProjectContextMenu?.(e, project.id); }}
        draggable="true"
        ondragstart={() => onProjectDragStart?.(project.id)}
        ondragover={(e) => { e.preventDefault(); onProjectDragOver?.(project.id); }}
        title={project.name}
      >
        {#if project.icon_path}
          <img src={convertFileSrc(project.icon_path)} alt={project.name} class="project-icon-img" />
        {:else}
          <span class="project-icon-placeholder">{project.name[0]?.toUpperCase()}</span>
        {/if}
        <span class="project-name">{project.name}</span>
      </button>
    {:else}
      <div class="empty-projects">
        <span>No projects</span>
      </div>
    {/each}
  </nav>

  <div class="sidebar-footer">
    <button
      class="nav-item"
      class:active={onTemplatesPage}
      onclick={onTemplatesClick}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <rect x="2" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/>
        <rect x="9" y="2" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/>
        <rect x="2" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/>
        <rect x="9" y="9" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.5"/>
      </svg>
      <span>Templates</span>
    </button>
  </div>
</aside>

<style>
  .sidebar {
    width: 220px;
    flex-shrink: 0;
    background: var(--color-bg-sidebar);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border-right: 1px solid var(--color-border-inverse);
  }

  .sidebar-header {
    padding: var(--space-3) var(--space-3) var(--space-2);
    display: flex;
    justify-content: flex-end;
  }

  .new-project-btn {
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--color-text-inverse-secondary);
    border-radius: var(--radius-md);
    transition: background var(--transition-fast), color var(--transition-fast);
  }

  .new-project-btn:hover {
    background: var(--color-bg-sidebar-hover);
    color: var(--color-text-inverse);
  }

  .project-list {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-1) var(--space-2);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .project-item {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-2);
    border-radius: var(--radius-md);
    color: var(--color-text-inverse-secondary);
    width: 100%;
    transition: background var(--transition-fast), color var(--transition-fast);
    text-align: left;
  }

  .project-item:hover {
    background: var(--color-bg-sidebar-hover);
    color: var(--color-text-inverse);
  }

  .project-item.active {
    background: var(--color-bg-sidebar-active);
    color: var(--color-text-inverse);
  }

  .project-item.dragging {
    opacity: 0.4;
  }

  .project-item.drag-over {
    background: var(--color-accent);
    color: var(--color-text-inverse);
  }

  .project-icon-img {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    object-fit: cover;
    flex-shrink: 0;
  }

  .project-icon-placeholder {
    width: 28px;
    height: 28px;
    border-radius: var(--radius-sm);
    background: var(--color-bg-sidebar-active);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--text-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-text-inverse);
    flex-shrink: 0;
  }

  .project-name {
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .empty-projects {
    padding: var(--space-4) var(--space-2);
    color: var(--color-text-inverse-secondary);
    font-size: var(--text-xs);
    text-align: center;
  }

  .sidebar-footer {
    padding: var(--space-2);
    border-top: 1px solid var(--color-border-inverse);
  }

  .nav-item {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-2);
    border-radius: var(--radius-md);
    color: var(--color-text-inverse-secondary);
    width: 100%;
    font-size: var(--text-sm);
    font-weight: var(--font-weight-medium);
    transition: background var(--transition-fast), color var(--transition-fast);
  }

  .nav-item:hover {
    background: var(--color-bg-sidebar-hover);
    color: var(--color-text-inverse);
  }

  .nav-item.active {
    background: var(--color-bg-sidebar-active);
    color: var(--color-text-inverse);
  }
</style>
