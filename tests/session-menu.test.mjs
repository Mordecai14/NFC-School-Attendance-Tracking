import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import ts from 'typescript';

// Renderiza el menú sin cargar módulos nativos: comprueba qué se ve y qué acción ejecuta.
const source = readFileSync(new URL('../src/components/session-menu.tsx', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
}).outputText;

function renderMenu({ open = false, email = '' } = {}) {
  const actions = { state: [], alerts: [], signOuts: 0 };
  const jsx = (type, props) => ({ type, props: props ?? {} });
  const native = Object.fromEntries(['Modal', 'Pressable', 'Text', 'View'].map(name => [name, name]));
  native.StyleSheet = { create: value => value };
  native.Alert = { alert: (...args) => { actions.alerts.push(args); } };
  const modules = {
    'react': { useState: () => [open, value => { actions.state.push(value); }] },
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'Fragment' },
    'react-native': native,
    'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 44 }) },
    '@/hooks/use-session': {
      useSessionEmail: () => email,
      sessionManager: { signOut: () => { actions.signOuts += 1; } },
    },
  };
  const module = { exports: {} };
  vm.runInNewContext(compiled, {
    module, exports: module.exports,
    require(name) {
      assert.ok(name in modules, `Unexpected menu dependency: ${name}`);
      return modules[name];
    },
  });

  function flatten(node) {
    if (Array.isArray(node)) return node.flatMap(flatten);
    if (node == null || typeof node === 'boolean') return [];
    if (typeof node !== 'object') return [String(node)];
    if (node.type === 'Modal' && !node.props.visible) return [node];
    return [node, ...flatten(node.props.children)];
  }
  function textOf(node) {
    if (Array.isArray(node)) return node.map(textOf).join(' ');
    if (node == null || typeof node === 'boolean' || typeof node === 'string') return String(node ?? '');
    if (typeof node !== 'object') return '';
    return textOf(node.props.children);
  }

  const nodes = flatten(module.exports.SessionMenu());
  return {
    nodes,
    text: nodes.filter(node => typeof node === 'string').join(' '),
    actions,
    trigger: nodes.find(node => node.props?.accessibilityLabel === 'Menú de sesión'),
    backdrop: nodes.find(node => node.props?.accessibilityLabel === 'Cerrar menú de sesión'),
    signOut: nodes.find(node => node.type === 'Pressable' && node.props.accessibilityRole === 'button' && textOf(node.props.children).includes('Cerrar sesión')),
  };
}

test('the hamburger is the only visible control while the menu is closed', () => {
  const { nodes, text, trigger } = renderMenu();
  assert.ok(trigger);
  assert.equal(trigger.props.accessibilityState.expanded, false);
  assert.equal(nodes.find(node => node.type === 'Modal').props.visible, false);
  assert.equal(text.trim(), '');
});

test('opening the menu shows the session state and the signed-in email', () => {
  const opened = renderMenu({ open: true, email: 'staff@school.test' });
  assert.equal(opened.trigger.props.accessibilityState.expanded, true);
  assert.match(opened.text, /Sesión iniciada/);
  assert.match(opened.text, /staff@school.test/);
  assert.match(opened.text, /Cerrar sesión/);
  assert.doesNotMatch(renderMenu({ open: true }).text, /staff@school.test/);
});

test('the hamburger toggle asks the state to close an open menu', () => {
  const { actions, trigger } = renderMenu({ open: true });
  trigger.props.onPress();
  assert.equal(actions.state.length, 1);
  assert.equal(actions.state[0](true), false);
});

test('tapping the backdrop dismisses the menu without signing out', () => {
  const { actions, backdrop } = renderMenu({ open: true });
  backdrop.props.onPress();
  assert.deepEqual(actions.state, [false]);
  assert.equal(actions.signOuts, 0);
});

test('Cerrar sesión closes the menu and only signs out after confirmation', () => {
  const { actions, signOut } = renderMenu({ open: true, email: 'staff@school.test' });
  signOut.props.onPress();
  assert.deepEqual(actions.state, [false]);
  assert.equal(actions.alerts.length, 1);
  assert.match(actions.alerts[0][1], /asistencias pendientes/);

  const buttons = actions.alerts[0][2];
  const cancel = buttons.find(button => button.style === 'cancel');
  assert.equal(cancel.onPress, undefined, 'cancel only dismisses the alert');
  assert.equal(actions.signOuts, 0);

  buttons.find(button => button.style === 'destructive').onPress();
  assert.equal(actions.signOuts, 1);
});
