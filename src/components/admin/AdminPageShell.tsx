'use client';
// ./src/components/admin/AdminPageShell.tsx
import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AdminAuthGate } from './AdminAuthGate';
import { AdminNav } from './AdminNav';

interface AdminPageShellProps {
  title: string;
  titleBadge?: React.ReactNode;
  subtitle?: React.ReactNode;
  backLabel?: string;
  actions?: React.ReactNode;
  compactSpacing?: boolean;
  children: React.ReactNode;
}

/**
 * Shared deep shell for all admin views:
 * - Enforces admin role gate via `<AdminAuthGate />`
 * - Renders consistent header, store back-link, and `<AdminNav />`
 */
export function AdminPageShell({
  title,
  titleBadge,
  subtitle,
  backLabel = 'Volver a la tienda pública',
  actions,
  compactSpacing = false,
  children,
}: AdminPageShellProps) {
  const { currentUser } = useStore();

  if (currentUser?.role !== 'admin') {
    return <AdminAuthGate />;
  }

  return (
    <main
      className={`max-w-[1200px] mx-auto px-4 py-6 ${
        compactSpacing ? 'space-y-5' : 'space-y-6'
      }`}
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0284C7] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {backLabel}
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-bold text-[#0B0D10] leading-tight">{title}</h1>
            {titleBadge}
          </div>
          {subtitle && <p className="text-xs text-[#52606D] mt-0.5">{subtitle}</p>}
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
      </div>

      <AdminNav />

      {children}
    </main>
  );
}
