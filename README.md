# GOLTEX.uy — Tienda Oficial de Camisetas Deportivas en Uruguay

Tienda online de camisetas deportivas enfocada en Uruguay, con identidad visual **GOLTEX.uy** (celeste, blanco y negro) y experiencia de compra inspirada en **Mercado Libre Uruguay**: precios en pesos uruguayos (`$U`), cuotas sin recargo, cálculo de envío a los 19 departamentos, checkout paso a paso, cuenta de usuario, panel administrador e historial con seguimiento **Envío Full** simulado.

Desarrollada con **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4** y gestionada con **pnpm**.

---

## Funcionalidades principales

- **Catálogo deportivo completo**: camisetas de fútbol uruguayo, selecciones internacionales, clubes europeos y ediciones retro.
- **Buscador y filtros avanzados**: búsqueda con sugerencias instantáneas, filtro por categoría, talle (`S` a `XXL`), solo **Envío Full**, ofertas y ordenamiento por relevancia, precio o descuento.
- **Vista detallada de producto (`/producto/[slug]`)**: galería frente/espalda, selector de talles con control de stock, guía de medidas, estampado opcional de nombre y dorsal con vista previa en vivo (`$U 490`), reputación de Tienda Oficial y preguntas y respuestas.
- **Carrito y checkout paso a paso (`/carrito`)**: selector de departamento y código postal con cálculo en vivo de opciones de envío (Envío Full Flex/prioritario, estándar por agencia y retiro en sucursal), barra de progreso para envío gratis desde `$U 3.900`, cupones promocionales (`GOLTEX10` y `CELESTE15`), simulación de medios de pago (crédito hasta 12 cuotas sin recargo, débito, Mercado Pago, Abitab/RedPagos) y comprobante de compra.
- **Mis compras y seguimiento Envío Full (`/mis-compras`)**: historial persistido en `localStorage`, filtros por estado, creación de pedidos de demostración, botón *Volver a comprar* y simulador interactivo de 5 etapas de entrega.
- **Autenticación, cuenta y administración (`/ingresar`, `/mi-cuenta`, `/admin`)**: registro e inicio de sesión simulados en `localStorage`, gestión de datos personales y dirección en Uruguay, y panel administrador para crear, editar o eliminar productos y controlar stock por talles.

---

## Rutas (Next.js App Router)

| Ruta | Descripción |
| --- | --- |
| `/` | Portada principal con carrusel promocional, barra de beneficios y catálogo filtrable. |
| `/producto/[slug]` | Página de detalle de camiseta generada con rutas dinámicas y metadatos SEO por producto. |
| `/carrito` | Carrito interactivo, calculadora de envío para Uruguay y flujo de checkout paso a paso. |
| `/mis-compras` | Historial de pedidos y panel de seguimiento logístico **Envío Full**. |
| `/ingresar` | Inicio de sesión y registro de cuenta en la tienda. |
| `/mi-cuenta` | Perfil del usuario, dirección de entrega y actividad en la tienda. |
| `/admin` | Panel administrador para gestión de productos y stock por talle. |

---

## Stack tecnológico

- **Framework**: Next.js 16 (App Router)
- **UI**: React 19, Tailwind CSS v4, Lucide React, Motion
- **Lenguaje**: TypeScript
- **Tipografías**: `Plus Jakarta Sans` y `Barlow Condensed` mediante `next/font/google`
- **Estado y persistencia local**: React Context API (`StoreContext`) + `localStorage` (hidratación segura para SSR con `useLocalStorage`)
- **Gestor de paquetes**: `pnpm`

---

## Estructura del proyecto

```text
.
├── .agents/skills/         # Skills locales de Antigravity (goltex-dev-workflow)
├── AGENTS.md               # Reglas y convenciones del proyecto para agentes
├── docs/                   # Documentación técnica y de dominio
│   ├── arquitectura.md
│   ├── flujo-compra-y-envios.md
│   └── desarrollo.md
├── public/
│   ├── assets/             # Logos oficiales e íconos de GOLTEX.uy
│   └── images/             # Imágenes del catálogo y campañas
└── src/
    ├── app/                # Rutas, layouts, metadatos y estilos globales (App Router)
    │   ├── admin/
    │   ├── carrito/
    │   ├── ingresar/
    │   ├── mi-cuenta/
    │   ├── mis-compras/
    │   ├── producto/[slug]/
    │   ├── globals.css
    │   ├── layout.tsx
    │   ├── not-found.tsx
    │   └── page.tsx
    ├── assets/images/      # Recursos gráficos de respaldo/campaña
    ├── components/         # Componentes reutilizables y vistas cliente
    ├── context/            # Estado global de tienda, carrito, envíos, pedidos y usuarios
    ├── hooks/              # Hooks personalizados (useLocalStorage)
    ├── services/           # Catálogo de camisetas, talles y datos de dominio
    └── utils/              # Formateo en $U, cuotas y cálculo de envíos
```

---

## Instalación y ejecución local

Requisitos: **Node.js 20.9+** y **pnpm**.

```bash
# 1. Instalar dependencias
pnpm install

# 2. Iniciar servidor de desarrollo (puerto 3000)
pnpm dev
```

Abrí [http://localhost:3000](http://localhost:3000) en tu navegador.

### Otros scripts disponibles

```bash
# Verificar tipos de TypeScript
pnpm lint

# Generar build de producción
pnpm build

# Ejecutar en modo producción
pnpm start

# Limpiar artefactos de compilación (.next, dist)
pnpm clean
```

### Variables de entorno (`.env.example`)

Si configurás un archivo `.env` local (ignorado por Git), podés tomar como referencia [`.env.example`](.env.example):

- `GEMINI_API_KEY`: clave opcional para llamadas a Gemini API si se integran funciones de IA.
- `APP_URL`: URL base donde se aloja la aplicación.

---

## Cupones de prueba en checkout

- `GOLTEX10` — 10% de descuento sobre el subtotal.
- `CELESTE15` — 15% de descuento sobre el subtotal.

---

## Documentación adicional

- [Arquitectura del proyecto](./docs/arquitectura.md) — Capas, rutas, componentes y diagrama de flujo de estado.
- [Flujo de compra, envíos y seguimiento](./docs/flujo-compra-y-envios.md) — Reglas de cálculo por departamento, zonas, envío gratis y etapas de tracking.
- [Guía de desarrollo y mantenimiento](./docs/desarrollo.md) — Convenciones de código, `pnpm`, hidratación SSR y flujo de verificación.
