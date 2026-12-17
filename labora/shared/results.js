const LaboraResults = (() => {
  'use strict';

  const { escape, publicationAge } = LaboraFormat;
  const { cityLinks } = LaboraLocations;
  const { icon } = LaboraIcons;

  function metadata(o, context) {
    const { today, planned, collection } = context;
    const age = o.dateISO ? publicationAge(o.dateISO, today) : '';
    const time = o.date
      ? `<time datetime="${escape(o.dateISO)}">${escape(o.date)}${age ? ' · ' + age : ''}</time>`
      : '';
    const id = escape(o.id);
    if (collection === 'offers') return `${time}<span>${id} · ${escape(o.office ?? '')}</span>`;
    return `${planned ? '<span>' + escape(o.province ?? '') + '</span>' : ''}
 ${time ? '<span>Publicado el ' + time + '</span>' : ''}
            ${o.start ? `<span>Inicio previsto · ${escape(o.start)}</span>` : ''}
            ${o.center ? `<span>Centro · ${escape(o.center)}</span>` : ''}
            <span>Código ${id}</span>
            ${o.notes ? `<span>${escape(o.notes)}</span>` : ''}`;
  }
  function renderResults(root, { filtered, views }, state, context) {
    const { favorites, dismissed, visited, entries } = state;
    const { labels, openId, storageError } = context;
    const $ = (selector) => root.querySelector(selector);
    const status = $('[data-status]');
    const list = $('[data-list]');
    status.textContent = `${filtered.length} de ${entries.length} ${labels.saved}${storageError ? ' · No se han podido guardar los cambios en el navegador.' : ''}`;
    $('[data-favorites]').textContent = favorites.size;
    $('[data-dismissed]').textContent = dismissed.size;
    root.querySelectorAll('[data-view]').forEach((button) => {
      const pressed = views.length === 1 && views[0] === button.dataset.view;
      button.setAttribute('aria-pressed', String(pressed));
      button.title = pressed
        ? 'Volver a ' + labels.active.toLowerCase()
        : 'Mostrar solo ' + labels[button.dataset.view].toLowerCase();
    });
    list.innerHTML = filtered.length
      ? filtered
          .map((o) => {
            const id = escape(o.id);
            const selected = o.id === openId;
            const favorite = favorites.has(o.id);
            const restore = dismissed.has(o.id);
            const favoriteLabel = (favorite ? 'Quitar de ' : 'Añadir a ') + labels.favorites.toLowerCase();
            const dismissLabel = (restore ? 'Recuperar ' : 'Descartar ') + labels.item;
            return `<article class="result${selected ? ' is-open' : ''}" data-result-id="${id}">
        <div>
          <h2><button type="button" data-action="open" data-id="${id}" aria-expanded="${selected}" title="Ver detalle">${escape(o.title)}</button>${visited.has(o.id) ? '' : '<span class="badge-new">Sin visitar</span>'}</h2>
          <div class="meta">
<strong>${escape(o.city)}</strong>${cityLinks(o, context)}${metadata(o, context)}
            ${o.available ? '' : '<span>No disponible en esta búsqueda</span>'}
          </div>
        </div>
        <div class="actions">
          <button type="button" class="icon" data-action="favorite" data-id="${id}" aria-pressed="${favorite}" title="${favoriteLabel}" aria-label="${favoriteLabel}">${icon('star')}</button>
          <a class="icon linkbtn" data-visit="${id}" href="${escape(o.url)}" target="_blank" rel="noopener noreferrer" title="Abrir en otra pestaña" aria-label="Abrir en otra pestaña">${icon('external')}</a>
          <button type="button" class="icon" data-action="dismiss" data-id="${id}" title="${dismissLabel}" aria-label="${dismissLabel}">${icon(restore ? 'restore' : 'dismiss')}</button>
        </div>
      </article>`;
          })
          .join('')
      : `<p>${labels.empty}</p>`;
    const findOpen = $('[data-action="find-open"]');
    findOpen.disabled = !filtered.some((o) => o.id === openId);
    findOpen.title = findOpen.disabled
      ? labels.open + ' no aparece con los filtros actuales.'
      : labels.goTo + ' en la lista';
  }

  return { renderResults };
})();
