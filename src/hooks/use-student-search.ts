import { useCallback, useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';

import { developmentAuth } from '@/hooks/use-development-login';
import { createStudentSearchApi, type SearchableStudent } from '@/services/student-search';

const extra = Constants.expoConfig?.extra;
const api = createStudentSearchApi(extra?.supabaseUrl, extra?.supabasePublishableKey, developmentAuth.getAccessToken);

// 'too-many': the school exceeds the local search limit; retrying cannot help.
export type StudentSearchStatus = 'loading' | 'ready' | 'error' | 'too-many';

// Loads the active students once per mount; the search itself runs locally on that list.
export function useStudentSearch() {
  const [result, setResult] = useState<SearchableStudent[] | 'error' | 'too-many' | null>(null);
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    let next: SearchableStudent[] | 'error' | 'too-many';
    try {
      next = await api.listActive();
    } catch (error) {
      next = error instanceof Error && error.message.startsWith('Too many') ? 'too-many' : 'error';
    }
    if (id === requestId.current) setResult(next);
  }, []);

  useEffect(() => { void load(); }, [load]);
  const retry = useCallback(() => {
    setResult(null);
    return load();
  }, [load]);

  const status: StudentSearchStatus = result === null ? 'loading' : Array.isArray(result) ? 'ready' : result;
  return { status, students: Array.isArray(result) ? result : [], retry };
}
