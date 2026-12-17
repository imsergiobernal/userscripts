# Userscripts para Punt Labora

Dos scripts independientes para consultar las ofertas de empleo y los cursos de [Punt Labora](https://puntlabora.gva.es/). Permiten filtrar resultados, guardar perfiles de búsqueda, marcar favoritos, deshacer descartes y consultar detalles en un panel lateral.

## Ejemplos de ofertas de empleo

**Listado con filtros**

![Listado de ofertas de empleo con los filtros de búsqueda](docs/examples/ofertas-listado.jpg)

**Detalle de una oferta**

![Detalle de una oferta en el panel lateral, junto al listado](docs/examples/ofertas-detalle.jpg)

**Ajustes de Google Maps**

El formulario muestra un domicilio y una hora de llegada ficticios.

![Ajustes de Google Maps con datos de ejemplo](docs/examples/ofertas-ajustes-maps.jpg)

**Menú Mapa de una oferta**

![Menú Mapa con enlaces de desplazamiento y alquiler para Paterna](docs/examples/ofertas-menu-mapa.jpg)

## Instalación

Con Tampermonkey instalado en el navegador, abre el enlace que te interese y confirma la instalación.

- [Ofertas de empleo](https://raw.githubusercontent.com/imsergiobernal/userscripts/main/labora/jobs.user.js)
- [Formación, con inscripción abierta y cursos planificados](https://raw.githubusercontent.com/imsergiobernal/userscripts/main/labora/training.user.js)

Cada proyecto tiene un único archivo `.user.js`. Las rutas de `@require` y `@resource` son relativas a su URL de instalación. Desde los enlaces anteriores, Tampermonkey carga los archivos de GitHub. Si abres el mismo script desde el disco, utiliza los archivos locales.

El permiso `GM_getResourceText` permite leer la plantilla, los estilos y el catálogo de municipios. El script usa `unsafeWindow` para acceder al jQuery de Punt Labora cuando DataTables ha dividido los resultados en páginas.

Haz una búsqueda en Punt Labora para activar la interfaz. El botón **Ver página original** recupera el formulario de Labora. Recarga la página para volver a la interfaz del script.

## Alcance y privacidad

Los scripts leen los resultados que la página ya ha cargado. La indicación «No disponible en esta búsqueda» significa que un resultado anterior está ausente de la lista actual. No confirma que haya caducado.

El historial, los enlaces de detalle, los favoritos, las visitas, los descartes y los perfiles se guardan en el almacenamiento local de Punt Labora en el navegador. Ofertas, cursos abiertos y cursos planificados mantienen historiales independientes. Ambos scripts comparten el domicilio y la hora de llegada opcionales. Otros scripts del mismo origen pueden acceder a estos datos.

Si guardas tu domicilio, aparece en los enlaces de «Cómo llegar» y se envía a Google Maps al abrirlos. Puedes eliminarlo con **Borrar domicilio**. Para eliminar el resto de datos puedes borrar el almacenamiento de Punt Labora desde el navegador, lo que también puede afectar a las preferencias del sitio.

Los enlaces de desplazamiento y alquiler llevan a servicios externos. En Idealista y Habitaclia, el script intenta abrir la vista de mapa únicamente cuando el enlace lleva su marcador de origen.

## Desarrollo local sin compilación

Tampermonkey puede leer archivos locales en Chrome y Edge. Activa **Permitir acceso a URLs de archivo** en los detalles de la extensión. Consulta las instrucciones de Tampermonkey sobre [acceso local](https://www.tampermonkey.net/faq.php?locale=en&q=Q204) y [editores externos](https://www.tampermonkey.net/faq.php?locale=en&q=Q402).

1. Conserva la carpeta [labora](labora) completa con sus subcarpetas `shared/` y `assets/`.
2. Abre en la barra de direcciones del navegador la URL local de [jobs.user.js](labora/jobs.user.js) o [training.user.js](labora/training.user.js). Por ejemplo, `file:///C:/proyectos/userscripts/labora/jobs.user.js`. Confirma la instalación en Tampermonkey.
3. Edita los módulos o recursos de `labora/`, guarda y recarga la página de resultados. Si cambias la cabecera o un recurso queda en caché, vuelve a abrir la URL local para actualizar la instalación.

Si faltan dependencias, comprueba que la URL de actualización en los ajustes del script apunta al archivo local. Pegar el código en el editor de Tampermonkey puede dejar al script [sin una URL base para resolver las rutas relativas](https://github.com/Tampermonkey/tampermonkey/issues/2098#issuecomment-2178859700).

### Organización

- [jobs.js](labora/jobs.js) y [training.js](labora/training.js) interpretan las tablas de Labora y configuran cada vista.
- [shared](labora/shared) contiene los módulos de interfaz, almacenamiento, búsqueda, filtros y navegación. Cada módulo declara sus dependencias al principio. El orden de los `@require` permite que estén disponibles al ejecutar el siguiente archivo.
- [assets](labora/assets) contiene los iconos, las etiquetas, la plantilla HTML, los estilos CSS y el catálogo de municipios.

Para publicar una actualización, incrementa `@version` en cada `.user.js` afectado e incluye los módulos y recursos correspondientes en la rama `main`. Si cambia un módulo compartido, actualiza las dos versiones.

## Datos geográficos

El [catálogo de municipios](labora/assets/municipalities.json) recoge 542 municipios de Alicante, Castellón y Valencia. Los nombres proceden de [frontid/ComunidadesProvinciasPoblaciones](https://github.com/frontid/ComunidadesProvinciasPoblaciones). Las coordenadas aproximadas se han adaptado de [GeoNames](https://www.geonames.org/) bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cada par contiene la latitud seguida de la longitud.
