const LaboraIcons = (() => {
  'use strict';

  const paths = {
    star: 'M12 3l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.7-4.6 6.5-.9Z',
    external: 'M14 4h6v6m0-6L10 14m0-9H4v15h15v-6',
    dismiss: 'M5 5l14 14M5 19L19 5',
    restore: 'M4 10h10a6 6 0 0 1 0 12h-3M9 5l-5 5 5 5',
    locate: 'M3 5h18M3 12h18M3 19h18M3 12l4-3v6Z',
  };
  const icon = (name) =>
    `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

  return { icon };
})();
