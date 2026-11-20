import { FileWarning, Clock, User, Info } from 'lucide-react';
import {
  formatCurrencyCOP,
  formatQuantity,
  formatDateTime,
} from '../../../shared/utils/formatters';

export default function SettlementReadOnlyView({ settlement }) {
  if (!settlement) return null;

  return (
    <div className="bg-white rounded-2xl border-2 border-rose-200 overflow-hidden shadow-2xs">
      <div className="px-5 py-4 bg-rose-800 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FileWarning className="w-5 h-5" />
          <div>
            <h3 className="text-sm font-bold">
              Liquidación Económica Informativa por Cancelación (CV-16)
            </h3>
            <p className="text-[11px] text-rose-200">
              Orden {settlement.codigoOrden} · Liquidación #{settlement.idLiquidacion}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5" />
          {formatDateTime(settlement.fechaHoraCancelacion)}
        </span>
      </div>

      <div className="p-5 space-y-5 text-xs">
        <div className="bg-rose-50/70 rounded-xl border border-rose-200 p-3.5 space-y-1">
          <p className="font-bold text-rose-900">
            Motivo registrado de la cancelación administrativa:
          </p>
          <p className="text-rose-800 leading-relaxed">
            {settlement.justificacionCancelacion}
          </p>
          <span className="block text-[11px] text-rose-700 pt-1">
            <User className="w-3.5 h-3.5 inline mr-1" />
            Administrador responsable: <b>{settlement.nombreAdministrador}</b>
          </span>
        </div>

        {/* Desglose de Tiempo Efectivo y Mano de Obra */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
            <span className="block text-[11px] text-slate-500">
              Tiempo efectivo trabajado
            </span>
            <span className="text-sm font-bold text-servitec-navy">
              {settlement.tiempoEfectivoFormateado} ({settlement.segundosEfectivos} s)
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
            <span className="block text-[11px] text-slate-500">
              Tarifa por hora aplicada
            </span>
            <span className="text-sm font-bold text-slate-800">
              {formatCurrencyCOP(settlement.tarifaHoraAplicada)}
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
            <span className="block text-[11px] text-slate-500">
              Valor mano de obra efectiva
            </span>
            <span className="text-sm font-bold text-servitec-navy">
              {formatCurrencyCOP(settlement.valorManoObra)}
            </span>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
            <span className="block text-[11px] text-slate-500">
              Valor repuestos utilizados
            </span>
            <span className="text-sm font-bold text-servitec-navy">
              {formatCurrencyCOP(settlement.valorRepuestosInsumos)}
            </span>
          </div>
        </div>

        {/* Tabla de elementos utilizados */}
        {settlement.elementosUtilizados &&
          settlement.elementosUtilizados.length > 0 && (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                    <th className="py-2 px-3">Concepto Autorizado</th>
                    <th className="py-2 px-3 text-center">Autorizada</th>
                    <th className="py-2 px-3 text-center">Utilizada</th>
                    <th className="py-2 px-3 text-center">Liberada</th>
                    <th className="py-2 px-3 text-right">Importe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {settlement.elementosUtilizados.map((item) => (
                    <tr key={item.idDetallePresupuesto}>
                      <td className="py-2 px-3 font-semibold text-servitec-navy">
                        {item.codigoRepuesto} — {item.nombreRepuesto}
                      </td>
                      <td className="py-2 px-3 text-center">
                        {formatQuantity(item.cantidadAutorizada)}
                      </td>
                      <td className="py-2 px-3 text-center font-bold">
                        {formatQuantity(item.cantidadUtilizada)}
                      </td>
                      <td className="py-2 px-3 text-center text-slate-500">
                        {formatQuantity(item.cantidadLiberadaNoUtilizada)}
                      </td>
                      <td className="py-2 px-3 text-right font-bold text-servitec-navy">
                        {formatCurrencyCOP(item.importeUtilizado)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        {/* Total calculado e indicación legal sin pagos */}
        <div className="rounded-xl bg-servitec-navy text-white p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-sky-300 font-semibold block">
              Total económico calculado en la liquidación
            </span>
            <span className="text-[11px] text-slate-300">
              Generada el {formatDateTime(settlement.fechaGeneracion)}
            </span>
          </div>
          <span className="text-xl font-bold">
            {formatCurrencyCOP(settlement.totalCalculado)}
          </span>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-2 text-[11px] text-slate-600">
          <Info className="w-4 h-4 text-servitec-primary shrink-0 mt-0.5" />
          <span>{settlement.notaInformativa}</span>
        </div>
      </div>
    </div>
  );
}