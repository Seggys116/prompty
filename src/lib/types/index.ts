export interface Project {
  id: string;
  name: string;
  icon_path: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  project_id: string;
  name: string;
  color: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type TemplateSectionType = 'static' | 'field' | 'toggle' | 'select' | 'checkbox';

export interface TemplateSection {
  id: string;
  type: TemplateSectionType;
  label: string;
  // static sections
  content?: string;
  // field sections
  field_key?: string;
  placeholder?: string;
  default_value?: string;
  required?: boolean;
  multiline?: boolean;
  options?: { label: string; content: string }[];
  depends_on?: string;  // field_key of a toggle section; when that toggle is 'false', this section is hidden and excluded from output
  sort_order: number;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  sections: TemplateSection[];
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Variable {
  name: string;
  default_value: string;
}

export interface Prompt {
  id: string;
  category_id: string;
  title: string;
  // freeform prompts
  template_id: null;
  content: string;
  variables: Variable[];
  is_composite: boolean;
  fragment_ids: string[];
  // not used when template_id is null
  field_values?: never;
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface TemplatePrompt {
  id: string;
  category_id: string;
  title: string;
  template_id: string;
  field_values: Record<string, string>;
  // not used for template prompts
  content?: never;
  variables?: never;
  is_composite?: never;
  fragment_ids?: never;
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type AnyPrompt = Prompt | TemplatePrompt;

export interface Fragment {
  id: string;
  name: string;
  content: string;
  tags: string[];
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  id: string;
  type: 'prompt' | 'template';
  title: string;
  snippet: string;
  // prompts only
  category_id?: string;
  category_name?: string;
  project_id?: string;
  project_name?: string;
  // templates only
  section_count?: number;
  // matched term positions in title for highlighting
  title_ranges: [number, number][];
  score: number;
}
