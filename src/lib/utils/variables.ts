export interface ParsedVariable { name: string; start: number; end: number; }

export function parseVariables(text: string): ParsedVariable[] {
  const regex = /\{\{([^}]+)\}\}/g;
  const results: ParsedVariable[] = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    results.push({ name: match[1].trim(), start: match.index, end: match.index + match[0].length });
  }
  return results;
}

export function getUniqueVariableNames(text: string): string[] {
  const seen = new Set<string>();
  return parseVariables(text).filter(v => {
    if (seen.has(v.name)) return false;
    seen.add(v.name);
    return true;
  }).map(v => v.name);
}

export function interpolateVariables(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{([^}]+)\}\}/g, (_, name) => values[name.trim()] ?? `{{${name}}}`);
}
