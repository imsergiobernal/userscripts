const LaboraTraining = (() => {
  'use strict';

  const { isoDate } = LaboraFormat;

  function readPage(form, rows) {
    const mode = form.querySelector('#valor')?.value || '';
    const openEnrollment = mode === 'D';
    const category = openEnrollment ? 'Inscripción abierta' : 'Cursos planificados';
    const total = Number(form.dataset.cursostotal);
    const detail = form.dataset.detallecursourl;
    if (!detail) return null;
    let endpoint;
    try {
      endpoint = new URL(detail, location.origin);
    } catch {
      return null;
    }
    if (
      endpoint.protocol !== 'https:' ||
      endpoint.origin !== location.origin ||
      endpoint.username ||
      endpoint.password
    )
      return null;
    function readCourse(row) {
      const match = row.getAttribute('onclick')?.match(/consultarCurso\(\s*(\d+|null)\s*,\s*(\d+|null)\s*\)/);
      if (!match) return null;
      const codigo = match[1] === 'null' ? '' : match[1];
      const idCatalogo = match[2] === 'null' ? '' : match[2];
      const cells = [...row.cells].map((cell) => cell.textContent.trim().replace(/\s+/g, ' '));
      if (!cells[0] || cells.length < (openEnrollment ? 7 : 5)) return null;
      const url = new URL(endpoint);
      url.search = new URLSearchParams({ codigo, idCatalogo, valor: mode });
      const base = { id: cells[0], url: url.href };
      if (!openEnrollment) {
        return { ...base, title: cells[1], province: cells[2], city: cells[3] };
      }
      const fields = cells.slice(0, -1);
      if (cells.length >= 9) {
        // Antes de inicializar DataTables hay dos fechas duplicadas para ordenar.
        fields.splice(5, 1);
        fields.splice(3, 1);
      }
      const [, center, date, start, title, city, notes] = fields;
      const dateISO = isoDate(date);
      return { ...base, center, date, dateISO, start, title, city, notes };
    }
    const currentCourses = rows.map(readCourse).filter(Boolean);
    if (!currentCourses.length) return;
    const scope = openEnrollment ? 'open' : 'planned';
    return {
      key: 'puntlabora-training-v1-' + scope,
      profilesKey: 'puntlabora-training-profiles-v1-' + scope,
      collection: 'courses',
      detailPath: endpoint.pathname,
      current: currentCourses,
      heading: 'Cursos de formación · ' + category,
      searchUrl: '/ofsrvfor/consultar/',
      planned: !openEnrollment,
      total,
    };
  }

  return {
    tableSelector: '#tablaCursos',
    formSelector: '#busquedaForm',
    mapHash: '#plux-formacion-mapa',
    readPage,
  };
})();
