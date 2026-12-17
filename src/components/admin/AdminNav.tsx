'use client';
// ./src/components/admin/AdminNav.tsx
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, ClipboardList, Megaphone, Package, ReceiptText, Sparkles } from 'lucide-react';

const ADMIN_TABS = [
  { href: '/admin', label: 'Catálogo y Stock', icon: Package },
  { href: '/admin/articulos', label: 'Lista Rápida (Dueño)', icon: ClipboardList },
  { href: '/admin/ventas', label: 'Ventas y Compradores', icon: ReceiptText },
  { href: '/admin/dashboard', label: 'Dashboard del Dueño', icon: BarChart3 },
  { href: '/admin/campanas', label: 'Banners y Sorteos', icon: Megaphone },
  { href: '/admin/instagram-ai', label: 'Análisis IA Instagram', icon: Sparkles },
];

export function AdminNav() {
  const pathname = usePathname() || '/admin';

  return (
    <nav
      aria-label="Secciones del panel administrador"
      className="flex flex-wrap items-center gap-2 bg-white rounded-[8px] border border-[#E2E8F0] p-1.5 shadow-[var(--shadow-card)]"
    >
      {ADMIN_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive =
          tab.href === '/admin'
            ? pathname === '/admin'
            : pathname.startsWith(tab.href);

        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[6px] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
              isActive
                ? 'bg-[#0B0D10] text-[#24B3F0] shadow-xs'
                : 'text-[#52606D] hover:text-[#0B0D10] hover:bg-[#F8FAFC]'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
