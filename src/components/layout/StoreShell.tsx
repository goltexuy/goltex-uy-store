'use client';
// ./src/components/layout/StoreShell.tsx
import React from 'react';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { StoreProvider } from '../../context/StoreContext';
import { JerseyProduct } from '../../services/catalogService';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from '../carrito/CartDrawer';
import { StoreModals } from './StoreModals';

interface StoreShellProps {
  children: React.ReactNode;
  initialProducts?: JerseyProduct[];
}

export function StoreShell({ children, initialProducts = [] }: StoreShellProps) {
  return (
    <MotionConfig reducedMotion="user">
      <StoreProvider initialProducts={initialProducts}>
        <div className="min-h-screen flex flex-col bg-[#EEF2F6] text-[#0B0D10]">
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
          <CartDrawer />
          <StoreModals />
          <Toaster
            position="bottom-right"
            richColors
            closeButton
            toastOptions={{
              className: 'font-sans text-xs sm:text-sm',
            }}
          />
        </div>
      </StoreProvider>
    </MotionConfig>
  );
}
