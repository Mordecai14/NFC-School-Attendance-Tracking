export type SearchableStudent = {
  id: string;
  school_id: string;
  first_name: string;
  last_name: string;
  grade: string | null;
  group_name: string | null;
  student_number: string | null;
};

export type StudentFilters = { grade?: string | null; group?: string | null };
// distance: spelling mistakes tolerated; rank: distance plus a small penalty for mid-word matches.
export type StudentSearchResult = { student: SearchableStudent; distance: number; rank: number };
export type StudentSearch = {
  results: StudentSearchResult[];
  // Matches before the cap of MAX_RESULTS, so the UI can say there are more.
  total: number;
  // True when no result is an exact match: the teacher must double-check the student.
  approximate: boolean;
};

export const MIN_QUERY_LENGTH = 2;
export const MAX_RESULTS = 20;
export const MAX_STUDENTS = 5_000;
const PAGE_SIZE = 1_000;

// Lowercase, no accents, only letters and digits: "  JULieta, Pérez-Ñ " -> "julieta perez n".
export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Light Spanish phonetics so common spelling mistakes compare as equal.
export function phoneticKey(word: string): string {
  return word
    .replace(/h/g, '')
    .replace(/v/g, 'b')
    .replace(/z/g, 's')
    .replace(/c([ei])/g, 's$1')
    .replace(/qu/g, 'k')
    .replace(/c/g, 'k')
    .replace(/ll/g, 'y')
    .replace(/([a-z])\1+/g, '$1');
}

// Optimal string alignment distance: insertions, deletions, substitutions and adjacent swaps.
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const table: number[][] = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      table[i][j] = Math.min(table[i - 1][j] + 1, table[i][j - 1] + 1, table[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        table[i][j] = Math.min(table[i][j], table[i - 2][j - 2] + 1);
      }
    }
  }
  return table[a.length][b.length];
}

// 1-3 letters: exact or prefix only; 4-6: one mistake; 7 or more: two mistakes.
function allowedErrors(length: number): number {
  return length <= 3 ? 0 : length <= 6 ? 1 : 2;
}

// How one typed word matches one name word, or null when they are too different.
// A prefix is the best match; a fragment in the middle ("ana" in "mariana") ranks lower.
function wordMatch(typed: string, name: string): { errors: number; rank: number } | null {
  if (name.startsWith(typed)) return { errors: 0, rank: 0 };
  if (typed.length >= 3 && name.includes(typed)) return { errors: 0, rank: 0.5 };
  const allowed = allowedErrors(typed.length);
  if (allowed === 0) return null;
  // Compare with the whole word and with its beginning, so a half-typed word still matches.
  let best = editDistance(typed, name);
  for (const length of [typed.length - 1, typed.length, typed.length + 1]) {
    if (length > 0 && length < name.length) best = Math.min(best, editDistance(typed, name.slice(0, length)));
  }
  return best <= allowed ? { errors: best, rank: best } : null;
}

function nameWords(student: SearchableStudent): string[] {
  return normalizeText(`${student.first_name} ${student.last_name}`).split(' ').filter(Boolean).map(phoneticKey);
}

// Grades are free text ("1°", "1", "1º"): compare without symbols or spaces.
function sameLabel(value: string | null, filter: string | null | undefined): boolean {
  return !filter || (value !== null && normalizeText(value).replace(/ /g, '') === normalizeText(filter).replace(/ /g, ''));
}

export function searchStudents(students: SearchableStudent[], query: string, filters: StudentFilters = {}): StudentSearch {
  const normalized = normalizeText(query);
  const none: StudentSearch = { results: [], total: 0, approximate: false };
  if (normalized.replace(/ /g, '').length < MIN_QUERY_LENGTH) return none;

  const candidates = students.filter(student => sameLabel(student.grade, filters.grade) && sameLabel(student.group_name, filters.group));
  const compact = normalized.replace(/ /g, '');
  // An exact student number wins; numbers are never matched approximately.
  const byNumber = candidates.filter(student => student.student_number !== null &&
    normalizeText(student.student_number).replace(/ /g, '') === compact);
  const typed = normalized.split(' ').map(phoneticKey).filter(Boolean);
  // "zzzz" sounds like "s": the phonetic form must also be long enough to be meaningful.
  const searchByName = typed.join('').length >= MIN_QUERY_LENGTH;

  const matches: StudentSearchResult[] = [];
  for (const student of searchByName ? candidates : []) {
    const words = nameWords(student);
    let errors = 0;
    let rank = 0;
    let all = true;
    for (const word of typed) {
      let best: { errors: number; rank: number } | null = null;
      for (const name of words) {
        const match = wordMatch(word, name);
        if (match !== null && (best === null || match.rank < best.rank)) best = match;
      }
      if (best === null) { all = false; break; }
      errors += best.errors;
      rank += best.rank;
    }
    if (all) matches.push({ student, distance: errors, rank });
  }
  const order = (a: StudentSearchResult, b: StudentSearchResult) =>
    a.rank - b.rank ||
    a.student.last_name.localeCompare(b.student.last_name, 'es') ||
    a.student.first_name.localeCompare(b.student.first_name, 'es');

  const numberIds = new Set(byNumber.map(student => student.id));
  const ordered = [
    ...byNumber.map(student => ({ student, distance: 0, rank: -1 })),
    ...matches.filter(match => !numberIds.has(match.student.id)).sort(order),
  ];
  const results = ordered.slice(0, MAX_RESULTS);
  return { results, total: ordered.length, approximate: results.length > 0 && byNumber.length === 0 && results.every(result => result.distance > 0) };
}

// Distinct values for the grade/group chips, keeping the first spelling found.
export function filterOptions(students: SearchableStudent[], field: 'grade' | 'group_name'): string[] {
  const seen = new Map<string, string>();
  for (const student of students) {
    const value = student[field];
    const key = value === null ? '' : normalizeText(value).replace(/ /g, '');
    if (key && !seen.has(key)) seen.set(key, value as string);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
}

function parseStudent(row: unknown): SearchableStudent {
  const value = row as Record<string, unknown> | null;
  const optional = (field: unknown) => field === null || typeof field === 'string';
  if (
    !value || typeof value.id !== 'string' || !value.id || typeof value.school_id !== 'string' || !value.school_id ||
    typeof value.first_name !== 'string' || typeof value.last_name !== 'string' ||
    !optional(value.grade) || !optional(value.group_name) || !optional(value.student_number)
  ) throw new Error('Invalid student list response');
  return {
    id: value.id, school_id: value.school_id, first_name: value.first_name, last_name: value.last_name,
    grade: value.grade as string | null, group_name: value.group_name as string | null,
    student_number: value.student_number as string | null,
  };
}

export function createStudentSearchApi(
  url: string | undefined,
  key: string | undefined,
  getAccessToken: () => Promise<string>,
  request: typeof fetch = fetch,
) {
  async function page(offset: number): Promise<unknown[]> {
    if (!url || !key) throw new Error('Supabase is not configured');
    const token = await getAccessToken();
    if (!token) throw new Error('School authentication is required');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const query =
        'students?select=id,school_id,first_name,last_name,grade,group_name,student_number&active=eq.true' +
        `&order=last_name.asc,first_name.asc,id.asc&limit=${PAGE_SIZE}&offset=${offset}`;
      const response = await request(`${url.replace(/\/$/, '')}/rest/v1/${query}`, {
        method: 'GET',
        headers: { apikey: key, Authorization: `Bearer ${token}` },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error('Student list request failed');
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid student list response');
      return data;
    } finally {
      clearTimeout(timeout);
    }
  }

  return {
    // RLS limits the list to active students of the staff's school. Never return a partial list.
    async listActive(): Promise<SearchableStudent[]> {
      const students: SearchableStudent[] = [];
      for (let offset = 0; ; offset += PAGE_SIZE) {
        const rows = await page(offset);
        students.push(...rows.map(parseStudent));
        if (students.length > MAX_STUDENTS) throw new Error('Too many students for local search');
        if (rows.length < PAGE_SIZE) return students;
      }
    },
  };
}
