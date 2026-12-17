const LaboraLabels = (() => {
  'use strict';

  const offers = {
    item: 'oferta',
    ofItem: 'de la oferta',
    goTo: 'Ir a la oferta',
    open: 'La oferta abierta',
    saved: 'ofertas guardadas',
    empty: 'No hay ofertas que coincidan con los filtros.',
    active: 'Todas excepto descartadas',
    favorites: 'Favoritas',
    dismissed: 'Descartadas',
    toast: 'Oferta descartada.',
    placeholder: 'Puesto, palabra o referencia',
    example: 'Ej. Empleos en Valencia',
    title: 'Puesto A–Z',
    old: 'Más antiguas',
  };
  const courses = {
    item: 'curso',
    ofItem: 'del curso',
    goTo: 'Ir al curso',
    open: 'El curso abierto',
    saved: 'cursos guardados',
    empty: 'No hay cursos que coincidan con los filtros.',
    active: 'Todos excepto descartados',
    favorites: 'Favoritos',
    dismissed: 'Descartados',
    toast: 'Curso descartado.',
    placeholder: 'Curso, lugar o código',
    example: 'Ej. Cursos en Valencia',
    title: 'Curso A–Z',
    old: 'Más antiguos',
  };

  return { offers, courses };
})();
