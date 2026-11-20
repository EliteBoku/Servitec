import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileCheck2,
  Wrench,
  MapPin,
  UserCheck,
  Clock,
  ShieldCheck,
  Info,
  Printer,
} from 'lucide-react';
import { summaryApi } from '../../../api/summaryApi';
import { extractApiError } from '../../../api/httpClient';
import {
  formatCurrencyCOP,
  formatQuantity,
  formatDateTime,
} from '../../../shared/utils/formatters';
import StatusBadge from '../../../shared/components/StatusBadge';
import AlertBanner from '../../../shared/components/AlertBanner';
import DiagnosticReadOnlyCard from '../../diagnostics/components/DiagnosticReadOnlyCard';
import ClientBudgetDecisionCard from '../../budgets/components/ClientBudgetDecisionCard';

export default function ClientServiceSummaryPage() {
  const params = useParams();
  const navigate = useNavigate();

  const rawOrderId = params.idOrden ?? params.id;
  const idOrden =
    rawOrderId && rawOrderId !== 'undefined' && !isNaN(Number(rawOrderId))
      ? Number(rawOrderId)
      : null;

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorInfo, setErrorInfo] = useState(null);

  useEffect(() => {
    if (!idOrden) {
      navigate('/cliente/ordenes', { replace: true });
      return;
    }

    setLoading(true);
    setErrorInfo(null);
    summaryApi
      .consultarResumenServicioCliente(idOrden)
      .then((data) => setSummary(data))
      .catch((err) =>
        setErrorInfo(
          extractApiError(
            err,
            'No fue posible cargar el Resumen Final del Servicio.'
          )
        )
      )
      .finally(() => setLoading(false));
  }, [idOrden, navigate]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
        Generando Resumen Consolidado del Servicio...
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="space-y-4">
        <AlertBanner
          type="error"
          message={
            errorInfo?.message ||
            'El Resumen del Servicio solo está disponible para órdenes finalizadas.'
          }
        />
        <button
          type="button"
          onClick={() => navigate(`/cliente/ordenes/${idOrden || ''}`)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-servitec-navy text-white text-xs font-semibold cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al seguimiento de la orden</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <button
          type="button"
          onClick={() => navigate(`/cliente/ordenes/${summary.idOrden}`)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la orden {summary.codigoOrden}</span>
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-servitec-navy text-white text-xs font-semibold hover:bg-servitec-navy-light cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Imprimir resumen</span>
        </button>
      </div>

      {/* 1. Encabezado Institucional del Resumen de Servicio (Solo Lectura RN-04) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-6 py-5 bg-servitec-navy text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-servitec-primary flex items-center justify-center">
              <FileCheck2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                Documento de Solo Lectura (CV-09 · REQ-18 · RN-04)
              </span>
              <h2 className="text-lg font-bold">
                Resumen Final del Servicio · {summary.codigoOrden}
              </h2>
            </div>
          </div>

          <StatusBadge status={summary.estadoOperativo} />
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 rounded-xl p-4 text-xs">
            <div>
              <span className="block text-[11px] text-slate-500">Cliente titular</span>
              <span className="font-bold text-servitec-navy">
                {summary.nombreCliente}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">
                Categoría del equipo
              </span>
              <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                <Wrench className="w-3.5 h-3.5 text-servitec-primary" />
                {summary.nombreCategoria}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">
                Técnico responsable
              </span>
              <span className="font-bold text-slate-800 inline-flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-servitec-primary" />
                {summary.nombreTecnicoResponsable}
              </span>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500">
                Fecha de finalización
              </span>
              <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {formatDateTime(summary.fechaFinalizacion)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
              <span className="font-bold text-slate-700 uppercase block mb-1">
                Problema reportado inicialmente
              </span>
              <p className="text-slate-800 leading-relaxed">
                {summary.problemaReportado}
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-servitec-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-700 uppercase block mb-1">
                  Dirección donde se prestó el servicio
                </span>
                <p className="text-slate-800">{summary.direccionServicio}</p>
                <span className="block text-[11px] text-slate-400 mt-1">
                  Solicitado el: {formatDateTime(summary.fechaSolicitud)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Diagnóstico Técnico Inicial */}
      {summary.diagnosticoInicial && (
        <DiagnosticReadOnlyCard diagnostic={summary.diagnosticoInicial} />
      )}

      {/* 3. Desglose Económico Consolidado: Tiempos y Repuestos Efectivamente Utilizados */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200">
          <h3 className="text-sm font-bold text-servitec-navy">
            Liquidación de Tiempo Efectivo y Repuestos Utilizados
          </h3>
          <p className="text-[11px] text-slate-500">
            Solo se incluyen en el valor económico las cantidades efectivamente utilizadas de presupuestos aprobados (RN-14)
          </p>
        </div>

        <div className="p-5 space-y-5 text-xs">
          {/* Comparativa de Tiempo Estimado vs Tiempo Efectivo */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <span className="block text-[11px] text-slate-500">
                Horas estimadas (Presupuesto)
              </span>
              <span className="text-sm font-bold text-slate-800">
                {formatQuantity(summary.horasEstimadas)} h
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <span className="block text-[11px] text-slate-500">
                Tiempo efectivo real
              </span>
              <span className="text-sm font-bold text-servitec-primary">
                {formatQuantity(summary.horasEfectivas)} h (
                {summary.tiempoEfectivoFormateado})
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3">
              <span className="block text-[11px] text-slate-500">
                Tarifa por hora aprobada
              </span>
              <span className="text-sm font-bold text-slate-800">
                {formatCurrencyCOP(summary.tarifaHoraAprobada)}
              </span>
            </div>

            <div className="bg-sky-50 rounded-xl border border-sky-200 p-3">
              <span className="block text-[11px] text-sky-800 font-medium">
                Valor final mano de obra
              </span>
              <span className="text-sm font-bold text-servitec-navy">
                {formatCurrencyCOP(summary.valorManoObraCalculado)}
              </span>
            </div>
          </div>

          {/* Tabla de repuestos e insumos efectivamente utilizados */}
          <div>
            <p className="font-bold text-slate-700 uppercase tracking-wider mb-2">
              Repuestos e insumos aprobados y efectivamente utilizados
            </p>
            {!summary.repuestosEInsumosEfectivamenteUtilizados ||
            summary.repuestosEInsumosEfectivamenteUtilizados.length === 0 ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-slate-500">
                No se consumieron repuestos ni insumos físicos durante la ejecución.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase">
                      <th className="py-2.5 px-3">Concepto</th>
                      <th className="py-2.5 px-3 text-center">Origen</th>
                      <th className="py-2.5 px-3 text-center">Cant. Utilizada</th>
                      <th className="py-2.5 px-3 text-right">Precio Unitario</th>
                      <th className="py-2.5 px-3 text-right">Importe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {summary.repuestosEInsumosEfectivamenteUtilizados.map(
                      (item) => (
                        <tr key={item.idDetallePresupuesto}>
                          <td className="py-2.5 px-3 font-bold text-servitec-navy">
                            <span className="font-mono text-[11px] text-servitec-primary block">
                              {item.codigoRepuesto}
                            </span>
                            {item.nombreRepuesto}
                          </td>
                          <td className="py-2.5 px-3 text-center">
                            <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {item.tipoPresupuesto}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-center font-bold text-emerald-700">
                            {formatQuantity(item.cantidadUtilizada)}{' '}
                            {item.unidadMedida}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {formatCurrencyCOP(item.precioUnitarioConservado)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-bold text-servitec-navy">
                            {formatCurrencyCOP(item.importeUtilizado)}
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Valor Total del Servicio */}
          <div className="rounded-2xl bg-servitec-navy text-white p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-sky-300 font-semibold block">
                Valor Económico Total Calculado del Servicio
              </span>
              <span className="text-[11px] text-slate-300">
                Mano de obra efectiva ({formatCurrencyCOP(summary.valorManoObraCalculado)}) + Repuestos utilizados ({formatCurrencyCOP(summary.valorRepuestosEInsumosUtilizados)})
              </span>
            </div>
            <span className="text-2xl font-bold">
              {formatCurrencyCOP(summary.valorTotalCalculadoServicio)}
            </span>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-start gap-2 text-[11px] text-slate-600">
            <Info className="w-4 h-4 text-servitec-primary shrink-0 mt-0.5" />
            <span>{summary.notaLegalEconomica}</span>
          </div>
        </div>
      </div>

      {/* 4. Pruebas de Funcionamiento, Recomendaciones y Garantía */}
      <div className="bg-white rounded-2xl border border-emerald-200 p-5 shadow-2xs space-y-4 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
          <ShieldCheck className="w-5 h-5 text-emerald-600" />
          <span>Pruebas Realizadas, Recomendaciones y Garantía</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-servitec-navy uppercase mb-1">
              Pruebas de funcionamiento verificadas
            </p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {summary.pruebasFuncionamientoRealizadas}
            </p>
          </div>

          <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <p className="font-bold text-servitec-navy uppercase mb-1">
              Recomendaciones para el cuidado del equipo
            </p>
            <p className="text-slate-700 leading-relaxed whitespace-pre-line">
              {summary.recomendacionesCliente}
            </p>
          </div>
        </div>

        <div className="bg-emerald-50 rounded-xl border border-emerald-200 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-bold text-emerald-950 block">
              Alcance de la garantía:
            </span>
            <p className="text-emerald-900 mt-0.5">{summary.garantiaAlcance}</p>
          </div>
          <span className="px-3.5 py-1.5 rounded-full bg-emerald-600 text-white font-bold text-xs">
            Vigencia: {summary.garantiaVigencia}
          </span>
        </div>
      </div>

      {/* 5. Historial de Presupuestos Emitidos (Original y Complementarios con Decisiones) */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-servitec-navy uppercase tracking-wider">
          Trazabilidad de Presupuestos y Decisiones Registradas
        </h3>
        {summary.presupuestoOriginalAprobado && (
          <ClientBudgetDecisionCard
            budget={summary.presupuestoOriginalAprobado}
            canDecide={false}
          />
        )}
        {summary.presupuestosComplementarios?.map((comp) => (
          <ClientBudgetDecisionCard
            key={comp.idPresupuesto}
            budget={comp}
            canDecide={false}
          />
        ))}
      </div>
    </div>
  );
}