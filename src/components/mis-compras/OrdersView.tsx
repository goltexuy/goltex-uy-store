'use client';
// ./src/components/mis-compras/OrdersView.tsx
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Package, Search } from 'lucide-react';
import { normalizeOrderTracking, useStore } from '../../context/StoreContext';
import { OrderCard } from './OrderCard';
import { OrderTrackingPanel } from './OrderTrackingPanel';

type OrderFilter = 'todas' | 'en-camino' | 'entregadas';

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

  const { inTransitCount, deliveredCount } = useMemo(() => {
    let delivered = 0;
    for (const ord of normalizedOrders) {
      if (ord.trackingStage >= 4) delivered += 1;
    }
    return {
      inTransitCount: normalizedOrders.length - delivered,
      deliveredCount: delivered,
    };
  }, [normalizedOrders]);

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
                  { id: 'en-camino', label: `En camino (${inTransitCount})` },
                  { id: 'entregadas', label: `Entregadas (${deliveredCount})` },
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
              <section aria-label="Listado de compras" className="lg:col-span-5 space-y-3.5">
                {filteredOrders.map((order) => {
                  const firstItem = order.items[0];
                  return (
                    <OrderCard
                      key={order.orderCode}
                      order={order}
                      isSelected={activeOrder?.orderCode === order.orderCode}
                      matchedProduct={getProductByOrderItem(firstItem?.productId, firstItem?.title)}
                      onSelect={() => setFocusedOrderCode(order.orderCode)}
                      onReorder={() => reorderFromHistory(order)}
                    />
                  );
                })}
              </section>

              {activeOrder && (
                <OrderTrackingPanel
                  order={activeOrder}
                  isAutoSimulating={isAutoSimulating}
                  getProductByOrderItem={getProductByOrderItem}
                  onCopyTracking={handleCopyTracking}
                  onAdvanceTracking={advanceOrderTracking}
                  onToggleAutoSimulate={() => setIsAutoSimulating((v) => !v)}
                  onResetTracking={resetOrderTracking}
                  onOpenProduct={openProduct}
                  onReorder={reorderFromHistory}
                />
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
