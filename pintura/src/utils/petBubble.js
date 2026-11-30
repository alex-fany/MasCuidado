import { CARE_SOURCES, CARE_TIPS } from '../constants/petCareTips.js';

export function petTipGroup(type) {
  const normalized = typeof type === 'string'
    ? type.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase() : '';
  return Object.keys(CARE_TIPS).find(key => key.toLowerCase() === normalized) || 'Default';
}

export function selectPetTip(pet, language = 'es', now = Date.now(), offset = 0) {
  const group = petTipGroup(pet?.tipo);
  const tips = CARE_TIPS[group];
  const date = new Date(now);
  const day = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const seed = `${pet?.id || pet?.nombre || group}:${day}`;
  const hash = [...seed].reduce((value, char) => (value * 31 + char.charCodeAt(0)) >>> 0, 0);
  const index = (hash % tips.length + Math.max(0, Math.floor(Number(offset) || 0))) % tips.length;
  const tip = tips[index];
  return { id: tip.id, text: tip.text[language] || tip.text.es,
    source: CARE_SOURCES[tip.source] || null };
}

export function reminderDate(event) {
  if (typeof event?.fechaHora !== 'string') return null;
  // Las fechas sin hora representan un día local, no medianoche UTC.
  const value = event.type === 'vaccine' ? event.fechaHora.slice(0, 10) : event.fechaHora;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  if (match && (date.getFullYear() !== Number(match[1]) || date.getMonth() !== Number(match[2]) - 1
    || date.getDate() !== Number(match[3]))) return null;
  return date;
}

export function nextPetReminder(events, petId, now = Date.now()) {
  const current = new Date(now);
  const today = new Date(current.getFullYear(), current.getMonth(), current.getDate());
  return (events || []).filter(event => {
    if (!petId || event.mascotaId !== petId || event.estado === true) return false;
    const date = reminderDate(event);
    if (!date) return false;
    return date.getTime() >= (event.type === 'vaccine' || /^\d{4}-\d{2}-\d{2}$/.test(event.fechaHora) ? today.getTime() : current.getTime());
  }).sort((a, b) => reminderDate(a) - reminderDate(b))[0] || null;
}

export function bubbleReminderLabel(event, language = 'es') {
  const date = reminderDate(event);
  if (!date) return '';
  const locale = { es: 'es-MX', en: 'en-US', pt: 'pt-BR' }[language] || 'es-MX';
  const allDay = event.type === 'vaccine' || /^\d{4}-\d{2}-\d{2}$/.test(event.fechaHora);
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric',
    ...(allDay ? {} : { hour: '2-digit', minute: '2-digit' }) }).format(date);
}
