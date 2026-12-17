const LaboraSearch = (() => {
  'use strict';

  const { normalize } = LaboraFormat;

  function search(state, { cities: selectedCities, views, date, sort }, terms) {
    const includes = terms.filter((term) => term.mode === 'include').map((term) => normalize(term.value));
    const excludes = terms.filter((term) => term.mode === 'exclude').map((term) => normalize(term.value));

    const cities = new Set(selectedCities);
    const filtered = state.entries.filter((item) => {
      if (!matchesView(item, views, state)) return false;
      if (cities.size && !cities.has(item.city)) return false;
      if (date && item.dateISO < date) return false;
      return (
        (!includes.length || includes.some((term) => item.searchText.includes(term))) &&
        !excludes.some((term) => item.searchText.includes(term))
      );
    });
    return filtered.sort(comparators[sort]);
  }

  function matchesView(item, views, { dismissed, favorites, visited }) {
    if (dismissed.has(item.id)) return views.includes('dismissed');
    return (
      views.includes('active') ||
      (views.includes('favorites') && favorites.has(item.id)) ||
      (views.includes('unavailable') && !item.available) ||
      (views.includes('unvisited') && !visited.has(item.id))
    );
  }

  function compareDates(a, b, direction) {
    const missingA = a == null || a === '';
    const missingB = b == null || b === '';
    if (missingA || missingB) return Number(missingA) - Number(missingB);
    return direction * (a < b ? -1 : a > b ? 1 : 0);
  }
  const collator = new Intl.Collator('es');
  const comparators = {
    title: (a, b) => collator.compare(a.title, b.title),
    city: (a, b) => collator.compare(a.city, b.city),
    recent: (a, b) => compareDates(a.dateISO, b.dateISO, -1),
    old: (a, b) => compareDates(a.dateISO, b.dateISO, 1),
    startAsc: (a, b) => compareDates(a.startKey, b.startKey, 1),
    startDesc: (a, b) => compareDates(a.startKey, b.startKey, -1),
  };

  return { search };
})();
