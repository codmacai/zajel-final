export const NAMES_KEY = 'admin.names';

export interface SectionName {
  label?: string;
  note?: string;
}

export interface Names {
  pages: Record<string, string>;
  sections: Record<string, SectionName>;
}

export const NO_NAMES: Names = { pages: {}, sections: {} };

export const MAX_NAME = 60;
export const MAX_NOTE = 160;

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export function parseNames(en: unknown): Names {
  if (!isRecord(en)) return { pages: {}, sections: {} };
  const pages: Record<string, string> = {};
  const sections: Record<string, SectionName> = {};
  if (isRecord(en.pages)) {
    for (const [k, v] of Object.entries(en.pages)) if (typeof v === 'string' && v.trim()) pages[k] = v;
  }
  if (isRecord(en.sections)) {
    for (const [k, v] of Object.entries(en.sections)) {
      if (!isRecord(v)) continue;
      const s: SectionName = {};
      if (typeof v.label === 'string' && v.label.trim()) s.label = v.label;
      if (typeof v.note === 'string') s.note = v.note;
      if (s.label !== undefined || s.note !== undefined) sections[k] = s;
    }
  }
  return { pages, sections };
}
