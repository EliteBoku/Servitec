import { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  PackageCheck,
  Lock,
  Save,
} from 'lucide-react';
import { closuresApi } from '../../../api/closuresApi';
import { extractApiError } from '../../../api/httpClient';
import { formatCurrencyCOP, formatQuantity } from '../../../shared/utils/formatters';
import AlertBanner from '../../../shared/components/AlertBanner';
import ConfirmModal from '../../../shared/components/ConfirmModal';

export default function TechServiceClosureForm({
  order,
  budgets = [],
  onClosureCompleted,
}) {
  const [pruebasFuncionamiento, setPruebasFuncionamiento] = useState('');
  const [recomendaciones, setRecomendaciones] = useState('');
  const [garantiaAlcance, setGarantiaAlcance] = useState('');
  const [garantiaVigencia, setGarantiaVigencia] = useState('90 días');
  const [cantidadesMap, setCantidadesMap] = useState({});

  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [savingPartial, setSavingPartial] = useState(false);
  const [errorInfo, setErrorInfo] = useState(null);
  const [partialMessage, setPartialMessage] = useState(null);

  // Consolidar todos los detalles de presupuestos APROBADOS (Original + Complementarios)
  const detallesAprobados = useMemo(() => {
    const lista = [];
    budgets
      .filter((b) => b.estado === 'APROBADO')
      .forEach((b) => {
        (b.detalles || []).forEach((d) => {
          lista.push({
            ...d,
            codigoPresupuesto: b.codigoPresupuesto,
            tipoPresupuesto: b.tipoPresupuesto,
          });
        });
      });
    return lista;
  }, [budgets]);

  useEffect(() => {
    const inicial = {};
    detallesAprobados.forEach((d) => {
      const usadoPrevio = Number(d.cantidadUtilizada || 0);
      const autorizada = Number(d.cantidadAutorizada || 0);
      inicial[d.idDetalle] = String(usadoPrevio > 0 ? usadoPrevio : autorizada);
    });
    setCantidadesMap(inicial);
  }, [detallesAprobados]);

  const tieneComplementarioPendiente = useMemo(() => {
    return budgets.some(
      (b) =>
        b.tipoPresupuesto === 'COMPLEMENTARIO' &&
        b.estado === 'PENDIENTE_APROBACION'
    );
  }, [budgets]);

  const handleCantidadChange = (idDetalle, valor) => {
    setCantidadesMap((prev) => ({
      ...prev,
      [idDetalle]: valor,
    }));
  };

  const construirPayloadCantidades = () => {
    return detallesAprobados.map((d) => ({
      idDetallePresupuesto: d.idDetalle,
      cantidadUtilizada: Number(cantidadesMap[d.idDetalle] ?? 0),
    }));
  };

  const validarCantidades = () => {
    for (const d of detallesAprobados) {
      const val = Number(cantidadesMap[d.idDetalle]);
      const max = Number(d.cantidadAutorizada);
      if (isNaN(val) || val < 0) {
        return `La cantidad utilizada para "${d.nombreRepuesto}" no puede ser negativa.`;
      }
      if (val > max) {
        return `La cantidad utilizada (${formatQuantity(
          val
        )}) de "${d.nombreRepuesto}" no puede superar la cantidad aprobada y reservada (${formatQuantity(
          max
        )}).`;
      }
    }
    return null;
  };

  const handleGuardarAvanceCantidades = async () => {
    const errorCant = validarCantidades();
    if (errorCant) {
      setErrorInfo({ message: errorCant });
      return;
    }

    setErrorInfo(null);
    setPartialMessage(null);
    setSavingPartial(true);
    try {
      await closuresApi.actualizarCantidadesUtilizadas(
        order.idOrden,
        construirPayloadCantidades()
      );
      setPartialMessage(
        'Cantidades utilizadas guardadas correctamente en el expediente de la orden.'
      );
    } catch (err) {
      setErrorInfo(
        extractApiError(
          err,
          'No fue posible actualizar las cantidades utilizadas.'
        )
      );
    } finally {
      setSavingPartial(false);
    }
  };

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    setErrorInfo(null);

    if (tieneComplementarioPendiente) {
      setErrorInfo({
        message:
          'No es posible finalizar la orden mientras exista un presupuesto complementario pendiente de decisión del Cliente (RN-08).',
      });
      return;
    }

    const errorCant = validarCantidades();
    if (errorCant) {
      setErrorInfo({ message: errorCant });
      return;
    }

    if (
      !pruebasFuncionamiento.trim() ||
      !recomendaciones.trim() ||
      !garantiaAlcance.trim() ||
      !garantiaVigencia.trim()
    ) {
      setErrorInfo({
        message:
          'Debes diligenciar las pruebas de funcionamiento, recomendaciones y condiciones de garantía (alcance y vigencia).',
      });
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmClosure = async () => {
    setLoading(true);
    setErrorInfo(null);
    try {
      const resultado = await closuresApi.cerrarServicioTecnico(order.idOrden, {
        pruebasFuncionamiento,
        recomendaciones,
        garantiaAlcance,
        garantiaVigencia,
        cantidadesUtilizadas: construirPayloadCantidades(),
      });
      setIsConfirmOpen(false);
      onClosureCompleted(resultado);
    } catch (err) {
      setErrorInfo(
        extractApiError(err, 'No fue posible registrar el cierre técnico.')
      );
      setIsConfirmOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
      <div className="px-5 py-4 bg-servitec-navy text-white flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-sm font-bold">
            Cierre Técnico del Servicio y Garantía (CV-08)
          </h3>
          <p className="text-[11px] text-sky-300">
            Registra el uso real de repuestos aprobados, pruebas de funcionamiento, recomendaciones y garantía
          </p>
        </div>
      </div>

      <form onSubmit={handleOpenConfirm} className="p-5 space-y-5">
        {errorInfo && (
          <AlertBanner
            type="error"
            message={errorInfo.message}
            fieldErrors={errorInfo.fieldErrors}
            onClose={() => setErrorInfo(null)}
          />
        )}

        {partialMessage && (
          <AlertBanner
            type="success"
            message={partialMessage}
            onClose={() => setPartialMessage(null)}
          />
        )}

        {tieneComplementarioPendiente && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2.5 text-rose-900 text-xs">
            <Lock className="w-4 h-4 text-rose-600 shrink-0" />
            <span>
              <b>Cierre técnico bloqueado (REQ-17 / RN-08):</b> Existe un presupuesto complementario pendiente de decisión del Cliente.
            </span>
          </div>
        )}

        {/* 1. Tabla de Uso Efectivo de Repuestos e Insumos Aprobados */}
        {detallesAprobados.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-servitec-navy uppercase tracking-wider flex items-center gap-1.5">
                <PackageCheck className="w-4 h-4 text-servitec-primary" />
                <span>
                  1. Cantidades efectivamente utilizadas vs reservadas (RN-14)
                </span>
              </p>

              <button
                type="button"
                disabled={savingPartial}
                onClick={handleGuardarAvanceCantidades}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-servitec-primary text-servitec-primary hover:bg-sky-50 text-[11px] font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>
                  {savingPartial
                    ? 'Guardando avance...'
                    : 'Guardar avance de cantidades'}
                </span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                    <th className="py-2.5 px-3">Repuesto / Insumo Aprobado</th>
                    <th className="py-2.5 px-3 text-center">Reservada</th>
                    <th className="py-2.5 px-3 text-center">Utilizada Real *</th>
                    <th className="py-2.5 px-3 text-center">Se Libera</th>
                    <th className="py-2.5 px-3 text-right">Importe Utilizado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {detallesAprobados.map((det) => {
                    const autorizada = Number(det.cantidadAutorizada);
                    const usada = Number(cantidadesMap[det.idDetalle] || 0);
                    const liberada = Math.max(0, autorizada - usada);
                    const importe = Math.round(
                      Number(det.precioUnitarioConservado) * usada
                    );

                    return (
                      <tr key={det.idDetalle}>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-[11px] font-bold text-servitec-primary block">
                            {det.codigoRepuesto} · {det.codigoPresupuesto}
                          </span>
                          <span className="font-bold text-servitec-navy">
                            {det.nombreRepuesto}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 text-center font-semibold text-slate-700">
                          {formatQuantity(autorizada)} {det.unidadMedida}
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <input
                            type="number"
                            required
                            min="0"
                            max={autorizada}
                            step="0.01"
                            value={cantidadesMap[det.idDetalle] ?? ''}
                            onChange={(e) =>
                              handleCantidadChange(det.idDetalle, e.target.value)
                            }
                            className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 text-center font-bold text-servitec-navy focus:outline-none focus:ring-2 focus:ring-servitec-primary"
                          />
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              liberada > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'text-slate-400'
                            }`}
                          >
                            {formatQuantity(liberada)}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 text-right font-bold text-servitec-navy whitespace-nowrap">
                          {formatCurrencyCOP(importe)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. Pruebas de funcionamiento y Recomendaciones */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              2. Pruebas de funcionamiento realizadas *
            </label>
            <textarea
              rows={4}
              required
              value={pruebasFuncionamiento}
              onChange={(e) => setPruebasFuncionamiento(e.target.value)}
              placeholder="Describe las pruebas finales ejecutadas en el equipo (temperatura, amperaje, ciclos completos)..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-servitec-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              3. Recomendaciones de uso y cuidado para el Cliente *
            </label>
            <textarea
              rows={4}
              required
              value={recomendaciones}
              onChange={(e) => setRecomendaciones(e.target.value)}
              placeholder="Indica cuidados preventivos, tiempos de limpieza y recomendaciones técnicas..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-servitec-primary"
            />
          </div>
        </div>

        {/* 3. Condiciones de Garantía (Sección 11.2 del SRS) */}
        <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
          <p className="text-xs font-bold text-servitec-navy uppercase tracking-wider flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-servitec-primary" />
            <span>4. Condiciones de Garantía del Servicio</span>
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alcance de la garantía *
              </label>
              <input
                type="text"
                required
                value={garantiaAlcance}
                onChange={(e) => setGarantiaAlcance(e.target.value)}
                placeholder="Ej. Cubre la mano de obra y los repuestos instalados frente a defectos de operación."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-servitec-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Vigencia de la garantía *
              </label>
              <input
                type="text"
                required
                maxLength={100}
                value={garantiaVigencia}
                onChange={(e) => setGarantiaVigencia(e.target.value)}
                placeholder="Ej. 90 días"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-servitec-primary"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={tieneComplementarioPendiente || loading}
          className="w-full min-h-[48px] py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Finalizar Servicio y Registrar Cierre Técnico</span>
        </button>
      </form>

      <ConfirmModal
        isOpen={isConfirmOpen}
        title={`Finalizar Servicio · ${order.codigoOrden}`}
        message="¿Confirmas finalizar el servicio técnico? Al confirmar se detendrá definitivamente el registro de tiempo, se descontarán del inventario físico solo las cantidades utilizadas, se liberarán las unidades reservadas no utilizadas y la orden quedará en estado Finalizado (modo solo lectura conforme a RN-04)."
        confirmText="Sí, finalizar servicio"
        variant="success"
        loading={loading}
        onConfirm={handleConfirmClosure}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </div>
  );
}