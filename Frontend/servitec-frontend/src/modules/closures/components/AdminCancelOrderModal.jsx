import { useState, useEffect, useMemo } from 'react';
import { Ban, X, Info } from 'lucide-react';
import { closuresApi } from '../../../api/closuresApi';
import { extractApiError } from '../../../api/httpClient';
import { formatCurrencyCOP, formatQuantity } from '../../../shared/utils/formatters';
import AlertBanner from '../../../shared/components/AlertBanner';

export default function AdminCancelOrderModal({
  isOpen,
  onClose,
  order,
  budgets = [],
  onCancelled,
}) {
  const [justificacion, setJustificacion] = useState('');
  const [cantidadesMap, setCantidadesMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);

  const detallesAprobados = useMemo(() => {
    const lista = [];
    budgets
      .filter((b) => b.estado === 'APROBADO')
      .forEach((b) => {
        (b.detalles || []).forEach((d) => {
          lista.push({
            ...d,
            codigoPresupuesto: b.codigoPresupuesto,
          });
        });
      });
    return lista;
  }, [budgets]);

  useEffect(() => {
    if (isOpen) {
      setJustificacion('');
      setErrorInfo(null);
      const map = {};
      detallesAprobados.forEach((d) => {
        map[d.idDetalle] = String(d.cantidadUtilizada ?? 0);
      });
      setCantidadesMap(map);
    }
  }, [isOpen, detallesAprobados]);

  if (!isOpen || !order) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!justificacion.trim()) {
      setErrorInfo({
        message: 'Debes ingresar la justificación obligatoria de la cancelación.',
      });
      return;
    }

    const payloadCantidades = detallesAprobados.map((d) => ({
      idDetallePresupuesto: d.idDetalle,
      cantidadUtilizada: Number(cantidadesMap[d.idDetalle] ?? 0),
    }));

    setErrorInfo(null);
    setLoading(true);
    try {
      const liquidacion = await closuresApi.cancelarOrdenPausada(order.idOrden, {
        justificacion,
        cantidadesUtilizadas: payloadCantidades,
      });
      onCancelled(liquidacion);
      onClose();
    } catch (err) {
      setErrorInfo(
        extractApiError(
          err,
          'No fue posible cancelar la orden de servicio.'
        )
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-rose-700 text-white">
          <div className="flex items-center gap-2.5">
            <Ban className="w-5 h-5" />
            <div>
              <h3 className="text-sm font-bold">
                Cancelar Orden Pausada · {order.codigoOrden} (CV-16)
              </h3>
              <p className="text-[11px] text-rose-100">
                Genera liquidación económica informativa por el trabajo y elementos utilizados hasta la pausa
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-rose-200 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {errorInfo && (
            <AlertBanner
              type="error"
              message={errorInfo.message}
              fieldErrors={errorInfo.fieldErrors}
              onClose={() => setErrorInfo(null)}
            />
          )}

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-amber-900 text-xs">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              Al confirmar la cancelación administrativa (REQ-25 y RN-10): se detendrá el registro de tiempo, se descontarán del inventario solo las cantidades utilizadas de presupuestos aprobados, se liberarán las reservas sobrantes y se notificará al Cliente por correo con su liquidación económica informativa.
            </p>
          </div>

          {detallesAprobados.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-700 uppercase">
                Cantidades efectivamente utilizadas antes de la cancelación
              </p>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                      <th className="py-2 px-3">Elemento Aprobado</th>
                      <th className="py-2 px-3 text-center">Reservada</th>
                      <th className="py-2 px-3 text-center">Utilizada</th>
                      <th className="py-2 px-3 text-right">Precio Unitario</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {detallesAprobados.map((d) => (
                      <tr key={d.idDetalle}>
                        <td className="py-2 px-3 font-semibold text-servitec-navy">
                          {d.codigoRepuesto} — {d.nombreRepuesto}
                        </td>
                        <td className="py-2 px-3 text-center">
                          {formatQuantity(d.cantidadAutorizada)} {d.unidadMedida}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <input
                            type="number"
                            min="0"
                            max={d.cantidadAutorizada}
                            step="0.01"
                            value={cantidadesMap[d.idDetalle] ?? '0'}
                            onChange={(e) =>
                              setCantidadesMap((prev) => ({
                                ...prev,
                                [d.idDetalle]: e.target.value,
                              }))
                            }
                            className="w-20 px-2 py-1 rounded-lg border border-slate-300 text-center font-bold"
                          />
                        </td>
                        <td className="py-2 px-3 text-right">
                          {formatCurrencyCOP(d.precioUnitarioConservado)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Justificación obligatoria de la cancelación *
            </label>
            <textarea
              rows={3}
              required
              maxLength={800}
              value={justificacion}
              onChange={(e) => setJustificacion(e.target.value)}
              placeholder="Ej. El cliente rechazó el presupuesto complementario cuyos elementos fueron dictaminados como indispensables para continuar de forma segura..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
            >
              Volver
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading
                ? 'Cancelando y generando liquidación...'
                : 'Confirmar cancelación y generar liquidación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}