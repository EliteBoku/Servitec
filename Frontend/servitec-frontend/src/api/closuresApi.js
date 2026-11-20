import httpClient from './httpClient';

function unwrapApiData(response) {
  const body = response.data;
  if (body && typeof body === 'object') {
    if ('datos' in body) return body.datos;
    if ('data' in body) return body.data;
  }
  return body;
}

export const closuresApi = {
  /**
   * CV-08 / CV-16: PATCH /api/v1/orders/{idOrden}/closure/used-quantities
   * Permite al técnico actualizar el avance de cantidades utilizadas antes de una pausa o cierre.
   */
  async actualizarCantidadesUtilizadas(idOrden, cantidadesUtilizadas) {
    const response = await httpClient.patch(
      `/orders/${idOrden}/closure/used-quantities`,
      {
        cantidadesUtilizadas: cantidadesUtilizadas.map((item) => ({
          idDetallePresupuesto: Number(item.idDetallePresupuesto),
          cantidadUtilizada: Number(item.cantidadUtilizada),
        })),
      }
    );
    return unwrapApiData(response);
  },

  /**
   * CV-08: POST /api/v1/orders/{idOrden}/closure
   * Registra el cierre técnico definitivo y cambia la orden a FINALIZADO.
   */
  async cerrarServicioTecnico(
    idOrden,
    {
      pruebasFuncionamiento,
      recomendaciones,
      garantiaAlcance,
      garantiaVigencia,
      cantidadesUtilizadas,
    }
  ) {
    const response = await httpClient.post(`/orders/${idOrden}/closure`, {
      pruebasFuncionamiento: pruebasFuncionamiento.trim(),
      recomendaciones: recomendaciones.trim(),
      garantiaAlcance: garantiaAlcance.trim(),
      garantiaVigencia: garantiaVigencia.trim(),
      cantidadesUtilizadas: (cantidadesUtilizadas || []).map((item) => ({
        idDetallePresupuesto: Number(item.idDetallePresupuesto),
        cantidadUtilizada: Number(item.cantidadUtilizada),
      })),
    });
    return unwrapApiData(response);
  },

  /**
   * CV-08: GET /api/v1/orders/{idOrden}/closure
   */
  async consultarCierrePorOrden(idOrden) {
    try {
      const response = await httpClient.get(`/orders/${idOrden}/closure`);
      return unwrapApiData(response);
    } catch (err) {
      if (err.response?.status === 404) return null;
      throw err;
    }
  },

  /**
   * CV-16: POST /api/v1/orders/{idOrden}/cancellation
   * Cancela administrativamente una orden PAUSADA y genera su liquidación económica informativa.
   */
  async cancelarOrdenPausada(idOrden, { justificacion, cantidadesUtilizadas }) {
    const response = await httpClient.post(`/orders/${idOrden}/cancellation`, {
      justificacion: justificacion.trim(),
      cantidadesUtilizadas: (cantidadesUtilizadas || []).map((item) => ({
        idDetallePresupuesto: Number(item.idDetallePresupuesto),
        cantidadUtilizada: Number(item.cantidadUtilizada),
      })),
    });
    return unwrapApiData(response);
  },

  /**
   * CV-16: GET /api/v1/orders/{idOrden}/cancellation/settlement
   * Consulta la liquidación económica informativa de una orden cancelada administrativamente.
   */
  async consultarLiquidacionPorOrden(idOrden) {
    try {
      const response = await httpClient.get(
        `/orders/${idOrden}/cancellation/settlement`
      );
      return unwrapApiData(response);
    } catch (err) {
      if (err.response?.status === 404) return null;
      throw err;
    }
  },
};