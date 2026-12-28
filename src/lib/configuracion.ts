/**
 * Teléfono de ayuda de la directiva, por ejemplo "0000 0000".
 * Falta que la directiva lo confirme (docs/producto.md). Mientras sea null,
 * la aplicación lo dice en vez de mostrar un número inventado.
 */
export const telefonoAyuda: string | null = null;

/**
 * Centro del mapa, por ejemplo { lat: 13.7, lng: -89.4, zoom: 17 }.
 * Falta que el equipo lo confirme en el recorrido (docs/producto.md). Mientras sea
 * null, el mapa se acomoda a los lugares publicados o muestra todo el país.
 */
export const centroMapa: { lat: number; lng: number; zoom: number } | null = null;

/**
 * Mosaicos de OpenStreetMap: gratuitos y sin garantía de servicio. Piden atribución
 * visible y prohíben descargarlos por adelantado o para usarlos sin conexión.
 * https://operations.osmfoundation.org/policies/tiles/
 */
export const mosaicos = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  atribucion: '© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>',
  zoomMaximo: 19,
};

/**
 * Día en que la directiva aprobó el aviso de privacidad (/privacidad), por ejemplo "2027-02-20".
 * Mientras sea null, la página dice que es un borrador.
 */
export const privacidadAprobadaEl: string | null = null;
