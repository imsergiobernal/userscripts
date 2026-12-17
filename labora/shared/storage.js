const LaboraStorage = (() => {
  'use strict';

  const { dateKey, isoDate, normalize } = LaboraFormat;

  function readJSON(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function validRecord(item, detailPath) {
    if (!item?.id || !['id', 'title', 'city', 'url'].every((field) => typeof item[field] === 'string'))
      return false;
    if (
      ['start', 'date', 'office', 'center', 'notes', 'province'].some(
        (field) => item[field] != null && typeof item[field] !== 'string',
      )
    )
      return false;
    // El historial de localStorage también lo pueden modificar otras páginas del mismo origen.
    try {
      const url = new URL(item.url);
      return (
        url.protocol === 'https:' &&
        url.origin === location.origin &&
        url.pathname === detailPath &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }

  function createHistory({ key, collection, detailPath, current }) {
    const saved = readJSON(key) ?? {};
    const history = new Map();
    const ids = new Set();
    if (Array.isArray(saved[collection])) {
      for (const item of saved[collection]) {
        if (validRecord(item, detailPath)) history.set(item.id, item);
      }
    }
    for (const item of current) {
      history.set(item.id, item);
      ids.add(item.id);
    }
    const entries = [...history.values()].map((item) => ({
      ...item,
      available: ids.has(item.id),
      dateISO: isoDate(item.date),
      startKey: dateKey(item.start),
      searchText: normalize(
        [item.title, item.id, item.city, item.office, item.center, item.province, item.notes]
          .filter(Boolean)
          .join(' '),
      ),
    }));
    const selection = (values) =>
      new Set(Array.isArray(values) ? values.filter((id) => history.has(id)) : []);
    const favorites = selection(saved.favorites);
    const visited = selection(saved.visited);
    const dismissed = selection(saved.dismissed);
    function persist() {
      try {
        localStorage.setItem(
          key,
          JSON.stringify({
            favorites: [...favorites],
            dismissed: [...dismissed],
            visited: [...visited],
            [collection]: [...history.values()],
          }),
        );
        return true;
      } catch {
        return false;
      }
    }
    return { entries, favorites, visited, dismissed, persist };
  }

  return { readJSON, createHistory };
})();
