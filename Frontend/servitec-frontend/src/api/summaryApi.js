import httpClient from './httpClient';

function unwrapApiData(response) {
  const body = response.data;
  if (body && typeof body === 'object') {
    if ('datos' in body) return body.datos;
    if ('data' in body) return body.data;
  }
  return body;
}

export const summaryApi = {
  /**
   * CV-09: GET /api/v1/orders/{idOrden}/summary
   * Obtiene el Resumen Final de Servicio de solo lectura (exclusivo para el Cliente propietario de una orden FINALIZADO).
   */
  async consultarResumenServicioCliente(idOrden) {
    const response = await httpClient.get(`/orders/${idOrden}/summary`);
    return unwrapApiData(response);
  },
};