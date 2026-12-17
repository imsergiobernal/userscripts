// ==UserScript==
// @name         Punt Labora - Formación
// @namespace    local.puntlabora.ui
// @version      0.4.0
// @description  Búsqueda, favoritos, descartes y detalle lateral para los cursos cargados.
// @match        https://puntlabora.gva.es/ofsrvfor/consultar/busqueda*
// @match        https://www.idealista.com/alquiler-viviendas/*
// @match        https://www.habitaclia.com/alquiler-*.htm*
// @noframes
// @run-at       document-idle
// @grant        GM_getResourceText
// @grant        unsafeWindow
// @require      ./assets/icons.js
// @require      ./assets/labels.js
// @require      ./shared/format.js
// @require      ./shared/storage.js
// @require      ./shared/locations.js
// @require      ./shared/search.js
// @require      ./shared/filters.js
// @require      ./shared/layout.js
// @require      ./shared/preferences.js
// @require      ./shared/toasts.js
// @require      ./shared/results.js
// @require      ./shared/app.js
// @require      ./shared/start.js
// @require      ./training.js
// @resource     styles ./assets/styles.css
// @resource     layout ./assets/layout.html
// @resource     municipalities ./assets/municipalities.json
// ==/UserScript==

LaboraStart.start(LaboraTraining);
