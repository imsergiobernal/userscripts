const LaboraFormat = (() => {
  'use strict';

  const normalize = (value) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const madridDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' });
  function nextMondayArrival(now, arrivalTime) {
    // Maps codifica la hora del reloj local como si fuera UTC, sin aplicar el desfase horario.
    const date = new Date(`${madridDate.format(now)}T${arrivalTime}:00Z`);
    date.setUTCDate(date.getUTCDate() + 7 - ((date.getUTCDay() + 6) % 7));
    return date.getTime() / 1000;
  }
  function publicationAge(dateISO, today) {
    const published = new Date(dateISO + 'T00:00:00Z');
    const days = (today - published) / 86400000;
    if (!Number.isInteger(days) || days < 0) return '';
    if (days === 0) return 'Hoy';
    if (days === 1) return 'Ayer';
    if (days === 2) return 'Antes de ayer';
    const daysSinceMonday = (today.getUTCDay() + 6) % 7;
    if (days <= daysSinceMonday) return `Hace ${days} días`;
    if (days <= daysSinceMonday + 7) return 'La semana pasada';
    const months =
      (today.getUTCFullYear() - published.getUTCFullYear()) * 12 +
      today.getUTCMonth() -
      published.getUTCMonth();
    if (!months) return 'Este mes';
    return months === 1 ? 'Hace 1 mes' : `Hace ${months} meses`;
  }
  function dateKey(start) {
    const match = start?.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return null;
    const [, day, month, year] = match.map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date.getTime() : null;
  }
  function isoDate(value) {
    const time = dateKey(value);
    return time === null ? '' : new Date(time).toISOString().slice(0, 10);
  }

  return { normalize, escape, nextMondayArrival, publicationAge, dateKey, isoDate };
})();
