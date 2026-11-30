import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CARE_SOURCES, CARE_TIPS } from '../src/constants/petCareTips.js';
import { petTipGroup, selectPetTip, nextPetReminder, reminderDate, bubbleReminderLabel } from '../src/utils/petBubble.js';

test('los 64 consejos cubren todas las especies y los tres idiomas con fuentes HTTPS conocidas', () => {
  const tips = Object.values(CARE_TIPS).flat();
  assert.equal(tips.length, 64);
  assert.equal(new Set(tips.map(tip => tip.id)).size, 64);
  for (const [group, records] of Object.entries(CARE_TIPS)) {
    assert.equal(records.length, 8);
    for (const record of records) {
      for (const language of ['es', 'en', 'pt']) assert.ok(record.text[language]?.trim());
      if (group !== 'Default') {
        const source = CARE_SOURCES[record.source];
        assert.ok(source?.name);
        const url = new URL(source.url);
        assert.equal(url.protocol, 'https:');
        assert.ok(['www.rspca.org.uk', 'www.vet.cornell.edu', 'www.merckvetmanual.com', 'www.cdc.gov'].includes(url.hostname));
      }
    }
  }
});

test('la selección no cambia al refrescar la misma mascota y permite recorrer ocho consejos sin repetir', () => {
  const pet = { id: 'coni', tipo: 'Gato' };
  const now = new Date(2026, 10, 22, 12).getTime();
  const first = selectPetTip(pet, 'es', now);
  assert.deepEqual(selectPetTip({ ...pet }, 'es', now + 30000), first);
  assert.equal(new Set(Array.from({ length: 8 }, (_, index) => selectPetTip(pet, 'es', now, index).id)).size, 8);
  assert.equal(selectPetTip(pet, 'en', now).id, first.id);
  assert.notEqual(selectPetTip(pet, 'en', now).text, first.text);
  assert.equal(selectPetTip(pet, 'xx', now).text, first.text);
});

test('hámster y especies nuevas usan su grupo; los tipos desconocidos no reciben consejos de otros animales', () => {
  assert.equal(petTipGroup(' Hámster '), 'Hamster');
  for (const group of ['Perro', 'Gato', 'Conejo', 'Hamster', 'Tortuga', 'Ave', 'Pez']) assert.equal(petTipGroup(group.toLowerCase()), group);
  for (const unknown of [null, undefined, 5, 'Otro']) assert.equal(petTipGroup(unknown), 'Default');
});

test('el globo selecciona el evento futuro más cercano de la mascota, excluyendo pasados y completados', () => {
  const now = new Date(2026, 10, 22, 12).getTime();
  const event = (id, minutes, extra = {}) => ({ id, mascotaId: 'coni', fechaHora: new Date(now + minutes * 60000).toISOString(), ...extra });
  const events = [event('mañana', 1440), event('pasado', -30), event('ajeno', 1, { mascotaId: 'otra' }),
    event('hecho', 2, { estado: true }), event('próximo', 30), event('sin-fecha', 10, { fechaHora: 'inválida' })];
  const original = [...events];
  assert.equal(nextPetReminder(events, 'coni', now).id, 'próximo');
  assert.deepEqual(events, original);
  assert.equal(nextPetReminder(events, 'desconocida', now), null);
  assert.equal(nextPetReminder([], 'coni', now), null);
  assert.equal(nextPetReminder([event('mañana', 1440)], 'coni', now).id, 'mañana');
});

test('las vacunas conservan su día local, están disponibles todo ese día y no inventan una hora', () => {
  const now = new Date(2026, 10, 22, 18).getTime();
  const vaccine = { id: 'refuerzo', mascotaId: 'coni', type: 'vaccine', fechaHora: '2026-11-22T00:00:00.000Z' };
  const date = reminderDate(vaccine);
  assert.equal(date.getDate(), 22);
  assert.equal(date.getHours(), 0);
  assert.equal(nextPetReminder([vaccine], 'coni', now), vaccine);
  assert.equal(nextPetReminder([vaccine], 'coni', new Date(2026, 10, 23).getTime()), null);
  for (const lang of ['es', 'en', 'pt']) assert.ok(!bubbleReminderLabel(vaccine, lang).includes(':'));
  assert.equal(reminderDate({ fechaHora: '2026-02-30' }), null);
  assert.equal(reminderDate({ fechaHora: 'inválida' }), null);
  assert.equal(bubbleReminderLabel({ fechaHora: 'inválida' }), '');
});

test('las horas de recordatorios normales respetan su instante y muestran fecha y hora', () => {
  const event = { fechaHora: '2026-11-22T18:30:00.000Z' };
  assert.equal(reminderDate(event).getTime(), Date.parse(event.fechaHora));
  for (const lang of ['es', 'en', 'pt']) assert.ok(bubbleReminderLabel(event, lang).includes(':'));
});
