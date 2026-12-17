const LaboraApp = (() => {
  'use strict';

  const { offers, courses } = LaboraLabels;
  const { createHistory } = LaboraStorage;
  const { createLayout } = LaboraLayout;
  const { setupFilters } = LaboraFilters;
  const { setupDirections } = LaboraPreferences;
  const { setupToasts } = LaboraToasts;
  const { renderResults } = LaboraResults;
  const { nextMondayArrival } = LaboraFormat;

  function mount(form, page) {
    const state = createHistory(page);
    const { entries, visited, dismissed, favorites } = state;
    if (!entries.length) return;
    const byId = new Map(entries.map((item) => [item.id, item]));
    const labels = page.collection === 'offers' ? offers : courses;
    const root = createLayout(page, labels);
    const $ = (selector) => root.querySelector(selector);
    const list = $('[data-list]');
    const aside = $('aside');
    const frame = $('iframe');
    const layout = $('.layout');
    let openId = null;
    let storageError = false;
    const directions = setupDirections(root, render);
    const applyFilters = setupFilters(root, page, entries, render);
    const { showDismissalToast, removeDismissalToast } = setupToasts(root, labels, restore);

    function render() {
      const now = new Date();
      const { home, arrivalTime } = directions();
      // Comparar días de calendario sin que los cambios de hora alteren la diferencia.
      const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
      renderResults(root, applyFilters(state), state, {
        labels,
        openId,
        storageError,
        today,
        home,
        arrivalTime,
        arrival: nextMondayArrival(now, arrivalTime),
        mapHash: page.mapHash,
        planned: page.planned,
        collection: page.collection,
      });
    }
    function save() {
      storageError = !state.persist();
      render();
    }
    function openPanel(item) {
      openId = item.id;
      visited.add(item.id);
      $('[data-panel-title]').textContent = item.title;
      $('[data-panel-link]').href = item.url;
      frame.src = item.url;
      aside.hidden = false;
      layout.classList.add('open');
      save();
    }
    function closePanel() {
      aside.hidden = true;
      layout.classList.remove('open');
      frame.src = 'about:blank';
      openId = null;
    }
    function findOpen() {
      if (window.matchMedia('(max-width: 850px)').matches) {
        const previous = openId;
        closePanel();
        render();
        const row = [...list.children].find((item) => item.dataset.resultId === previous);
        focusRow(row);
      } else focusRow(list.querySelector('.is-open'));
    }
    function focusRow(row) {
      row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      row?.querySelector('[data-action="open"]').focus({ preventScroll: true });
    }
    function restore(id) {
      dismissed.delete(id);
      removeDismissalToast(id);
      save();
    }
    function dismiss(id, row) {
      if (dismissed.has(id)) return restore(id);
      dismissed.add(id);
      showDismissalToast(id);
      if (id === openId) {
        const next = byId.get(row.nextElementSibling?.dataset.resultId);
        if (next) {
          // Mantener la nueva fila en el lugar de la descartada.
          const top = row.getBoundingClientRect().top;
          openPanel(next);
          const selected = list.querySelector('.is-open');
          if (selected) {
            const offset = selected.getBoundingClientRect().top - top;
            if (offset) window.scrollBy({ top: offset, behavior: 'instant' });
          }
          return;
        }
        closePanel();
      }
      save();
    }
    // Actualizar si la pestaña lleva abierta desde la semana anterior.
    function refreshArrival(event) {
      const link = event.target.closest('a.directions');
      if (link)
        link.href = link.href.replace(
          /!8j\d+$/,
          '!8j' + nextMondayArrival(new Date(), directions().arrivalTime),
        );
    }
    list.addEventListener('pointerdown', refreshArrival);
    list.addEventListener('click', refreshArrival);
    $('[data-action="original"]').addEventListener('click', () => {
      closePanel();
      root.hidden = true;
      form.hidden = false;
    });
    $('[data-action="close"]').addEventListener('click', () => {
      closePanel();
      render();
    });
    $('[data-action="find-open"]').addEventListener('click', findOpen);
    list.addEventListener('click', (event) => {
      const link = event.target.closest('a[data-visit]');
      if (link) {
        visited.add(link.dataset.visit);
        storageError = !state.persist();
        setTimeout(render, 0);
        return;
      }
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const item = byId.get(button.dataset.id);
      if (!item) return;
      const { id } = item;
      switch (button.dataset.action) {
        case 'open':
          openPanel(item);
          break;
        case 'favorite':
          if (favorites.has(id)) favorites.delete(id);
          else favorites.add(id);
          save();
          break;
        case 'dismiss':
          dismiss(id, button.closest('[data-result-id]'));
          break;
      }
    });
    save();
    form.before(root);
    form.hidden = true;
  }

  return { mount };
})();
