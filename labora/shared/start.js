const LaboraStart = (() => {
  'use strict';

  const { mount } = LaboraApp;

  function start({ tableSelector, formSelector, mapHash, readPage }) {
    if (window.top !== window.self) return;

    // Solo activar la vista de mapa en los enlaces abiertos desde Labora.
    if (location.hostname !== 'puntlabora.gva.es') {
      if (location.hash !== mapHash) return;
      const timer = setInterval(() => {
        const controls = document.querySelectorAll('a,button,[role="button"]');
        for (const control of controls) {
          const label = control.getAttribute('aria-label') || control.title || control.textContent;
          if (!/^(?:ver (?:en |el )?|veure (?:al |el )?|mostrar )?mapa$/i.test(label.trim())) continue;
          if (!control.getClientRects().length || control.closest('article,footer')) continue;
          clearInterval(timer);
          control.click();
          return;
        }
      }, 400);
      setTimeout(() => clearInterval(timer), 10000);
      return;
    }
    const table = document.querySelector(tableSelector);
    const form = document.querySelector(formSelector);
    if (!table || !form || document.querySelector('#plux')) return;
    // Con permisos GM, jQuery pertenece al contexto de la página.
    const jq = unsafeWindow.jQuery;
    // DataTables puede haber retirado del DOM las filas de otras páginas.
    const rows = jq?.fn?.dataTable?.isDataTable?.(table)
      ? jq(table).DataTable().rows().nodes().toArray()
      : [...table.querySelectorAll('tbody tr')];
    const page = readPage(form, rows);
    if (page) mount(form, { ...page, mapHash });
  }

  return { start };
})();
