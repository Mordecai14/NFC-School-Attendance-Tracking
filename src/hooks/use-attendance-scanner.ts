import { useSyncExternalStore } from 'react';
import Constants from 'expo-constants';

import { sessionManager } from '@/hooks/use-session';
import { attendanceRecorder } from '@/hooks/use-attendance-registration';
import { createAttendanceScanner } from '@/services/attendance-scanner';
import { lookupStudent } from '@/services/student-lookup';

const extra = Constants.expoConfig?.extra;
const scanner = createAttendanceScanner({
  recorder: attendanceRecorder,
  lookup: identifier => lookupStudent(identifier, extra?.supabaseUrl, extra?.supabasePublishableKey, sessionManager.getAccessToken),
});

export function useAttendanceScanner() {
  const state = useSyncExternalStore(scanner.subscribe, scanner.getState, scanner.getState);
  return {
    state,
    scan: scanner.scan,
    registerManual: scanner.registerManual,
    selectMode: scanner.selectMode,
    retry: scanner.retry,
    confirmRepeat: scanner.confirmRepeat,
    cancelRepeat: scanner.cancelRepeat,
  };
}
