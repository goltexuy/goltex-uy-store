# Arquitectura del proyecto

GOLTEX.uy está organizado sobre **Next.js 16 (App Router)** con un shell cliente global (`StoreShell`) que provee estado compartido, navegación persistente y modales a todas las rutas de la aplicación.

---

## Diagrama general

```mermaid
flowchart TD
  Layout["RootLayout (src/app/layout.tsx)"] --> Shell["StoreShell (src/components/StoreShell.tsx)"]
  Shell --> Provider["StoreProvider (src/context/StoreContext.tsx)"]
  Provider --> Storage["useLocalStorage (src/hooks/useLocalStorage.ts)"]
  Provider --> Catalog["catalogService.ts (catálogo, talles, categorías)"]
  Provider --> Formatters["formatters.ts (precios $U, envío por zonas)"]
  Shell --> Chrome["Header, Footer, CartDrawer, StoreModals"]
  Shell --> Pages["Páginas App Router (src/app/*)"]
```

---

## Capas principales

### 1. App Router (`src/app/`)
- `layout.tsx`: Configura las fuentes `Plus Jakarta Sans` y `Barlow Condensed` con `next/font/google`, los metadatos globales (`es_UY`) y envuelve la aplicación en `StoreShell`.
- `page.tsx`: Portada principal con carrusel promocional (`HeroCarousel`), franja de beneficios (`BenefitsStrip`), banners (`PromoBanners`) y catálogo filtrable (`CatalogSection`).
- `producto/[slug]/page.tsx`: Vista de detalle de camiseta (`ProductDetailView`) con metadatos dinámicos por producto.
- `carrito/page.tsx`: Carrito y flujo de checkout (`CartCheckoutView`).
- `mis-compras/page.tsx`: Historial de órdenes y simulador de seguimiento (`OrdersView`).
- `ingresar/page.tsx`: Acceso y registro de cuentas (`AuthView`) envuelto en `<Suspense>`.
- `mi-cuenta/page.tsx`: Perfil, libreta de direcciones en Uruguay y resumen de actividad (`AccountView`).
- `admin/page.tsx`: Panel de gestión de productos y stock (`AdminView`).
- `not-found.tsx`: Página de error 404 personalizada.

### 2. Estado global (`src/context/StoreContext.tsx`)
`StoreProvider` centraliza:
- **Catálogo y filtros**: búsqueda, categoría (`JerseyCategory`), talle (`JerseySize`), filtro Envío Full, ofertas y ordenamiento (`SortOption`).
- **Carrito y checkout**: ítems con talle, cantidad y estampado opcional (`customName`, `customNumber`), paso activo (`CheckoutStep`), cupones y cálculo de totales.
- **Órdenes y tracking**: historial de `CompletedOrder` con eventos `TrackingEvent` de 5 etapas (`TrackingStage` `0..4`).
- **Usuarios y sesión**: registro, inicio de sesión, perfil y roles (`'user' | 'admin'`) persistidos en `localStorage` para el modo demo de la tienda.

### 3. Persistencia hidratación-segura (`src/hooks/useLocalStorage.ts`)
El hook `useLocalStorage` evita leer `window.localStorage` durante el render inicial en servidor (SSR) para prevenir errores de hidratación en React 19 / Next.js 16, sincronizando el estado del cliente tras el montaje.

### 4. Servicios y utilidades (`src/services/` y `src/utils/`)
- `src/services/catalogService.ts`: Define los tipos de dominio (`JerseyProduct`, `JerseyCategory`, `JerseySize`, `JerseyVersion`, `ProductQuestion`), los 19 departamentos (`URUGUAY_DEPARTMENTS`), la guía de talles (`SIZE_GUIDE_ROWS`), el recargo de estampado (`PERSONALIZATION_FEE = 490`) y los datos iniciales del catálogo (`JERSEY_CATALOG`) y banners (`HERO_SLIDES`).
- `src/utils/formatters.ts`: Formateo en pesos uruguayos (`formatUYU`), cálculo de cuotas (`calculateInstallment`), descuentos (`calculateDiscountPercent`) y lógica de envío por zona (`getDepartmentZone`, `calculateShippingOptions`, `getDeliveryPromise`).

### 5. Componentes (`src/components/`)
| Componente | Responsabilidad |
| --- | --- |
| `StoreShell` | Contenedor cliente global (`StoreProvider`, `Header`, `Footer`, `CartDrawer`, `StoreModals`). |
| `Header` / `Footer` | Navegación principal, buscador, selector de ubicación y pie institucional. |
| `HeroCarousel` / `PromoBanners` / `BenefitsStrip` | Secciones promocionales de la portada. |
| `CatalogSection` / `ProductCard` / `JerseyVisual` | Grilla de productos, tarjetas y representación visual de camisetas. |
| `ProductDetailView` | Galería, stock por talle, estampado en vivo y preguntas y respuestas. |
| `CartDrawer` / `CartCheckoutView` | Cajón rápido de carrito y checkout completo por pasos. |
| `OrdersView` | Historial de pedidos y simulador de seguimiento Envío Full. |
| `AuthView` / `AccountView` / `AdminView` | Acceso de usuario, gestión de cuenta y administración del catálogo. |
| `StoreModals` | Modales transversales (guía de talles, selector de departamento, etc.). |
