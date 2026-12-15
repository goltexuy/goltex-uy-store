'use client';
// ./src/components/admin/AdminSaleModal.tsx
import React, { useState } from 'react';
import { Loader2, Plus, Save, Trash2, X } from 'lucide-react';
import {
  ALL_SIZES,
  JerseyProduct,
  JerseySize,
  URUGUAY_DEPARTMENTS,
} from '../../services/catalogService';
import { formatUYU } from '../../utils/formatters';

export const SALES_CHANNELS = [
  'Instagram',
  'WhatsApp',
  'TikTok',
  'Facebook',
  'Web GOLTEX.uy',
  'Presencial / Feria',
  'Recomendación',
] as const;

export const SALE_PAYMENT_METHODS = [
  'Transferencia bancaria',
  'Mercado Pago',
  'Efectivo',
  'Abitab / RedPagos',
  'Tarjeta de crédito',
  'Tarjeta de débito',
] as const;

export const SALE_STATUSES = [
  'Confirmada',
  'Preparando',
  'Enviada',
  'Entregada',
  'Cancelada',
] as const;

interface DraftSaleItem {
  productId: string;
  productTitle: string;
  team: string;
  size: JerseySize;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  customLabel: string;
}

interface AdminSaleModalProps {
  products: JerseyProduct[];
  onClose: () => void;
  onSaved: () => void;
}

export function AdminSaleModal({ products, onClose, onSaved }: AdminSaleModalProps) {
  const firstProduct = products[0];
  const [salesChannel, setSalesChannel] = useState<string>('Instagram');
  const [paymentMethod, setPaymentMethod] = useState<string>('Transferencia bancaria');
  const [status, setStatus] = useState<string>('Confirmada');
  const [saleDate, setSaleDate] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerDepartment, setBuyerDepartment] = useState('Montevideo');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [buyerInstagram, setBuyerInstagram] = useState('');
  const [buyerFacebook, setBuyerFacebook] = useState('');
  const [buyerTiktok, setBuyerTiktok] = useState('');
  const [buyerNotes, setBuyerNotes] = useState('');

  const [shippingCost, setShippingCost] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [decrementStock, setDecrementStock] = useState(true);

  const [items, setItems] = useState<DraftSaleItem[]>([
    {
      productId: firstProduct?.id || '',
      productTitle: firstProduct?.title || 'Camiseta GOLTEX.uy',
      team: firstProduct?.team || 'GOLTEX.uy',
      size: 'L',
      quantity: 1,
      unitPrice: firstProduct?.price || 3890,
      unitCost: firstProduct?.costPrice ?? 0,
      customLabel: '',
    },
  ]);

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSelectProduct = (idx: number, productId: string) => {
    const matched = products.find((p) => p.id === productId);
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        if (!matched) return { ...item, productId: '' };
        return {
          ...item,
          productId: matched.id,
          productTitle: matched.title,
          team: matched.team,
          unitPrice: matched.price,
          unitCost: matched.costPrice ?? 0,
        };
      })
    );
  };

  const updateItem = (idx: number, patch: Partial<DraftSaleItem>) => {
    setItems((prev) => prev.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  };

  const addItemRow = () => {
    setItems((prev) => [
      ...prev,
      {
        productId: firstProduct?.id || '',
        productTitle: firstProduct?.title || 'Camiseta GOLTEX.uy',
        team: firstProduct?.team || 'GOLTEX.uy',
        size: 'L',
        quantity: 1,
        unitPrice: firstProduct?.price || 3890,
        unitCost: firstProduct?.costPrice ?? 0,
        customLabel: '',
      },
    ]);
  };

  const removeItemRow = (idx: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const subtotal = items.reduce((s, it) => s + it.unitPrice * it.quantity, 0);
  const totalCost = items.reduce((s, it) => s + it.unitCost * it.quantity, 0);
  const totalRevenue = Math.max(0, subtotal - discountAmount + shippingCost);
  const netProfit = totalRevenue - totalCost - shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!buyerName.trim()) {
      setError('Ingresá el nombre del comprador.');
      return;
    }
    if (items.length === 0) {
      setError('Agregá al menos un producto a la venta.');
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          saleDate,
          salesChannel,
          paymentMethod,
          status,
          buyerName,
          buyerPhone,
          buyerEmail,
          buyerDepartment,
          buyerAddress,
          buyerInstagram,
          buyerFacebook,
          buyerTiktok,
          buyerNotes,
          shippingCost,
          discountAmount,
          decrementStock,
          items,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message || 'No pudimos registrar la venta.');
        setIsSaving(false);
        return;
      }
      onSaved();
    } catch {
      setError('Error de conexión al guardar la venta.');
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sale-modal-title"
    >
      <div className="bg-white rounded-[8px] shadow-2xl w-full max-w-[880px] max-h-[92vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#0B0D10] text-white flex items-center justify-between shrink-0">
          <div>
            <p className="text-[11px] font-semibold text-[#24B3F0] uppercase tracking-wider">
              Registro de Venta · GOLTEX.uy
            </p>
            <h2 id="sale-modal-title" className="text-base font-bold">
              Cargar nueva venta y datos del comprador
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario de venta"
            className="p-1.5 rounded hover:bg-white/10 text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-6 space-y-6">
          {/* 1. Canal de compra y pago */}
          <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              1. ¿Por dónde compró y cómo pagó?
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="sale-channel" className="block text-xs font-medium text-[#52606D] mb-1">
                  Canal / Red de compra
                </label>
                <select
                  id="sale-channel"
                  value={salesChannel}
                  onChange={(e) => setSalesChannel(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  {SALES_CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sale-payment" className="block text-xs font-medium text-[#52606D] mb-1">
                  Medio de pago
                </label>
                <select
                  id="sale-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  {SALE_PAYMENT_METHODS.map((pm) => (
                    <option key={pm} value={pm}>
                      {pm}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sale-status" className="block text-xs font-medium text-[#52606D] mb-1">
                  Estado del pedido
                </label>
                <select
                  id="sale-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  {SALE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sale-date" className="block text-xs font-medium text-[#52606D] mb-1">
                  Fecha de venta
                </label>
                <input
                  id="sale-date"
                  type="date"
                  value={saleDate}
                  onChange={(e) => setSaleDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
            </div>
          </div>

          {/* 2. Comprador y Redes Sociales */}
          <div className="p-4 rounded-[8px] bg-white border border-[#E2E8F0] space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              2. Datos del comprador y sus redes sociales
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label htmlFor="buyer-name" className="block text-xs font-medium text-[#52606D] mb-1">
                  Nombre y apellido *
                </label>
                <input
                  id="buyer-name"
                  type="text"
                  required
                  maxLength={120}
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ej: Lucas Fernández"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="buyer-phone" className="block text-xs font-medium text-[#52606D] mb-1">
                  Celular / WhatsApp
                </label>
                <input
                  id="buyer-phone"
                  type="tel"
                  maxLength={40}
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                  placeholder="099 123 456"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="buyer-dept" className="block text-xs font-medium text-[#52606D] mb-1">
                  Departamento
                </label>
                <select
                  id="buyer-dept"
                  value={buyerDepartment}
                  onChange={(e) => setBuyerDepartment(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                >
                  {URUGUAY_DEPARTMENTS.map((dep) => (
                    <option key={dep} value={dep}>
                      {dep}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="buyer-ig" className="block text-xs font-medium text-[#52606D] mb-1">
                  Instagram del comprador
                </label>
                <input
                  id="buyer-ig"
                  type="text"
                  maxLength={80}
                  value={buyerInstagram}
                  onChange={(e) => setBuyerInstagram(e.target.value)}
                  placeholder="@usuario.uy"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="buyer-tt" className="block text-xs font-medium text-[#52606D] mb-1">
                  TikTok del comprador
                </label>
                <input
                  id="buyer-tt"
                  type="text"
                  maxLength={80}
                  value={buyerTiktok}
                  onChange={(e) => setBuyerTiktok(e.target.value)}
                  placeholder="@tiktok.uy"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="buyer-fb" className="block text-xs font-medium text-[#52606D] mb-1">
                  Facebook del comprador
                </label>
                <input
                  id="buyer-fb"
                  type="text"
                  maxLength={80}
                  value={buyerFacebook}
                  onChange={(e) => setBuyerFacebook(e.target.value)}
                  placeholder="Nombre o perfil de Facebook"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="buyer-address" className="block text-xs font-medium text-[#52606D] mb-1">
                  Dirección o agencia de envío (opcional)
                </label>
                <input
                  id="buyer-address"
                  type="text"
                  maxLength={200}
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  placeholder="Ej: Retiro en Tres Cruces / DAC Agencia Centro"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div>
                <label htmlFor="buyer-email" className="block text-xs font-medium text-[#52606D] mb-1">
                  Email (opcional)
                </label>
                <input
                  id="buyer-email"
                  type="email"
                  maxLength={120}
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="correo@ejemplo.uy"
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="buyer-notes" className="block text-xs font-medium text-[#52606D] mb-1">
                  Notas de la venta / seguimiento (opcional)
                </label>
                <input
                  id="buyer-notes"
                  type="text"
                  maxLength={500}
                  value={buyerNotes}
                  onChange={(e) => setBuyerNotes(e.target.value)}
                  placeholder="Ej: Vio el reel de Peñarol y escribió por DM; pidió envío el viernes."
                  className="w-full h-10 px-3 rounded-[6px] border border-[#CBD5E1] text-sm focus:outline-none focus:ring-2 focus:ring-[#24B3F0]"
                />
              </div>
            </div>
          </div>

          {/* 3. Productos vendidos */}
          <div className="p-4 rounded-[8px] bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                3. Camisetas vendidas y costos
              </h3>
              <button
                type="button"
                onClick={addItemRow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#E0F4FD] hover:bg-[#CBEBFC] text-[#0369A1] text-xs font-semibold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Agregar otra camiseta
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-[6px] bg-white border border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-[11px] font-medium text-[#52606D] mb-1">
                      Producto del catálogo
                    </label>
                    <select
                      value={item.productId}
                      onChange={(e) => handleSelectProduct(idx, e.target.value)}
                      className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] bg-white text-xs"
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.team} — {p.title.slice(0, 42)}
                        </option>
                      ))}
                      <option value="">Otro producto manual</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#52606D] mb-1">Talle</label>
                    <select
                      value={item.size}
                      onChange={(e) => updateItem(idx, { size: e.target.value as JerseySize })}
                      className="w-full h-9 px-2 rounded border border-[#CBD5E1] bg-white text-xs"
                    >
                      {ALL_SIZES.map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-1">
                    <label className="block text-[11px] font-medium text-[#52606D] mb-1">Cant.</label>
                    <input
                      type="number"
                      min={1}
                      max={99}
                      value={item.quantity}
                      onChange={(e) =>
                        updateItem(idx, { quantity: Math.max(1, Number(e.target.value) || 1) })
                      }
                      className="w-full h-9 px-2 rounded border border-[#CBD5E1] text-xs tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#52606D] mb-1">
                      Precio c/u ($U)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={item.unitPrice}
                      onChange={(e) =>
                        updateItem(idx, { unitPrice: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] text-xs tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-medium text-[#52606D] mb-1">
                      Costo c/u ($U)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={item.unitCost}
                      onChange={(e) =>
                        updateItem(idx, { unitCost: Math.max(0, Number(e.target.value) || 0) })
                      }
                      className="w-full h-9 px-2.5 rounded border border-[#CBD5E1] text-xs tabular-nums"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      disabled={items.length <= 1}
                      onClick={() => removeItemRow(idx)}
                      aria-label="Quitar producto"
                      className="h-9 w-9 rounded border border-[#E2E8F0] hover:bg-red-50 hover:text-red-600 disabled:opacity-40 flex items-center justify-center text-[#64748B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label htmlFor="sale-shipping" className="block text-xs font-medium text-[#52606D] mb-1">
                  Costo de envío ($U)
                </label>
                <input
                  id="sale-shipping"
                  type="number"
                  min={0}
                  value={shippingCost}
                  onChange={(e) => setShippingCost(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="sale-discount" className="block text-xs font-medium text-[#52606D] mb-1">
                  Descuento aplicado ($U)
                </label>
                <input
                  id="sale-discount"
                  type="number"
                  min={0}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full h-9 px-3 rounded-[6px] border border-[#CBD5E1] bg-white text-sm tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#334155] pt-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={decrementStock}
                  onChange={(e) => setDecrementStock(e.target.checked)}
                  className="accent-[#0284C7] w-4 h-4"
                />
                Descontar stock del catálogo automáticamente
              </label>
            </div>
          </div>

          {/* Live Summary Bar */}
          <div className="p-4 rounded-[8px] bg-[#0B0D10] text-white grid grid-cols-1 sm:grid-cols-3 gap-3 tabular-nums">
            <div>
              <p className="text-[11px] text-white/70">Total cobrado al cliente</p>
              <p className="text-lg font-bold text-white">{formatUYU(totalRevenue)}</p>
            </div>
            <div>
              <p className="text-[11px] text-white/70">Costo de mercadería</p>
              <p className="text-lg font-bold text-[#94A3B8]">{formatUYU(totalCost)}</p>
            </div>
            <div>
              <p className="text-[11px] text-white/70">Ganancia neta estimada</p>
              <p className={`text-lg font-bold ${netProfit >= 0 ? 'text-[#22C55E]' : 'text-red-400'}`}>
                {formatUYU(netProfit)}
              </p>
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-[6px] px-3 py-2">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-[6px] border border-[#CBD5E1] text-sm font-semibold text-[#52606D] hover:bg-[#F8FAFC]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2.5 rounded-[6px] bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-70 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Registrar venta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
