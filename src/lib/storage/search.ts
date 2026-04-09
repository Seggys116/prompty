import { renderTemplate } from '$lib/utils/template-renderer';
import type { SearchResult, AnyPrompt, Template, Category, Project } from '$lib/types';

// ---------------------------------------------------------------------------
// Query parser
// Supports: plain terms, tag:foo, type:prompt|template, "quoted phrases"
// ---------------------------------------------------------------------------

interface ParsedQuery {
  terms: string[];
  tagFilter: string | null;
  typeFilter: 'prompt' | 'template' | null;
}

export function parseQuery(raw: string): ParsedQuery {
  const terms: string[] = [];
  let tagFilter: string | null = null;
  let typeFilter: 'prompt' | 'template' | null = null;

  const quoted: string[] = [];
  const withoutQuotes = raw.replace(/"([^"]+)"/g, (_, p) => {
    quoted.push(p.toLowerCase());
    return '';
  });

  for (const token of withoutQuotes.trim().split(/\s+/).filter(Boolean)) {
    const lower = token.toLowerCase();
    if (lower.startsWith('tag:')) {
      tagFilter = lower.slice(4);
    } else if (lower.startsWith('type:')) {
      const t = lower.slice(5);
      if (t === 'prompt' || t === 'template') typeFilter = t;
    } else {
      terms.push(lower);
    }
  }

  return { terms: [...quoted, ...terms], tagFilter, typeFilter };
}

// ---------------------------------------------------------------------------
// Fuzzy matching — 1 deletion or transposition for terms >= 4 chars
// ---------------------------------------------------------------------------

function fuzzyContains(haystack: string, needle: string): boolean {
  if (needle.length < 4) return false;
  if (haystack.includes(needle)) return true;
  for (let i = 0; i < needle.length; i++) {
    if (haystack.includes(needle.slice(0, i) + needle.slice(i + 1))) return true;
  }
  for (let i = 0; i < needle.length - 1; i++) {
    const swapped = needle.slice(0, i) + needle[i + 1] + needle[i] + needle.slice(i + 2);
    if (haystack.includes(swapped)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Term scorer against a single text field
// ---------------------------------------------------------------------------

function scoreTerm(text: string, term: string): number {
  const lower = text.toLowerCase();
  if (lower === term) return 120;
  if (lower.startsWith(term)) return 90;
  if (lower.includes(term)) return 60;
  if (fuzzyContains(lower, term)) return 20;
  return 0;
}

function scoreField(text: string, terms: string[], weight: number): number {
  if (!text || terms.length === 0) return 0;
  return terms.reduce((sum, term) => sum + scoreTerm(text, term) * weight, 0);
}

// ---------------------------------------------------------------------------
// Match range extraction for title highlighting
// ---------------------------------------------------------------------------

export function getMatchRanges(title: string, terms: string[]): [number, number][] {
  const lower = title.toLowerCase();
  const ranges: [number, number][] = [];

  for (const term of terms) {
    let idx = 0;
    while (idx < lower.length) {
      const pos = lower.indexOf(term, idx);
      if (pos === -1) break;
      ranges.push([pos, pos + term.length]);
      idx = pos + 1;
    }
  }

  if (ranges.length === 0) return [];
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const last = merged[merged.length - 1];
    if (ranges[i][0] <= last[1]) {
      last[1] = Math.max(last[1], ranges[i][1]);
    } else {
      merged.push(ranges[i]);
    }
  }
  return merged;
}

// ---------------------------------------------------------------------------
// Snippet extraction — best window around first match
// ---------------------------------------------------------------------------

function extractSnippet(text: string, terms: string[], maxLen = 140): string {
  if (!text) return '';
  const lower = text.toLowerCase();
  let bestPos = -1;
  for (const term of terms) {
    const pos = lower.indexOf(term);
    if (pos !== -1 && (bestPos === -1 || pos < bestPos)) bestPos = pos;
  }
  if (bestPos === -1) return text.slice(0, maxLen).trim();
  const start = Math.max(0, bestPos - 40);
  const end = Math.min(text.length, start + maxLen);
  return (start > 0 ? '…' : '') + text.slice(start, end).trim() + (end < text.length ? '…' : '');
}

// ---------------------------------------------------------------------------
// Main search — operates on pre-loaded in-memory data, never hits disk
// ---------------------------------------------------------------------------

export function searchAll(
  rawQuery: string,
  prompts: AnyPrompt[],
  templates: Template[],
  categories: Category[],
  projects: Project[],
): SearchResult[] {
  const { terms, tagFilter, typeFilter } = parseQuery(rawQuery);
  if (terms.length === 0 && !tagFilter) return [];

  const categoryMap = new Map(categories.map(c => [c.id, c]));
  const projectMap = new Map(projects.map(p => [p.id, p]));
  const templateMap = new Map(templates.map(t => [t.id, t]));
  const results: SearchResult[] = [];

  // --- Prompts ---
  if (typeFilter !== 'template') {
    for (const prompt of prompts) {
      const category = categoryMap.get(prompt.category_id);
      if (!category) continue;
      const project = projectMap.get(category.project_id);
      if (!project) continue;

      if (tagFilter && !(prompt.tags ?? []).some((t: string) => t.toLowerCase().includes(tagFilter!))) continue;

      let content = '';
      if (prompt.template_id) {
        const tmpl = templateMap.get(prompt.template_id);
        if (tmpl) content = renderTemplate(tmpl, (prompt as any).field_values ?? {});
      } else {
        content = (prompt as any).content ?? '';
      }

      const templateName = prompt.template_id ? (templateMap.get(prompt.template_id)?.name ?? '') : '';

      if (terms.length === 0) {
        results.push({
          id: prompt.id, type: 'prompt', title: prompt.title,
          snippet: content.slice(0, 140).trim(),
          category_id: category.id, category_name: category.name,
          project_id: project.id, project_name: project.name,
          title_ranges: [], score: 50,
        });
        continue;
      }

      const titleScore   = scoreField(prompt.title, terms, 4);
      const contentScore = scoreField(content, terms, 1);
      const tagScore     = (prompt.tags ?? []).reduce((acc: number, tag: string) => acc + scoreField(tag, terms, 2), 0);
      const tmplScore    = scoreField(templateName, terms, 1.5);
      const totalScore   = titleScore + contentScore + tagScore + tmplScore;
      if (totalScore === 0) continue;

      results.push({
        id: prompt.id, type: 'prompt', title: prompt.title,
        snippet: extractSnippet(content, terms),
        category_id: category.id, category_name: category.name,
        project_id: project.id, project_name: project.name,
        title_ranges: getMatchRanges(prompt.title, terms),
        score: totalScore,
      });
    }
  }

  // --- Templates ---
  if (typeFilter !== 'prompt') {
    for (const template of templates) {
      if (tagFilter && !template.tags.some(t => t.toLowerCase().includes(tagFilter!))) continue;

      const staticContent = template.sections
        .filter(s => s.type === 'static')
        .map(s => s.content ?? '')
        .join(' ');

      if (terms.length === 0) {
        results.push({
          id: template.id, type: 'template', title: template.name,
          snippet: template.description || staticContent.slice(0, 140),
          section_count: template.sections.length,
          title_ranges: [], score: 50,
        });
        continue;
      }

      const titleScore   = scoreField(template.name, terms, 4);
      const descScore    = scoreField(template.description ?? '', terms, 1.5);
      const tagScore     = template.tags.reduce((acc, tag) => acc + scoreField(tag, terms, 2), 0);
      const contentScore = scoreField(staticContent, terms, 0.8);
      const totalScore   = titleScore + descScore + tagScore + contentScore;
      if (totalScore === 0) continue;

      results.push({
        id: template.id, type: 'template', title: template.name,
        snippet: extractSnippet(template.description || staticContent, terms),
        section_count: template.sections.length,
        title_ranges: getMatchRanges(template.name, terms),
        score: totalScore,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 25);
}
