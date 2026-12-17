const LaboraJobs = (() => {
  'use strict';

  const { isoDate } = LaboraFormat;

  const detailPath = '/consoferta/consulta/detalleoferta';

  function readOffer(row) {
    const cells = [...row.querySelectorAll('td')];
    const onclick = cells[0]?.querySelector('[onclick]')?.getAttribute('onclick') || '';
    const match = onclick.match(
      /consultaOferta\(\s*['"](\d+)['"]\s*,\s*['"](\d+)['"]\s*,\s*['"]([^'"]+)['"]/,
    );
    if (cells.length < 5 || !match) return null;
    const date = cells[2].textContent.trim();
    const url = new URL(detailPath, location.origin);
    url.search = new URLSearchParams({ cod1: match[1], cod2: match[2], t: match[3] });
    return {
      id: `${match[1]}/${match[2]}`,
      office: cells[1].textContent.trim(),
      date,
      dateISO: isoDate(date),
      title: cells[3].textContent.trim(),
      city: cells[4].textContent.trim(),
      url: url.href,
    };
  }

  return {
    tableSelector: '#tablaofertas',
    formSelector: '#inscripcionForm',
    mapHash: '#plux-mapa',
    readPage(form, rows) {
      return {
        key: 'puntlabora-ux-v1',
        profilesKey: 'puntlabora-search-profiles-v1',
        collection: 'offers',
        detailPath,
        current: rows.map(readOffer).filter(Boolean),
        heading: 'Ofertas de empleo',
        searchUrl: '/consoferta/consulta?reset=true',
      };
    },
  };
})();
