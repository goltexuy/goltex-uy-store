import type { Metadata } from 'next';
import React from 'react';
import { ContactView } from '@/components/ContactView';

export const metadata: Metadata = {
  title: 'Contacto y Atención por WhatsApp | Goltex.uy',
  description:
    'Consultá stock, talles, estampados, promociones vigentes y envíos a los 19 departamentos de Uruguay. Atención directa por WhatsApp y correo.',
  alternates: {
    canonical: '/contacto',
  },
};

export default function ContactoPage() {
  return <ContactView />;
}
