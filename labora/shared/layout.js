const LaboraLayout = (() => {
  'use strict';

  const { icon } = LaboraIcons;

  function createLayout({ heading, searchUrl, planned, collection, total, current }, labels) {
    const styles = GM_getResourceText('styles');
    const layout = GM_getResourceText('layout');
    if (!styles || !layout) throw new Error('Punt Labora no ha podido cargar el CSS o el HTML.');
    const root = document.createElement('section');
    root.id = 'plux';
    root.classList.toggle('planned', Boolean(planned));
    root.innerHTML = layout;
    const style = document.createElement('style');
    style.textContent = styles;
    root.prepend(style);
    const $ = (selector) => root.querySelector(selector);
    $('h1').textContent = heading;
    $('[data-search]').href = searchUrl;
    $('[data-query]').placeholder = labels.placeholder;
    $('[data-profile-name]').placeholder = labels.example;
    $('[data-published]').hidden = Boolean(planned);
    const area = planned ? 'Comarca' : 'Localidad';
    $('[data-area]').textContent = area;
    const sort = $('[data-filter="sort"]');
    if (!planned) {
      sort.add(new Option('Más recientes', 'recent'));
      sort.add(new Option(labels.old, 'old'));
      if (collection === 'courses') {
        sort.add(new Option('Inicio previsto ascendente', 'startAsc'));
        sort.add(new Option('Inicio previsto descendente', 'startDesc'));
      }
    }
    sort.add(new Option(labels.title, 'title'));
    sort.add(new Option(area + ' A–Z', 'city'));
    for (const view of ['active', 'favorites', 'dismissed']) {
      $(`[data-filter="view"][value="${view}"]`).after(labels[view]);
      $(`[data-view="${view}"]`)?.prepend(labels[view] + ' ');
    }
    if (total > current.length) {
      const notice = document.createElement('p');
      notice.setAttribute('role', 'status');
      notice.textContent = `Punt Labora muestra ${current.length} de ${total} cursos. Acota la búsqueda original para ver otros resultados.`;
      $('.summary').before(notice);
    }
    $('aside').setAttribute('aria-label', 'Detalle ' + labels.ofItem);
    $('iframe').title = 'Detalle oficial ' + labels.ofItem;
    $('[data-action="find-open"]').setAttribute('aria-label', labels.goTo);
    for (const button of root.querySelectorAll('[data-icon]')) button.innerHTML = icon(button.dataset.icon);
    return root;
  }

  return { createLayout };
})();
