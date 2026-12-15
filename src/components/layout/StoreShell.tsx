'use client';
// ./src/components/StoreShell.tsx
import React from 'react';
import { StoreProvider } from '../../context/StoreContext';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from '../carrito/CartDrawer';
import { StoreModals } from './StoreModals';

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-[#0B0D10]">
        <Header />
        <div className="flex-1">{children}</div>
        <Footer />
        <CartDrawer />
        <StoreModals />
      </div>
    </StoreProvider>
  );
}
