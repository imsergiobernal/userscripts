const LaboraFilters = (() => {
  'use strict';

  const { search } = LaboraSearch;
  const { escape } = LaboraFormat;
  const { provinces, provinceForCity } = LaboraLocations;
  const { readJSON } = LaboraStorage;

  function populateLocations(cityOptions, entries, planned) {
    const comarcas = planned ? new Map(entries.map((item) => [item.city, item.province])) : null;
    const regions = planned ? [...new Set(comarcas.values())].filter(Boolean) : provinces;
    const cities = [...new Set(entries.map((o) => o.city).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    );
    for (const province of [...regions, 'Sin provincia identificada']) {
      const provinceCities = cities.filter(
        (name) =>
          ((planned ? comarcas.get(name) : provinceForCity(name)) || 'Sin provincia identificada') ===
          province,
      );
      if (!provinceCities.length) continue;
      const group = document.createElement('details');
      group.className = 'province-group';
      const summary = document.createElement('summary');
      const provinceLabel = document.createElement('label');
      const provinceInput = document.createElement('input');
      provinceInput.type = 'checkbox';
      provinceInput.dataset.filter = 'province';
      provinceInput.value = province;
      provinceLabel.append(provinceInput, document.createTextNode(province));
      summary.append(provinceLabel);
      group.append(summary);
      const cityList = document.createElement('div');
      cityList.className = 'province-cities';
      for (const name of provinceCities) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.dataset.filter = 'city';
        input.value = name;
        label.append(input, document.createTextNode(name));
        cityList.append(label);
      }
      group.append(cityList);
      cityOptions.append(group);
    }
  }

  function setupFilters(root, { profilesKey, planned }, entries, render) {
    const $ = (selector) => root.querySelector(selector);
    const stored = readJSON(profilesKey);
    let profiles = Array.isArray(stored) ? stored.filter((profile) => typeof profile?.name === 'string') : [];
    populateLocations($('[data-cities]'), entries, planned);
    const terms = [];
    function updateProfileOptions(selected = '') {
      const select = $('[data-profile]');
      select.replaceChildren(new Option('Selecciona un perfil', ''));
      for (const profile of profiles) select.add(new Option(profile.name, profile.name));
      select.value = selected;
    }
    function syncProvince(group) {
      const input = group.querySelector('[data-filter="province"]');
      const cities = [...group.querySelectorAll('[data-filter="city"]')];
      const selected = cities.filter((city) => city.checked).length;
      input.checked = selected === cities.length;
      input.indeterminate = selected > 0 && selected < cities.length;
    }
    function loadProfile(profile) {
      terms.splice(
        0,
        terms.length,
        ...(Array.isArray(profile.terms)
          ? profile.terms
              .filter(
                (term) =>
                  term && typeof term.value === 'string' && ['include', 'exclude'].includes(term.mode),
              )
              .map((term) => ({ value: term.value, mode: term.mode }))
          : []),
      );
      const selectedCities = new Set(Array.isArray(profile.cities) ? profile.cities : []);
      const selectedProvinces = new Set(Array.isArray(profile.provinces) ? profile.provinces : []);
      root.querySelectorAll('.province-group').forEach((group) => {
        const province = group.querySelector('[data-filter="province"]').value;
        group.querySelectorAll('[data-filter="city"]').forEach((input) => {
          input.checked = selectedProvinces.has(province) || selectedCities.has(input.value);
        });
        syncProvince(group);
      });
      const selectedViews = new Set(Array.isArray(profile.views) ? profile.views : ['active']);
      root.querySelectorAll('[data-filter="view"]').forEach((input) => {
        input.checked = selectedViews.has(input.value);
      });
      $('[data-filter="date"]').value = typeof profile.date === 'string' ? profile.date : '';
      const sortSelect = $('[data-filter="sort"]');
      sortSelect.value = profile.sort;
      if (sortSelect.selectedIndex < 0) sortSelect.selectedIndex = 0;
      $('[data-query]').value = '';
      $('[data-profile-name]').value = profile.name;
      $('[data-profile-message]').textContent = `Perfil «${profile.name}» aplicado.`;
      render();
    }
    function storeProfiles(nextProfiles) {
      try {
        localStorage.setItem(profilesKey, JSON.stringify(nextProfiles));
        profiles = nextProfiles;
        return true;
      } catch (_) {
        $('[data-profile-message]').textContent = 'No se han podido guardar los perfiles en el navegador.';
        return false;
      }
    }
    function saveProfile() {
      const name = $('[data-profile-name]').value.trim();
      if (!name) {
        $('[data-profile-message]').textContent = 'Escribe un nombre para el perfil.';
        $('[data-profile-name]').focus();
        return;
      }
      if ($('[data-query]').value.trim()) addTerm();
      const profile = {
        name,
        terms: terms.map((term) => ({ ...term })),
        ...readFilters(),
      };
      const next = profiles.filter((item) => item.name !== name).concat(profile);
      if (storeProfiles(next)) {
        updateProfileOptions(name);
        $('[data-profile-message]').textContent = `Perfil «${name}» guardado.`;
      }
    }
    function addTerm() {
      const input = $('[data-query]');
      const value = input.value.trim();
      if (!value) return;
      terms.push({ value, mode: $('[data-query-mode]').value });
      input.value = '';
      render();
      input.focus();
    }
    function readFilters() {
      const checked = (filter) =>
        [...root.querySelectorAll(`[data-filter="${filter}"]:checked`)].map((input) => input.value);
      return {
        cities: checked('city'),
        provinces: checked('province'),
        views: checked('view'),
        date: planned ? '' : $('[data-filter="date"]').value,
        sort: $('[data-filter="sort"]').value,
      };
    }

    function apply(state) {
      const filters = readFilters();
      const { cities: selectedCities, views } = filters;
      const locationCount = selectedCities.length;
      $('[data-city-summary]').textContent = locationCount ? `${locationCount} seleccionadas` : 'Todas';
      const viewSummary = $('[data-view-summary]');
      viewSummary.textContent =
        views.length === 1
          ? $('[data-filter="view"]:checked').parentElement.textContent.trim()
          : views.length
            ? views.length + ' seleccionadas'
            : 'Ninguna seleccionada';
      viewSummary.title = viewSummary.textContent;
      $('[data-terms]').innerHTML = terms
        .map(
          (term, index) =>
            `<span class="term">${term.mode === 'include' ? 'Incluir' : 'Excluir'}: ${escape(term.value)} <button type="button" data-action="remove-term" data-index="${index}" aria-label="Quitar ${escape(term.value)}">×</button></span>`,
        )
        .join('');
      return { filtered: search(state, filters, terms), views };
    }

    root.addEventListener('change', (e) => {
      if (e.target.matches('[data-profile]')) {
        const profile = profiles.find((item) => item.name === e.target.value);
        if (profile) loadProfile(profile);
        else {
          $('[data-profile-name]').value = '';
          $('[data-profile-message]').textContent = '';
        }
        return;
      }
      if (e.target.matches('[data-filter="province"]')) {
        const group = e.target.closest('.province-group');
        group.querySelectorAll('[data-filter="city"]').forEach((input) => {
          input.checked = e.target.checked;
        });
        e.target.indeterminate = false;
      } else if (e.target.matches('[data-filter="city"]')) {
        const group = e.target.closest('.province-group');
        syncProvince(group);
      }
      if (e.target.matches('[data-filter="view"]') && e.target.checked) {
        if (e.target.value === 'active') {
          root.querySelectorAll('[data-filter="view"]:checked').forEach((input) => {
            if (input.value !== 'active' && input.value !== 'dismissed') input.checked = false;
          });
        } else if (e.target.value !== 'dismissed') {
          $('[data-filter="view"][value="active"]').checked = false;
        }
      }
      if (e.target.matches('[data-filter]')) render();
    });
    document.addEventListener('click', (e) => {
      root.querySelectorAll('.filter-group > details[open]').forEach((menu) => {
        if (!menu.contains(e.target)) menu.open = false;
      });
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const menu = e.target.closest('.filter-group > details[open]');
        if (menu) {
          menu.open = false;
          menu.querySelector('summary').focus();
        }
      }
      if (e.key === 'Enter' && e.target.matches('[data-query]')) {
        e.preventDefault();
        addTerm();
      }
    });
    root.addEventListener('click', (e) => {
      const button = e.target.closest('button[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      if (action === 'view') {
        const view = button.getAttribute('aria-pressed') === 'true' ? 'active' : button.dataset.view;
        root.querySelectorAll('[data-filter="view"]').forEach((input) => {
          input.checked = input.value === view;
        });
        render();
        return;
      }
      if (action === 'load-profile') {
        const profile = profiles.find((item) => item.name === $('[data-profile]').value);
        if (profile) loadProfile(profile);
        else $('[data-profile-message]').textContent = 'Selecciona un perfil para aplicarlo.';
        return;
      }
      if (action === 'save-profile') {
        saveProfile();
        return;
      }

      if (action === 'delete-profile') {
        const name = $('[data-profile]').value;
        if (!name) {
          $('[data-profile-message]').textContent = 'Selecciona el perfil que quieras eliminar.';
          return;
        }
        if (storeProfiles(profiles.filter((profile) => profile.name !== name))) {
          updateProfileOptions();
          $('[data-profile-name]').value = '';
          $('[data-profile-message]').textContent = `Perfil «${name}» eliminado.`;
        }
        return;
      }
      if (action === 'add-term') {
        addTerm();
        return;
      }
      if (action === 'remove-term') {
        terms.splice(Number(button.dataset.index), 1);
        render();
        return;
      }
    });
    updateProfileOptions();
    return apply;
  }

  return { setupFilters };
})();
