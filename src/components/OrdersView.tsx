'use client';
// ./src/components/OrdersView.tsx
import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Package,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from 'lucide-react';
import {
  normalizeOrderTracking,
  TrackingStage,
  useStore,
} from '../context/StoreContext';
import { formatUYU } from '../utils/formatters';
import { JerseyVisual } from './JerseyVisual';

type OrderFilter = 'todas' | 'en-camino' | 'entregadas';

const STAGE_LABELS: { stage: TrackingStage; shortLabel: string; badge: string }[] = [
  { stage: 0, shortLabel: 'Confirmado', badge: 'Pago aprobado' },
  { stage: 1, shortLabel: 'Depósito Full', badge: 'En preparación Full' },
  { stage: 2, shortLabel: 'Despachado', badge: 'En tránsito' },
  { stage: 3, shortLabel: 'En reparto', badge: 'En camino a tu puerta' },
  { stage: 4, shortLabel: 'Entregado', badge: 'Entregado' },
];

export function OrdersView() {
  const {
    products,
    orderHistory,
    focusedOrderCode,
    setFocusedOrderCode,
    advanceOrderTracking,
    resetOrderTracking,
    createDemoOrder,
    reorderFromHistory,
    openProduct,
    goHome,
    showToast,
  } = useStore();

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderFilter>('todas');
  const [isAutoSimulating, setIsAutoSimulating] = useState(false);

  const normalizedOrders = useMemo(
    () => orderHistory.map((ord) => normalizeOrderTracking(ord)),
    [orderHistory]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return normalizedOrders.filter((ord) => {
      if (statusFilter === 'en-camino' && ord.trackingStage >= 4) return false;
      if (statusFilter === 'entregadas' && ord.trackingStage < 4) return false;
      if (q) {
        const hay = `${ord.orderCode} ${ord.trackingCode} ${ord.department} ${ord.items
          .map((i) => `${i.title} ${i.team}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [normalizedOrders, orderSearch, statusFilter]);

  const activeOrder = useMemo(() => {
    if (filteredOrders.length === 0) return null;
    if (focusedOrderCode) {
      const found = filteredOrders.find((o) => o.orderCode === focusedOrderCode);
      if (found) return found;
    }
    return filteredOrders[0];
  }, [filteredOrders, focusedOrderCode]);

  // Auto-advance simulator effect
  useEffect(() => {
    if (!isAutoSimulating || !activeOrder) return;
    if (activeOrder.trackingStage >= 4) {
      setIsAutoSimulating(false);
      showToast(`Pedido #${activeOrder.orderCode} entregado con Envío Full`);
      return;
    }

    const timer = window.setInterval(() => {
      advanceOrderTracking(activeOrder.orderCode);
    }, 2200);

    return () => window.clearInterval(timer);
  }, [isAutoSimulating, activeOrder, advanceOrderTracking, showToast]);

  // Stop auto-simulation if user switches orders
  useEffect(() => {
    setIsAutoSimulating(false);
  }, [activeOrder?.orderCode]);

  const handleCopyTracking = (code: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    showToast(`Código de rastreo ${code} copiado`);
  };

  const getProductByOrderItem = (productId?: string, title?: string) => {
    if (productId) {
      const exact = products.find((p) => p.id === productId);
      if (exact) return exact;
    }
    if (title) {
      return products.find((p) => p.title === title);
    }
    return undefined;
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 py-6 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={goHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver a la tienda GOLTEX.uy
          </button>
          <h1 className="text-[24px] font-bold text-[#0B0D10] leading-tight">
            Mis compras y seguimiento Envío Full
          </h1>
        </div>

        <button
          type="button"
          onClick={createDemoOrder}
          className="self-start sm:self-auto px-4 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-xs font-semibold text-[#0B0D10] hover:text-[#0284C7] transition-colors whitespace-nowrap"
        >
          + Simular nuevo pedido Full
        </button>
      </div>

      {/* Empty State when no orders exist yet */}
      {normalizedOrders.length === 0 ? (
        <section className="bg-white rounded-[8px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] px-6 py-14 text-center">
          <Package className="w-14 h-14 text-[#CBD5E1] mx-auto mb-3" />
          <h2 className="text-xl font-semibold text-[#0B0D10]">Todavía no realizaste compras</h2>
          <p className="text-sm text-[#52606D] mt-1.5 max-w-md mx-auto">
            Cuando finalices un pedido en GOLTEX.uy, vas a poder ver tu historial completo y seguir cada etapa del despacho de Envío Full en tiempo real.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={goHome}
              className="px-6 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
            >
              Explorar camisetas
            </button>
            <button
              type="button"
              onClick={createDemoOrder}
              className="px-5 py-2.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-sm font-semibold transition-colors"
            >
              Cargar pedido de demostración
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Search & Status Filter Strip */}
          <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Buscar por orden (#UY-...), camiseta o departamento..."
                aria-label="Buscar en mis compras"
                className="w-full h-10 pl-9 pr-3 rounded-[6px] border border-[#CBD5E1] text-sm text-[#0B0D10] focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
              />
            </div>

            <div className="flex items-center gap-1.5" role="tablist" aria-label="Filtrar compras por estado">
              {(
                [
                  { id: 'todas', label: `Todas (${normalizedOrders.length})` },
                  {
                    id: 'en-camino',
                    label: `En camino (${normalizedOrders.filter((o) => o.trackingStage < 4).length})`,
                  },
                  {
                    id: 'entregadas',
                    label: `Entregadas (${normalizedOrders.filter((o) => o.trackingStage >= 4).length})`,
                  },
                ] as { id: OrderFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-[6px] text-xs font-semibold transition-colors whitespace-nowrap tabular-nums ${
                    statusFilter === tab.id
                      ? 'bg-[#0284C7] text-white'
                      : 'bg-[#F1F5F9] text-[#0B0D10] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] py-12 px-6 text-center">
              <p className="text-base font-semibold text-[#0B0D10]">
                No encontramos compras que coincidan con ese filtro
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderSearch('');
                  setStatusFilter('todas');
                }}
                className="mt-3 text-sm font-semibold text-[#0284C7] hover:underline"
              >
                Ver todas mis compras
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN (5 cols): Orders History List */}
              <section aria-label="Listado de compras" className="lg:col-span-5 space-y-3.5">
                {filteredOrders.map((order) => {
                  const isSelected = activeOrder?.orderCode === order.orderCode;
                  const isDelivered = order.trackingStage >= 4;
                  const stageMeta = STAGE_LABELS[order.trackingStage] ?? STAGE_LABELS[1];
                  const firstItem = order.items[0];
                  const matchedProduct = getProductByOrderItem(
                    firstItem?.productId,
                    firstItem?.title
                  );

                  return (
                    <article
                      key={order.orderCode}
                      onClick={() => setFocusedOrderCode(order.orderCode)}
                      className={`bg-white rounded-[6px] shadow-[0_1px_2px_rgba(0,0,0,0.12)] overflow-hidden cursor-pointer border transition-all ${
                        isSelected
                          ? 'border-[#0284C7] ring-1 ring-[#0284C7]'
                          : 'border-transparent hover:border-[#94A3B8]'
                      }`}
                    >
                      {/* Order Date & Code Header */}
                      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between gap-2 text-xs text-[#52606D]">
                        <span className="tabular-nums">{order.createdAt}</span>
                        <span className="font-semibold text-[#0B0D10] tabular-nums">
                          Orden #{order.orderCode}
                        </span>
                      </div>

                      <div className="p-4 space-y-3">
                        {/* Status Row */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-sm font-bold ${
                              isDelivered ? 'text-[#00A650]' : 'text-[#0284C7]'
                            }`}
                          >
                            {stageMeta.badge}
                          </span>
                          {order.isFull && (
                            <span className="inline-flex items-center gap-0.5 text-xs font-extrabold italic text-[#00A650]">
                              <Zap className="w-3.5 h-3.5 fill-[#00A650]" />
                              FULL
                            </span>
                          )}
                        </div>

                        {/* Item Preview */}
                        <div className="flex items-center gap-3">
                          <div className="w-16 h-16 rounded-[6px] border border-[#E2E8F0] overflow-hidden shrink-0 bg-white flex items-center justify-center">
                            {matchedProduct ? (
                              <JerseyVisual product={matchedProduct} />
                            ) : (
                              <ShoppingBag className="w-6 h-6 text-[#94A3B8]" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[#0B0D10] line-clamp-2 leading-snug">
                              {firstItem?.title || 'Camiseta GOLTEX.uy'}
                            </p>
                            <p className="text-xs text-[#52606D] mt-0.5">
                              {order.itemsCount > 1
                                ? `${order.itemsCount} camisetas en este envío`
                                : `Talle ${firstItem?.size || 'L'} · 1 unidad`}
                            </p>
                            <p className="text-sm font-bold text-[#0B0D10] mt-1 tabular-nums">
                              {formatUYU(order.total)}
                            </p>
                          </div>
                        </div>

                        {/* Card Actions */}
                        <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFocusedOrderCode(order.orderCode);
                            }}
                            className="text-xs font-semibold text-[#0284C7] hover:underline"
                          >
                            {isSelected ? 'Viendo seguimiento' : 'Seguir envío'}
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              reorderFromHistory(order);
                            }}
                            className="px-3 py-1.5 rounded-[4px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
                          >
                            Volver a comprar
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* RIGHT COLUMN (7 cols): Live Envío Full Tracking Panel */}
              {activeOrder && (
                <section
                  aria-label="Detalle y seguimiento de Envío Full"
                  className="lg:col-span-7 bg-white rounded-[8px] shadow-[0_1px_3px_rgba(0,0,0,0.12)] overflow-hidden"
                >
                  {/* Tracking Top Banner */}
                  <div
                    className={`px-6 py-5 text-white ${
                      activeOrder.trackingStage >= 4
                        ? 'bg-[#00A650]'
                        : 'bg-gradient-to-r from-[#0B0D10] via-[#10253A] to-[#0284C7]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-white/90">
                          {activeOrder.isFull && (
                            <span className="inline-flex items-center gap-1 font-extrabold italic text-[#24B3F0]">
                              <Zap className="w-3.5 h-3.5 fill-[#24B3F0]" />
                              ENVÍO FULL
                            </span>
                          )}
                          <span>·</span>
                          <span className="tabular-nums">Orden #{activeOrder.orderCode}</span>
                        </div>
                        <h2 className="text-xl font-bold mt-1">
                          {STAGE_LABELS[activeOrder.trackingStage].badge}
                        </h2>
                        <p className="text-sm text-white/90 mt-0.5">
                          {activeOrder.trackingStage >= 4
                            ? `Entregado en ${activeOrder.address}, ${activeOrder.department}`
                            : `${activeOrder.shippingEta} · Destino: ${activeOrder.department}`}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopyTracking(activeOrder.trackingCode)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors tabular-nums"
                      >
                        <span>{activeOrder.trackingCode}</span>
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Interactive Simulation Controls */}
                    <div className="p-4 rounded-[6px] bg-[#F0F9FF] border border-[#BAE6FD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[#0B0D10]">
                        <p className="font-semibold">Simulador de logística Envío Full Uruguay</p>
                        <p className="text-[#52606D] mt-0.5">
                          Avanzá el recorrido del paquete desde Depósito Full Montevideo hasta {activeOrder.department}.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {activeOrder.trackingStage < 4 ? (
                          <>
                            <button
                              type="button"
                              onClick={() => advanceOrderTracking(activeOrder.orderCode)}
                              className="px-3.5 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              Avanzar etapa
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsAutoSimulating((v) => !v)}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-white border border-[#0284C7] text-[#0284C7] hover:bg-[#E0F4FD] text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              {isAutoSimulating ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" />
                                  Pausar
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  Auto-simular
                                </>
                              )}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => resetOrderTracking(activeOrder.orderCode)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] bg-white border border-[#CBD5E1] hover:border-[#0284C7] text-[#0B0D10] text-xs font-semibold transition-colors whitespace-nowrap"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            Reiniciar simulación
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Visual 5-Stage Route Progress Bar */}
                    <div>
                      <div className="relative flex items-center justify-between">
                        {/* Background Line */}
                        <div className="absolute left-4 right-4 top-3.5 h-1 bg-[#E2E8F0] rounded-full" />
                        {/* Active Progress Line */}
                        <div
                          className="absolute left-4 top-3.5 h-1 bg-[#00A650] rounded-full transition-all duration-300"
                          style={{
                            width: `calc(${(activeOrder.trackingStage / 4) * 100}% - ${
                              activeOrder.trackingStage === 4 ? 32 : 16
                            }px)`,
                          }}
                        />

                        {STAGE_LABELS.map((step) => {
                          const done = activeOrder.trackingStage >= step.stage;
                          const isCurrent = activeOrder.trackingStage === step.stage;
                          return (
                            <div
                              key={step.stage}
                              className="relative z-10 flex flex-col items-center text-center w-1/5"
                            >
                              <span
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                                  done
                                    ? 'bg-[#00A650] border-[#00A650] text-white'
                                    : 'bg-white border-[#CBD5E1] text-[#94A3B8]'
                                } ${isCurrent ? 'ring-4 ring-[#00A650]/20' : ''}`}
                              >
                                {done ? (
                                  step.stage === 3 && isCurrent ? (
                                    <Truck className="w-3.5 h-3.5" />
                                  ) : (
                                    <Check className="w-3.5 h-3.5" />
                                  )
                                ) : (
                                  step.stage + 1
                                )}
                              </span>
                              <span
                                className={`mt-2 text-[11px] leading-tight ${
                                  done ? 'font-semibold text-[#0B0D10]' : 'text-[#64748B]'
                                }`}
                              >
                                {step.shortLabel}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Chronological Logistics Timeline */}
                    <div className="pt-4 border-t border-[#E2E8F0]">
                      <h3 className="text-sm font-semibold text-[#0B0D10] mb-4">
                        Historial de movimientos · {activeOrder.courierName}
                      </h3>
                      <ol className="space-y-4">
                        {[...activeOrder.trackingEvents].reverse().map((ev, idx) => {
                          const isLatest = idx === 0;
                          return (
                            <li key={`${ev.stage}-${idx}`} className="flex items-start gap-3.5">
                              <span
                                className={`mt-0.5 w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                  isLatest
                                    ? 'bg-[#00A650] text-white'
                                    : 'bg-[#E2E8F0] text-[#475569]'
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </span>
                              <div className="flex-1 min-w-0 pb-3 border-b border-[#F1F5F9] last:border-b-0">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <p
                                    className={`text-sm ${
                                      isLatest
                                        ? 'font-semibold text-[#0B0D10]'
                                        : 'font-medium text-[#334155]'
                                    }`}
                                  >
                                    {ev.title}
                                  </p>
                                  <span className="text-xs text-[#64748B] tabular-nums">
                                    {ev.timestamp}
                                  </span>
                                </div>
                                <p className="text-xs text-[#52606D] mt-0.5">{ev.detail}</p>
                                <p className="text-[11px] text-[#0284C7] font-medium mt-1 inline-flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {ev.location}
                                </p>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </div>

                    {/* Delivery & Payment Details + Purchased Items */}
                    <div className="pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                        <p className="font-semibold text-[#0B0D10]">Datos de entrega</p>
                        <p className="text-[#334155]">{activeOrder.customerName}</p>
                        <p className="text-[#52606D]">
                          {activeOrder.address}, {activeOrder.department}
                          {activeOrder.postalCode ? ` (CP ${activeOrder.postalCode})` : ''}
                        </p>
                        <p className="text-[#00A650] font-semibold">
                          {activeOrder.shippingCost === 0
                            ? 'Envío gratis'
                            : `Costo de envío: ${formatUYU(activeOrder.shippingCost)}`}
                        </p>
                      </div>

                      <div className="p-3.5 rounded-[6px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-1">
                        <p className="font-semibold text-[#0B0D10]">Resumen de pago</p>
                        <p className="text-[#334155]">{activeOrder.paymentMethod}</p>
                        <p className="text-sm font-bold text-[#0B0D10] pt-1 tabular-nums">
                          Total: {formatUYU(activeOrder.total)}
                        </p>
                      </div>
                    </div>

                    {/* Items in Order */}
                    <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5">
                      <h3 className="text-sm font-semibold text-[#0B0D10]">
                        Productos en este pedido ({activeOrder.itemsCount})
                      </h3>
                      <div className="divide-y divide-[#F1F5F9]">
                        {activeOrder.items.map((item, idx) => {
                          const matched = getProductByOrderItem(item.productId, item.title);
                          return (
                            <div key={`${item.title}-${idx}`} className="py-2.5 flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <button
                                  type="button"
                                  disabled={!matched}
                                  onClick={() => matched && openProduct(matched.id)}
                                  className="w-12 h-12 rounded border border-[#E2E8F0] overflow-hidden shrink-0 bg-white"
                                >
                                  {matched ? (
                                    <JerseyVisual product={matched} />
                                  ) : (
                                    <ShoppingBag className="w-5 h-5 text-[#94A3B8] mx-auto" />
                                  )}
                                </button>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[#0B0D10] truncate">
                                    {item.title}
                                  </p>
                                  <p className="text-xs text-[#52606D]">
                                    Talle {item.size} · Cantidad: {item.quantity}
                                    {item.customLabel ? ` · Dorsal: ${item.customLabel}` : ''}
                                  </p>
                                </div>
                              </div>
                              <span className="text-sm font-semibold text-[#0B0D10] tabular-nums shrink-0">
                                {formatUYU(item.unitPrice * item.quantity)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Protection Footer */}
                    <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-4 flex-wrap">
                      <span className="inline-flex items-center gap-2 text-xs text-[#52606D]">
                        <ShieldCheck className="w-4 h-4 text-[#00A650] shrink-0" />
                        Compra Protegida GOLTEX.uy · Cambio de talle gratis por 30 días
                      </span>
                      <button
                        type="button"
                        onClick={() => reorderFromHistory(activeOrder)}
                        className="px-4 py-2 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
                      >
                        Volver a comprar
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
