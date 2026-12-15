# GOLTEX.uy — Tienda Oficial de Camisetas Deportivas en Uruguay

Tienda online de camisetas deportivas enfocada en Uruguay, con identidad visual **GOLTEX.uy** (celeste, blanco y negro) y experiencia de compra inspirada en **Mercado Libre Uruguay**: precios en pesos uruguayos (`$U`), cuotas sin recargo, cálculo de envío a los 19 departamentos, checkout paso a paso e historial con seguimiento **Envío Full** simulado.

Desarrollada con **Next.js (App Router)**, **React 19**, **TypeScript** y **Tailwind CSS v4**.

---

## Funcionalidades principales

- **Catálogo deportivo completo**: camisetas de fútbol uruguayo (Uruguay, Peñarol, Nacional), selecciones internacionales, clubes europeos y ediciones retro.
- **Buscador y filtros avanzados**: búsqueda con sugerencias instantáneas, filtro por categoría, talle (`S` a `XXL`), solo **Envío Full**, ofertas y ordenamiento por relevancia, precio o descuento.
- **Vista detallada de producto (`/producto/[slug]`)**: galería frente/espalda, selector de talles con control de stock, guía de medidas, estampado opcional de nombre y dorsal con vista previa en vivo, reputación de Tienda Oficial y preguntas y respuestas.
- **Carrito y checkout paso a paso (`/carrito`)**: selector de departamento y código postal con cálculo en vivo de opciones de envío (Envío Full Flex, estándar y retiro en sucursal), barra de progreso para envío gratis, cupones promocionales (`GOLTEX10` y `CELESTE15`), simulación de tarjetas (crédito hasta 12 cuotas sin recargo, débito, Mercado Pago, Abitab/RedPagos) y comprobante de compra.
- **Mis compras y seguimiento Envío Full (`/mis-compras`)**: historial persistido en `localStorage`, filtros por estado, creación de pedidos de demostración, botón *Volver a comprar* y simulador interactivo de 5 etapas de entrega (manual o automático).

---

## Rutas (Next.js App Router)

| Ruta | Descripción |
| --- | --- |
| `/` | Portada principal con carrusel promocional, barra de beneficios y catálogo filtrable. |
| `/producto/[slug]` | Página de detalle de camiseta generada con rutas dinámicas y metadatos SEO por producto. |
| `/carrito` | Carrito interactivo, calculadora de envío para Uruguay y flujo de checkout en 4 pasos. |
| `/mis-compras` | Historial de pedidos y panel de seguimiento logístico **Envío Full**. |

---

## Stack tecnológico

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS v4, Lucide React
- **Lenguaje**: TypeScript
- **Tipografías**: `Plus Jakarta Sans` y `Barlow Condensed` mediante `next/font/google`
- **Estado y persistencia local**: React Context API + `localStorage` (hidratación segura para SSR)

---

## Estructura del proyecto

```text
.
├── public/
│   ├── assets/             # Logos oficiales de GOLTEX.uy
│   └── images/             # Imágenes del catálogo y campañas
└── src/
    ├── app/                # Rutas, layouts, metadatos y estilos globales (App Router)
    │   ├── carrito/
    │   ├── mis-compras/
    │   ├── producto/[slug]/
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   └── page.tsx
    ├── components/         # Componentes reutilizables y vistas cliente
    ├── context/            # Estado global de tienda, carrito, envíos y pedidos
    ├── hooks/              # Hooks personalizados (useLocalStorage)
    ├── services/           # Catálogo de camisetas, talles y medios de pago
    └── utils/              # Formateo en $U, cuotas y cálculo de envíos
```

---

## Instalación y ejecución local

Requisitos: **Node.js 20.9+** y **npm**.

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo (puerto 3000)
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

### Otros scripts disponibles

```bash
# Verificar tipos de TypeScript
npm run lint

# Generar build de producción
npm run build

# Ejecutar en modo producción
npm run start
```

---

## Cupones de prueba en checkout

- `GOLTEX10` — 10% de descuento sobre el subtotal.
- `CELESTE15` — 15% de descuento sobre el subtotal.
