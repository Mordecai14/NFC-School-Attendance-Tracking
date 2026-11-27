import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createStudentSearchApi, editDistance, filterOptions, MAX_RESULTS, MAX_STUDENTS,
  normalizeText, phoneticKey, searchStudents,
} from '../src/services/student-search.ts';

let counter = 0;
const person = (first_name, last_name, grade = '3', group_name = 'A', student_number = null) => ({
  id: `student-${++counter}`, school_id: 'school-1', first_name, last_name, grade, group_name, student_number,
});
const roster = [
  person('Julieta', 'Pérez', '3', 'A', 'A-100'),
  person('Julián', 'Pérez', '4', 'B', 'A-101'),
  person('Valentina', 'Luna Demo', '1°', 'A', '2024'),
  person('Ana', 'Ruiz', '1', 'B'),
  person('Ada', 'Soto', null, null),
  person('Sofía', 'Oliva Demo', '4', 'B', '77'),
  person('Sebastián', 'Mora', '2', 'A'),
  person('Jaqueline', 'Vega', '2', 'B'),
  person('Hugo', 'Núñez', '5', 'A'),
];
const names = search => search.results.map(({ student }) => student.first_name);

test('normalization ignores case, accents and punctuation', () => {
  assert.equal(normalizeText('  JULieta, Pérez-Ñ '), 'julieta perez n');
  assert.equal(phoneticKey('hugo'), 'ugo');
  assert.equal(phoneticKey('cebastian'), 'sebastian');
  assert.equal(phoneticKey('julietta'), 'julieta');
  assert.equal(phoneticKey('joaquin'), phoneticKey('joakin'));
  assert.equal(phoneticKey('carlos'), phoneticKey('karlos'));
});

test('edit distance counts insertions, deletions, substitutions and swaps', () => {
  assert.equal(editDistance('julieta', 'julieta'), 0);
  assert.equal(editDistance('juieta', 'julieta'), 1);
  assert.equal(editDistance('jluieta', 'julieta'), 1);
  assert.equal(editDistance('abc', 'xyz'), 3);
});

test('mixed case and accents find the student exactly', () => {
  for (const query of ['julieta', 'JULieta', 'JULIETA', 'julieta perez', 'PÉREZ julieta']) {
    const search = searchStudents(roster, query);
    assert.equal(names(search)[0], 'Julieta', query);
    assert.equal(search.approximate, false, query);
  }
  assert.deepEqual(names(searchStudents(roster, 'sofia')), ['Sofía']);
});

test('tolerates typing mistakes: missing, extra, swapped and phonetic letters', () => {
  for (const [query, expected] of [
    ['juieta', 'Julieta'], ['jluieta', 'Julieta'], ['julietta', 'Julieta'], ['julieeta', 'Julieta'],
    ['yaqueline', 'Jaqueline'], ['cebastian', 'Sebastián'], ['ugo', 'Hugo'], ['valentna', 'Valentina'],
    ['jakeline', 'Jaqueline'],
  ]) {
    assert.ok(names(searchStudents(roster, query)).includes(expected), `${query} should find ${expected}`);
  }
});

test('a half-typed word with a mistake still matches', () => {
  assert.ok(names(searchStudents(roster, 'juiet')).includes('Julieta'));
});

test('short words are exact or prefix only; unrelated names are not suggested', () => {
  assert.deepEqual(names(searchStudents(roster, 'ana')), ['Ana']);
  assert.equal(names(searchStudents(roster, 'ana')).includes('Ada'), false);
  assert.deepEqual(searchStudents(roster, 'zzzz').results, []);
  assert.deepEqual(searchStudents(roster, 'hh').results, []);
  assert.deepEqual(searchStudents(roster, 'x').results, []);
  assert.deepEqual(searchStudents(roster, '  ').results, []);
});

test('words may come in any order and every word must match', () => {
  assert.deepEqual(names(searchStudents(roster, 'luna val')), ['Valentina']);
  assert.deepEqual(names(searchStudents(roster, 'perez julieta')), ['Julieta']);
  assert.deepEqual(searchStudents(roster, 'julieta luna').results, []);
});

test('exact matches rank before approximate ones; the approximate banner shows only without exact results', () => {
  const mixed = searchStudents(roster, 'julia');
  assert.equal(mixed.approximate, false);
  assert.equal(names(mixed)[0], 'Julián', 'prefix match first');
  const onlyApprox = searchStudents(roster, 'juieta');
  assert.equal(onlyApprox.approximate, true);
  assert.deepEqual(names(onlyApprox), ['Julieta']);
  assert.equal(searchStudents(roster, 'ZZZZ').approximate, false);
});

test('a prefix ranks before a fragment in the middle of a name, and the total says how many matched', () => {
  const list = [person('Mariana', 'Zeta'), person('Ana', 'Yepes'), person('Susana', 'Alfa')];
  const search = searchStudents(list, 'ana');
  assert.deepEqual(names(search), ['Ana', 'Susana', 'Mariana'], 'prefix first, then fragments by last name');
  assert.equal(search.approximate, false, 'a fragment is not a spelling mistake');
  assert.equal(search.total, 3);
  const many = Array.from({ length: 30 }, (_, i) => person('Mateo', `Apellido${i}`));
  const capped = searchStudents(many, 'mateo');
  assert.equal(capped.results.length, MAX_RESULTS);
  assert.equal(capped.total, 30);
});

test('an exact student number goes first and is never matched approximately', () => {
  assert.deepEqual(names(searchStudents(roster, 'A-100')), ['Julieta']);
  assert.deepEqual(names(searchStudents(roster, '2024')), ['Valentina']);
  assert.equal(searchStudents(roster, '2024').approximate, false);
  assert.deepEqual(searchStudents(roster, '2025').results, []);
  assert.deepEqual(searchStudents(roster, 'a100').results.map(r => r.student.student_number), ['A-100']);
});

test('grade and group filters ignore symbols and keep students without them out only when a filter is active', () => {
  assert.deepEqual(names(searchStudents(roster, 'ana', { grade: '1°' })), ['Ana']);
  assert.deepEqual(names(searchStudents(roster, 'valentina', { grade: '1' })), ['Valentina']);
  assert.deepEqual(names(searchStudents(roster, 'perez', { group: 'b' })), ['Julián']);
  assert.deepEqual(names(searchStudents(roster, 'perez', { grade: '3', group: 'B' })), []);
  assert.deepEqual(names(searchStudents(roster, 'ada')), ['Ada']);
  assert.deepEqual(searchStudents(roster, 'ada', { grade: '3' }).results, []);
  assert.equal(filterOptions(roster, 'grade').filter(value => value === '1' || value === '1°').length, 1);
});

test('results are capped at 20 and ordered by last name', () => {
  const many = Array.from({ length: 30 }, (_, i) => person('Mateo', `Apellido${String(29 - i).padStart(2, '0')}`));
  const search = searchStudents(many, 'mateo');
  assert.equal(search.results.length, MAX_RESULTS);
  assert.equal(search.results[0].student.last_name, 'Apellido00');
});

const page = (count, start = 0) => Array.from({ length: count }, (_, i) => ({
  id: `id-${start + i}`, school_id: 'school-1', first_name: 'N', last_name: 'A', grade: null, group_name: null, student_number: null,
}));
const jsonResponse = value => new Response(JSON.stringify(value));

test('the API pages through the whole active list with the staff JWT', async () => {
  const calls = [];
  const api = createStudentSearchApi('https://example.test/', 'key', async () => 'jwt', async (url, options) => {
    calls.push({ url, options });
    const offset = Number(new URL(url).searchParams.get('offset'));
    return jsonResponse(offset === 0 ? page(1000) : offset === 1000 ? page(1000, 1000) : page(250, 2000));
  });
  const students = await api.listActive();
  assert.equal(students.length, 2250);
  assert.equal(calls.length, 3);
  assert.match(calls[0].url, /active=eq\.true/);
  assert.equal(calls[0].options.headers.Authorization, 'Bearer jwt');
});

test('the API never returns a partial list: too many, malformed or failed responses are errors', async () => {
  const endless = createStudentSearchApi('https://example.test', 'key', async () => 'jwt', async () => jsonResponse(page(1000)));
  await assert.rejects(endless.listActive(), /Too many/);
  assert.ok(MAX_STUDENTS >= 1000);
  for (const body of [{}, [{ id: '', school_id: 's', first_name: 'a', last_name: 'b', grade: null, group_name: null, student_number: null }], [{ id: 'x' }]]) {
    const api = createStudentSearchApi('https://example.test', 'key', async () => 'jwt', async () => jsonResponse(body));
    await assert.rejects(api.listActive());
  }
  await assert.rejects(createStudentSearchApi('https://example.test', 'key', async () => 'jwt', async () => new Response('', { status: 401 })).listActive(), /failed/);
  await assert.rejects(createStudentSearchApi(undefined, 'key', async () => 'jwt').listActive(), /not configured/);
  await assert.rejects(createStudentSearchApi('https://example.test', 'key', async () => '').listActive(), /authentication/);
});
