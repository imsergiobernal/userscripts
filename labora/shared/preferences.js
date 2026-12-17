const LaboraPreferences = (() => {
  'use strict';

  function setupDirections(root, render) {
    const $ = (selector) => root.querySelector(selector);
    const homeKey = 'puntlabora-home-v1';
    const arrivalKey = 'puntlabora-arrival-v1';
    let home = '';
    let arrivalTime = '08:00';
    try {
      home = localStorage.getItem(homeKey) || '';
      const time = localStorage.getItem(arrivalKey);
      if (/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) arrivalTime = time;
    } catch (_) {}
    const homeInput = $('[data-home]');
    const arrivalInput = $('[data-arrival]');
    arrivalInput.value = arrivalTime;
    homeInput.value = home;
    function setHome(address) {
      const message = $('[data-home-message]');
      try {
        if (address) {
          localStorage.setItem(arrivalKey, arrivalInput.value);
          localStorage.setItem(homeKey, address);
        } else localStorage.removeItem(homeKey);
      } catch (_) {
        message.textContent = 'No se ha podido actualizar el domicilio en el navegador.';
        return;
      }
      home = address;
      homeInput.value = home;
      if (home) arrivalTime = arrivalInput.value;
      arrivalInput.value = arrivalTime;
      message.textContent = home ? 'Domicilio y hora de llegada guardados.' : 'Domicilio borrado.';
      render();
    }
    $('[data-home-form]').addEventListener('submit', (event) => {
      event.preventDefault();
      const address = homeInput.value.trim();
      if (address) setHome(address);
      else $('[data-home-message]').textContent = 'Escribe una dirección de salida.';
    });
    $('[data-action="clear-home"]').addEventListener('click', () => setHome(''));
    return () => ({ home, arrivalTime });
  }

  return { setupDirections };
})();
