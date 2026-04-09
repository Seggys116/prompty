import type { Template, TemplateSection } from '$lib/types';

const INLINE_FIELD_RE = /\{\{([a-zA-Z0-9_]+)\}\}/g;

function resolveInlineFields(text: string, fieldValues: Record<string, string>): string {
  return text.replace(INLINE_FIELD_RE, (_, key) => fieldValues[key] ?? '');
}

function isSectionVisible(section: TemplateSection, fieldValues: Record<string, string>): boolean {
  if (!section.depends_on) return true;
  return (fieldValues[section.depends_on] ?? 'true') !== 'false';
}

export function renderTemplate(template: Template, fieldValues: Record<string, string>): string {
  const sections = [...template.sections].sort((a, b) => a.sort_order - b.sort_order);
  const parts: string[] = [];

  for (const section of sections) {
    if (!isSectionVisible(section, fieldValues)) continue;

    if (section.type === 'static') {
      if (section.content?.trim()) {
        parts.push(resolveInlineFields(section.content, fieldValues));
      }
    } else if (section.type === 'field') {
      const value = fieldValues[section.field_key!] ?? section.default_value ?? '';
      if (value.trim()) {
        parts.push(value);
      }
    } else if (section.type === 'toggle') {
      const on = (fieldValues[section.field_key!] ?? section.default_value ?? 'true') === 'true';
      if (on && section.content?.trim()) {
        parts.push(resolveInlineFields(section.content, fieldValues));
      }
    } else if (section.type === 'select') {
      const selected = fieldValues[section.field_key!] ?? section.default_value ?? '';
      const option = section.options?.find(o => o.label === selected);
      if (option?.content?.trim()) {
        parts.push(resolveInlineFields(option.content, fieldValues));
      }
    } else if (section.type === 'checkbox') {
      const selected = new Set(
        (fieldValues[section.field_key!] ?? section.default_value ?? '')
          .split(',')
          .map(s => s.trim())
          .filter(Boolean)
      );
      for (const option of (section.options ?? [])) {
        if (selected.has(option.label) && option.content?.trim()) {
          parts.push(resolveInlineFields(option.content, fieldValues));
        }
      }
    }
  }

  return parts.join('\n\n');
}

export function getInlineFieldKeys(template: Template, fieldValues?: Record<string, string>): string[] {
  const keys = new Set<string>();
  const allContent: string[] = [];
  const fv = fieldValues ?? {};

  for (const section of template.sections) {
    if (!isSectionVisible(section, fv)) continue;
    if (section.content) allContent.push(section.content);
    for (const option of (section.options ?? [])) {
      if (option.content) allContent.push(option.content);
    }
  }

  for (const text of allContent) {
    for (const match of text.matchAll(new RegExp(INLINE_FIELD_RE.source, 'g'))) {
      keys.add(match[1]);
    }
  }

  return [...keys];
}

export function getTemplateVariables(template: Template, fieldValues?: Record<string, string>): TemplateSection[] {
  const fv = fieldValues ?? {};
  const interactiveTypes = new Set(['field', 'toggle', 'select', 'checkbox']);
  const explicitFields = [...template.sections]
    .filter(s => interactiveTypes.has(s.type) && isSectionVisible(s, fv))
    .sort((a, b) => a.sort_order - b.sort_order);

  // Collect inline field keys NOT already covered by an explicit section
  const explicitKeys = new Set(explicitFields.map(s => s.field_key).filter(Boolean));
  const inlineKeys = getInlineFieldKeys(template, fv).filter(k => !explicitKeys.has(k));

  const inlineSections: TemplateSection[] = inlineKeys.map((key, i) => ({
    id: `inline__${key}`,
    type: 'field' as const,
    label: key.replace(/_/g, ' '),
    field_key: key,
    placeholder: '',
    default_value: '',
    required: false,
    multiline: false,
    sort_order: 100000 + i,
  }));

  return [...explicitFields, ...inlineSections];
}

export function getMissingRequiredFields(template: Template, fieldValues: Record<string, string>): string[] {
  return template.sections
    .filter(s => s.type === 'field' && s.required && isSectionVisible(s, fieldValues) && !fieldValues[s.field_key!]?.trim())
    .map(s => s.label);
}
