const LaboraLocations = (() => {
  'use strict';

  const municipalities =
    location.hostname === 'puntlabora.gva.es' ? JSON.parse(GM_getResourceText('municipalities')) : {};
  const { normalize, escape } = LaboraFormat;

  /*!
   * Municipios de Alicante, Castellón y Valencia de frontid/ComunidadesProvinciasPoblaciones.
   * Coordenadas aproximadas adaptadas de GeoNames (https://www.geonames.org/).
   * CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).
   */
  const provinces = Object.keys(municipalities);
  const municipalityKey = (value) =>
    normalize(value)
      .replace(/[,.'’`-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(la|el|los|las|l)\s+/, '')
      .replace(/\s+(la|el|los|las|l)$/, '');
  const municipalityProvinces = new Map();
  const municipalityNames = new Map();
  for (const [province, names] of Object.entries(municipalities)) {
    for (const name of Object.keys(names)) {
      for (const alias of name.split('/')) {
        const key = municipalityKey(alias);
        municipalityNames.set(key, name);
        const previous = municipalityProvinces.get(key);
        municipalityProvinces.set(key, previous && previous !== province ? 'ambiguous' : province);
      }
    }
  }
  function provinceForCity(city) {
    const matches = new Set(
      city
        .split('/')
        .map((name) => municipalityProvinces.get(municipalityKey(name)))
        .filter(Boolean),
    );
    return matches.size === 1 && !matches.has('ambiguous') ? [...matches][0] : '';
  }
  function cityLinks(
    { city, province = provinceForCity(city) },
    { home, arrivalTime, arrival, mapHash, planned },
  ) {
    if (!city.trim()) return '';
    const area = !planned ? city : `la comarca de ${city}`;
    const name =
      !planned && province ? municipalityNames.get(municipalityKey(city.split('/')[0])) || city : city;
    const slug = (value) =>
      normalize(value)
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const names = name.split('/').map((part) => slug(part.replace(/^(.+),\s*(.+)$/, '$2 $1')));
    const destination = [
      !planned && province ? name.split('/')[0].replace(/^(.+),\s*(.+)$/, '$2 $1') : city,
      province,
      'España',
    ]
      .filter(Boolean)
      .join(', ');
    // En el formato compartido de Maps, !6e1 indica «Llegar antes de».
    const route = `https://www.google.com/maps/dir/${encodeURIComponent(home)}/${encodeURIComponent(destination)}/data=!4m7!4m6!1m0!1m0!2m3!6e1!7e2!8j${arrival}`;
    const directions = home
      ? `<a class="directions" href="${escape(route)}" target="_blank" rel="noopener noreferrer" title="Llegar el próximo lunes antes de las ${arrivalTime}" aria-label="Cómo llegar a ${escape(area)} el próximo lunes antes de las ${arrivalTime} en Google Maps">Cómo llegar${!planned ? '' : ' a la comarca'} ↗</a>`
      : '';
    if (planned) return directions;
    const town = names[0];
    if (!town) return directions;
    const fotocasa = town === 'valencia' ? 'valencia-capital' : [...new Set(names)].join('-');
    const idealista = province && town !== slug(province) ? town + '-' + slug(province) : town;
    const habitaclia = town.replaceAll('-', '_');
    const coordinates = municipalities[province]?.[name];
    const travelTime = Array.isArray(coordinates)
      ? `<a class="travel-time" target="_blank" rel="noopener noreferrer" href="https://app.traveltime.com/?o=${coordinates.join(',')},45,dr&amp;method=h3">TravelTime · 45 min en coche desde ${escape(city)} ↗</a>`
      : '<a class="travel-time" target="_blank" rel="noopener noreferrer" href="https://app.traveltime.com/">TravelTime · Elegir ubicación ↗</a>';
    return `${directions}<details class="housing">
      <summary title="Ver desplazamientos y alquileres en ${escape(city)}">Mapa</summary>
      ${travelTime}
      <div class="actions">
        <span>Alquiler</span>
        <a target="_blank" rel="noopener noreferrer" href="https://www.fotocasa.es/es/alquiler/viviendas/${fotocasa}/todas-las-zonas/m">Fotocasa ↗</a>
        <a target="_blank" rel="noopener noreferrer" href="https://www.idealista.com/alquiler-viviendas/${idealista}/${mapHash}">Idealista ↗</a>
        <a target="_blank" rel="noopener noreferrer" href="https://www.habitaclia.com/alquiler-${habitaclia}.htm${mapHash}">Habitaclia ↗</a>
      </div>
    </details>`;
  }

  return { provinces, provinceForCity, cityLinks };
})();
