import { test } from 'node:test';
import assert from 'node:assert/strict';
import { screenTutorial, windowTutorial } from './tutorialState.js';
import { introductorySteps, windowMessages, viewMessages, detailedSteps } from './tutorialContent.js';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

test('las herramientas de mascota solo se presentan después de desbloquearlas', () => {
  assert.equal(screenTutorial('home', false), 'welcome');
  assert.equal(screenTutorial('home', true), 'home');
  for (const view of ['map', 'calendar']) {
    assert.equal(screenTutorial(view, false), null);
    assert.equal(screenTutorial(view, true), view);
  }
  assert.equal(screenTutorial('profile', false), 'profile');
  assert.equal(screenTutorial('inexistente', true), null);
  for (const screen of ['login', 'register']) {
    assert.equal(screenTutorial(screen, false), null);
    assert.equal(detailedSteps[screen], undefined);
  }
});

test('los recorridos detallados tienen anclas explícitas y textos completos', () => {
  for (const definitions of Object.values(detailedSteps)) for (const step of definitions) {
    assert.ok(/^[a-z-]+$/.test(step.anchor));
    assert.equal(step.message.length, 6);
    assert.ok(step.message.every(text => typeof text === 'string' && text.trim()));
    if (step.mobile) {
      assert.equal(step.mobile.length, 3);
      assert.ok(step.mobile.every(text => typeof text === 'string' && text.trim()));
    }
  }
  assert.deepEqual(detailedSteps.logros.map(step => step.anchor), ['achievements-progress', 'achievements-list']);
  assert.equal(detailedSteps.add.at(-1).anchor, 'register-pet');
  assert.equal(detailedSteps.edit.at(-1).anchor, 'save-pet');
  assert.equal(detailedSteps.settings[0].anchor, 'settings-panel');
  assert.equal(detailedSteps.theme[0].anchor, 'theme-options');
  assert.equal(detailedSteps.language[0].anchor, 'language-options');
  assert.ok(detailedSteps.record.find(step => step.anchor === 'record-photos').optional);
  assert.equal(detailedSteps.profile.filter(step => step.mobile).length, 3);
  assert.equal(detailedSteps.calendar.filter(step => step.mobile).length, 2);
});
test('todos los pasos incluyen título y descripción en los tres idiomas', () => {
  const messages = [...Object.values(windowMessages), ...Object.values(viewMessages),
    ...Object.values(introductorySteps).flat().map(([, ...message]) => message)];
  for (const message of messages) {
    assert.equal(message.length, 6);
    assert.ok(message.every(text => typeof text === 'string' && text.trim().length > 0));
  }
});

test('cada sección y formulario activa su propio recorrido', () => {
  for (const section of ['security', 'privacy', 'help', 'theme', 'language']) assert.equal(windowTutorial('settings', section), section);
  assert.equal(windowTutorial('settings', 'main'), 'settings');
  assert.equal(windowTutorial('settings', 'desconocida'), null);
  assert.equal(windowTutorial('backup', 'export'), 'backup-export');
  assert.equal(windowTutorial('backup', 'import'), 'backup-import');
  assert.equal(windowTutorial('nutrition', 'config'), 'nutrition');
  assert.equal(windowTutorial('nutrition', 'compra'), 'nutrition-buy');
  assert.equal(windowTutorial('reminder-edit'), 'reminder-edit');
  assert.equal(windowTutorial('avatar'), 'avatar');
});

test('los nuevos recorridos de cuentas están permitidos por el backend sin admitir IDs arbitrarios', () => {
  const { tutorialIds } = createRequire(import.meta.url)('../../../../ladrillo/src/controllers/tutorialController.js');
  for (const key of Object.keys(detailedSteps)) {
    assert.ok(tutorialIds.has(key), `Falta permitir ${key} en el backend`);
    assert.ok(key.length <= 30);
  }
  assert.equal(tutorialIds.has('arbitrario'), false);
});

test('las referencias del contenido corresponden a elementos explícitos de los componentes', () => {
  const root = new URL('../', import.meta.url);
  const source = readdirSync(root, { recursive: true }).filter(name => name.endsWith('.jsx'))
    .map(name => readFileSync(new URL(name.replaceAll('\\', '/'), root), 'utf8')).join('\n');
  for (const steps of Object.values(detailedSteps)) for (const { anchor } of steps) {
    if (anchor.startsWith('nav-')) continue;
    assert.ok(source.includes(`data-tour-anchor="${anchor}"`), `No existe el objetivo ${anchor}`);
  }
  const content = JSON.stringify([introductorySteps, detailedSteps, viewMessages]);
  assert.doesNotMatch(content, /integración externa sigue pendiente|integration remains pending|integração externa ainda está pendente/);
});
