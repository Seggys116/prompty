import { getAllProjects } from '$lib/storage/projects';
import { getAllCategories } from '$lib/storage/categories';
import { getAllPrompts } from '$lib/storage/prompts';
import { getAllTemplates } from '$lib/storage/templates';
import { getAllFragments } from '$lib/storage/fragments';
import { createProject } from '$lib/storage/projects';
import { createCategory } from '$lib/storage/categories';
import { createPrompt } from '$lib/storage/prompts';
import { createTemplate } from '$lib/storage/templates';
import { createFragment } from '$lib/storage/fragments';
import type { AnyPrompt, Template, Fragment } from '$lib/types';

// Export format v1
export interface ExportData {
  version: 1;
  exported_at: string;
  projects: Array<{
    name: string;
    categories: Array<{
      name: string;
      color: string;
      prompts: Array<{
        title: string;
        content?: string;
        variables?: Array<{ name: string; default_value: string }>;
        tags: string[];
        template_name?: string;
        field_values?: Record<string, string>;
      }>;
    }>;
  }>;
  templates: Array<{
    name: string;
    description: string;
    sections: Array<{
      type: 'static' | 'field' | 'toggle' | 'select' | 'checkbox';
      label: string;
      content?: string;
      field_key?: string;
      placeholder?: string;
      default_value?: string;
      required?: boolean;
      multiline?: boolean;
      options?: { label: string; content: string }[];
      depends_on?: string;
      sort_order: number;
    }>;
    tags: string[];
  }>;
  fragments: Array<{ name: string; content: string; tags: string[] }>;
}

export async function exportProjects(projectIds: string[]): Promise<ExportData> {
  const [allProjects, allCategories, allPrompts, allTemplates, allFragments] = await Promise.all([
    getAllProjects(),
    getAllCategories(),
    getAllPrompts(),
    getAllTemplates(),
    getAllFragments(),
  ]);

  const templateMap = new Map(allTemplates.map(t => [t.id, t]));

  const projects = allProjects
    .filter(p => projectIds.includes(p.id))
    .map(project => {
      const projectCategories = allCategories
        .filter(c => c.project_id === project.id)
        .sort((a, b) => a.sort_order - b.sort_order);

      return {
        name: project.name,
        categories: projectCategories.map(category => {
          const categoryPrompts = allPrompts
            .filter(p => p.category_id === category.id)
            .sort((a, b) => a.sort_order - b.sort_order);

          return {
            name: category.name,
            color: category.color,
            prompts: categoryPrompts.map(prompt => {
              if (prompt.template_id) {
                const template = templateMap.get(prompt.template_id);
                return {
                  title: prompt.title,
                  tags: prompt.tags ?? [],
                  template_name: template?.name,
                  field_values: (prompt as Extract<AnyPrompt, { template_id: string }>).field_values,
                };
              } else {
                const fp = prompt as Extract<AnyPrompt, { template_id: null }>;
                return {
                  title: prompt.title,
                  content: fp.content,
                  variables: fp.variables,
                  tags: prompt.tags ?? [],
                };
              }
            }),
          };
        }),
      };
    });

  const templates = allTemplates.map(t => ({
    name: t.name,
    description: t.description,
    sections: t.sections.map(s => ({
      type: s.type,
      label: s.label,
      content: s.content,
      field_key: s.field_key,
      placeholder: s.placeholder,
      default_value: s.default_value,
      required: s.required,
      multiline: s.multiline,
      options: s.options,
      depends_on: s.depends_on,
      sort_order: s.sort_order,
    })),
    tags: t.tags ?? [],
  }));

  const fragments = allFragments.map(f => ({
    name: f.name,
    content: f.content,
    tags: f.tags ?? [],
  }));

  return {
    version: 1,
    exported_at: new Date().toISOString(),
    projects,
    templates,
    fragments,
  };
}

export async function importData(data: ExportData): Promise<void> {
  // Import templates first, building a name -> new id map
  const templateNameToId = new Map<string, string>();

  for (let i = 0; i < data.templates.length; i++) {
    const t = data.templates[i];
    const created = await createTemplate({
      name: t.name,
      description: t.description,
      sections: t.sections.map(s => ({
        ...s,
        id: crypto.randomUUID(),
      })),
      tags: t.tags,
      sort_order: i * 100,
    });
    templateNameToId.set(t.name, created.id);
  }

  // Import fragments
  for (let i = 0; i < data.fragments.length; i++) {
    const f = data.fragments[i];
    await createFragment({
      name: f.name,
      content: f.content,
      tags: f.tags,
      sort_order: i * 100,
    });
  }

  // Import projects, categories, prompts
  for (let pi = 0; pi < data.projects.length; pi++) {
    const p = data.projects[pi];
    const project = await createProject({
      name: p.name,
      icon_path: null,
      sort_order: pi * 100,
    });

    for (let ci = 0; ci < p.categories.length; ci++) {
      const c = p.categories[ci];
      const category = await createCategory({
        project_id: project.id,
        name: c.name,
        color: c.color,
        sort_order: ci * 100,
      });

      for (let pri = 0; pri < c.prompts.length; pri++) {
        const pr = c.prompts[pri];
        if (pr.template_name && templateNameToId.has(pr.template_name)) {
          await createPrompt({
            category_id: category.id,
            title: pr.title,
            template_id: templateNameToId.get(pr.template_name)!,
            field_values: pr.field_values ?? {},
            tags: pr.tags,
            sort_order: pri * 100,
          } as Omit<AnyPrompt, 'id' | 'created_at' | 'updated_at'>);
        } else {
          await createPrompt({
            category_id: category.id,
            title: pr.title,
            template_id: null,
            content: pr.content ?? '',
            variables: pr.variables ?? [],
            is_composite: false,
            fragment_ids: [],
            tags: pr.tags,
            sort_order: pri * 100,
          } as Omit<AnyPrompt, 'id' | 'created_at' | 'updated_at'>);
        }
      }
    }
  }
}

export function validateExportData(raw: unknown): raw is ExportData {
  if (typeof raw !== 'object' || raw === null) return false;
  const obj = raw as Record<string, unknown>;
  if (obj['version'] !== 1) return false;
  if (!Array.isArray(obj['projects'])) return false;
  if (!Array.isArray(obj['templates'])) return false;
  if (!Array.isArray(obj['fragments'])) return false;
  return true;
}
