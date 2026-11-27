import { useDeferredValue, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useStudentSearch } from '@/hooks/use-student-search';
import { filterOptions, MIN_QUERY_LENGTH, searchStudents, type SearchableStudent } from '@/services/student-search';

type Props = {
  visible: boolean;
  modeLabel: string;
  accent: string;
  onClose(): void;
  onSelect(student: SearchableStudent): void;
};

function Chips({ label, options, value, onChange }: {
  label: string; options: string[]; value: string | null; onChange(next: string | null): void;
}) {
  if (options.length === 0) return null;
  return (
    <View style={styles.chipRow}>
      <Text style={styles.chipLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {options.map(option => (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected: value === option }}
            onPress={() => onChange(value === option ? null : option)}
            style={[styles.chip, value === option && styles.chipSelected]}
          >
            <Text style={[styles.chipText, value === option && styles.chipSelectedText]}>{option}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function SearchBody({ modeLabel, accent, onClose, onSelect }: Omit<Props, 'visible'>) {
  const { status, students, retry } = useStudentSearch();
  const [query, setQuery] = useState('');
  const [grade, setGrade] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const grades = useMemo(() => filterOptions(students, 'grade'), [students]);
  const groups = useMemo(() => filterOptions(students, 'group_name'), [students]);
  // The list can hold thousands of students: search after typing settles, not on every key.
  const deferredQuery = useDeferredValue(query);
  const search = useMemo(() => searchStudents(students, deferredQuery, { grade, group }), [students, deferredQuery, grade, group]);
  const typedEnough = deferredQuery.replace(/[^\p{L}\p{N}]/gu, '').length >= MIN_QUERY_LENGTH;

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text accessibilityRole="header" style={styles.title}>Registrar {modeLabel} manualmente</Text>
          <Text style={styles.hint}>Úsalo cuando la pulsera no se pueda leer.</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar búsqueda" onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>Cerrar</Text>
        </Pressable>
      </View>
      <TextInput
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        accessibilityLabel="Nombre o matrícula del alumno"
        placeholder="Nombre, apellido o matrícula"
        placeholderTextColor="#777587"
        value={query}
        onChangeText={setQuery}
        style={[styles.input, { borderColor: accent }]}
      />
      <Chips label="Grado" options={grades} value={grade} onChange={setGrade} />
      <Chips label="Grupo" options={groups} value={group} onChange={setGroup} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.results}>
        {status === 'loading' && <ActivityIndicator color={accent} />}
        {status === 'error' && (
          <View style={styles.message}>
            <Text style={styles.errorText}>No se pudo cargar la lista de alumnos. Comprueba la conexión.</Text>
            <Pressable accessibilityRole="button" onPress={() => { void retry(); }} style={[styles.retryButton, { backgroundColor: accent }]}>
              <Text style={styles.retryText}>Reintentar</Text>
            </Pressable>
          </View>
        )}
        {status === 'too-many' && (
          <Text style={styles.errorText}>
            Hay demasiados alumnos para buscarlos en el dispositivo. Avisa al administrador; reintentar no lo resuelve.
          </Text>
        )}
        {status === 'ready' && !typedEnough && (
          <Text style={styles.hint}>Escribe al menos {MIN_QUERY_LENGTH} letras del nombre o la matrícula.</Text>
        )}
        {status === 'ready' && typedEnough && search.results.length === 0 && (
          <Text style={styles.hint}>Sin resultados. Revisa la escritura o prueba con el apellido, la matrícula, el grado o el grupo.</Text>
        )}
        {search.total > search.results.length && (
          <Text style={styles.hint}>Mostrando {search.results.length} de {search.total}. Escribe más del nombre o usa grado y grupo para acotar.</Text>
        )}
        {search.approximate && (
          <Text style={styles.approximate}>Coincidencias aproximadas: confirma que es el alumno correcto.</Text>
        )}
        {status === 'ready' && search.results.map(({ student }) => (
          <Pressable
            key={student.id}
            accessibilityRole="button"
            accessibilityLabel={`${student.first_name} ${student.last_name}`}
            onPress={() => onSelect(student)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Text style={styles.name}>{student.first_name} {student.last_name}</Text>
            <Text style={styles.detail}>
              {student.grade ?? '-'} · {student.group_name ?? '-'}{student.student_number ? ` · Matrícula ${student.student_number}` : ''}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function ManualSearchModal({ visible, ...rest }: Props) {
  return (
    <Modal animationType="slide" visible={visible} onRequestClose={rest.onClose}>
      {visible && <SearchBody {...rest} />}
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#faf8ff', padding: 20, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  headerText: { flex: 1, gap: 2 },
  title: { color: '#131b2e', fontSize: 20, fontWeight: '800' },
  hint: { color: '#464555', fontSize: 14, lineHeight: 21 },
  closeButton: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  closeText: { color: '#4f46e5', fontSize: 15, fontWeight: '700' },
  input: {
    minHeight: 52, borderWidth: 2, borderRadius: 12, paddingHorizontal: 14,
    backgroundColor: '#ffffff', color: '#131b2e', fontSize: 17,
  },
  chipRow: { gap: 6 },
  chipLabel: { color: '#464555', fontSize: 12, fontWeight: '700', letterSpacing: 0.4 },
  chips: { gap: 8 },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, borderColor: '#dedbfc', backgroundColor: '#ffffff', justifyContent: 'center' },
  chipSelected: { backgroundColor: '#4f46e5', borderColor: '#4f46e5' },
  chipText: { color: '#464555', fontSize: 14, fontWeight: '600' },
  chipSelectedText: { color: '#ffffff' },
  results: { gap: 8, paddingBottom: 24 },
  message: { gap: 12 },
  errorText: { color: '#ba1a1a', fontSize: 15, lineHeight: 22 },
  retryButton: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  retryText: { color: '#ffffff', fontSize: 14, fontWeight: '700' },
  approximate: { color: '#92400e', fontSize: 13, fontWeight: '700', lineHeight: 20 },
  row: { padding: 14, borderRadius: 12, borderWidth: 1, borderColor: '#eeedf4', backgroundColor: '#ffffff', gap: 2, minHeight: 64, justifyContent: 'center' },
  pressed: { opacity: 0.8 },
  name: { color: '#131b2e', fontSize: 17, fontWeight: '700' },
  detail: { color: '#464555', fontSize: 14 },
});
