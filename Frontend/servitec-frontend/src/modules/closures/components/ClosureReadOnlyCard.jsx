import { CheckCircle2, ShieldCheck, Clock, User } from 'lucide-react';
import {
  formatCurrencyCOP,
  formatQuantity,
  formatDateTime,
} from '../../../shared/utils/formatters';

export default function ClosureReadOnlyCard({ closure }) {
  if (!closure) return null;

  return (
    <div className="bg-white rounded-2xl border border-emerald-200 overflow-hidden shadow-2xs">
      <div className="px-5 py-4 bg-emerald-700 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5" />
          <div>
            <h3 className="text-sm font-bold">
              Cierre Técnico Registrado · Servicio Finalizado (Solo Lectura)
            </h3>
            <p className="text-[11px] text-emerald-100">
              Vigencia de garantía: {closure.garantiaVigencia}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5" />
          {formatDateTime(closure.fechaCierre)}
        </span>
      </div>

      <div className="p-5 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-servitec-navy uppercase mb-1">
              Pruebas de funcionamiento
            </p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {closure.pruebasFuncionamiento}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-servitec-navy uppercase mb-1">
              Recomendaciones entregadas al Cliente
            </p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {closure.recomendaciones}
            </p>
          </div>
        </div>

        <div className="bg-emerald-50/70 rounded-xl border border-emerald-200 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-emerald-900 block">
                Alcance de la garantía: {closure.garantiaAlcance}
              </span>
              <span className="text-emerald-800">
                Vigencia: <b>{closure.garantiaVigencia}</b>
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[11px] text-emerald-800">
              Valor total calculado del servicio
            </span>
            <span className="text-base font-bold text-servitec-navy">
              {formatCurrencyCOP(closure.valorTotalCalculado)}
            </span>
          </div>
        </div>

        {closure.elementosAutorizados && closure.elementosAutorizados.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                  <th className="py-2 px-3">Elemento</th>
                  <th className="py-2 px-3 text-center">Autorizada</th>
                  <th className="py-2 px-3 text-center">Utilizada</th>
                  <th className="py-2 px-3 text-center">Liberada</th>
                  <th className="py-2 px-3 text-right">Importe Cobrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {closure.elementosAutorizados.map((item) => (
                  <tr key={item.idDetallePresupuesto}>
                    <td className="py-2 px-3 font-semibold text-servitec-navy">
                      {item.codigoRepuesto} — {item.nombreRepuesto}
                    </td>
                    <td className="py-2 px-3 text-center">
                      {formatQuantity(item.cantidadAutorizada)}
                    </td>
                    <td className="py-2 px-3 text-center font-bold text-emerald-700">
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

        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-servitec-primary" />
            Cerrado por: <b>{closure.nombreTecnico}</b>
          </span>
          <span>
            Tiempo efectivo: <b>{closure.tiempoEfectivoFormateado}</b>
          </span>
        </div>
      </div>
    </div>
  );
}