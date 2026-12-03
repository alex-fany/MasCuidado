import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { LEGAL_VERSION, legalContent, hasLegalAcceptance } from '../src/constants/legalContent.js';

test('el contrato de aceptación coincide entre frontend y backend', () => {
  const backend = createRequire(import.meta.url)('../../ladrillo/src/services/legalAcceptance.js');
  assert.equal(LEGAL_VERSION, backend.LEGAL_VERSION);
  for (const [accepted, version] of [[true, LEGAL_VERSION], [false, LEGAL_VERSION], ['true', LEGAL_VERSION], [true, 'otra']]) {
    assert.equal(hasLegalAcceptance(accepted, version), backend.hasLegalAcceptance({ acceptedPolicies: accepted, legalVersion: version }));
  }
});

test('los tres idiomas contienen ambas políticas y el contacto confirmado', () => {
  for (const language of ['es', 'en', 'pt']) {
    const text = legalContent(language);
    for (const key of ['privacy', 'terms', 'intro', 'required', 'close', 'google', 'continue']) assert.ok(text[key]);
    for (const key of ['privacySections', 'termsSections']) {
      assert.ok(text[key].length >= 7);
      assert.match(JSON.stringify(text[key]), /mascuidado\.app@gmail\.com/);
      for (const [title, body] of text[key]) { assert.ok(title); assert.ok(body); }
    }
  }
  assert.equal(legalContent('desconocido'), legalContent('es'));
});

test('las políticas explican ubicación general, soporte discontinuable y la desactivación sin borrado', () => {
  for (const language of ['es', 'en', 'pt']) {
    const text = JSON.stringify(legalContent(language));
    assert.match(text, /Tepatitlán de Morelos/);
    assert.match(text, /30/);
    assert.match(text, /Triángulo/);
  }
  const es = JSON.stringify(legalContent('es'));
  assert.match(es, /ubicación general del equipo/);
  assert.doesNotMatch(es, /texto preliminar|revisión del equipo|procedimiento operativo debe verificarse/);
  assert.match(es, /no elimina datos ni imágenes/);
  assert.match(es, /pueden suspenderse en cualquier momento/);
  assert.match(es, /no elimina las obligaciones/);
});
