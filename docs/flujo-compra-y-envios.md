# Flujo de compra, envíos y seguimiento

Este documento detalla la lógica de dominio implementada para precios en `$U`, personalización de camisetas, cálculo de envíos en los 19 departamentos de Uruguay, checkout y seguimiento logístico.

---

## Flujo de compra

```mermaid
flowchart LR
  Catalog["Catálogo / Búsqueda"] --> PDP["Detalle (/producto/[slug])"]
  PDP -->|"Talle + Estampado opcional"| Cart["Carrito (/carrito)"]
  Cart -->|"Departamento + Envío"| Pay["Pago y Cupones"]
  Pay -->|"Confirmación"| Order["Orden creada (/mis-compras)"]
  Order -->|"5 etapas"| Track["Simulador Envío Full"]
```

---

## Precios, personalización y cupones

- **Moneda**: Pesos uruguayos (`$U`), formateados mediante `formatUYU` (`es-UY`, redondeo sin decimales).
- **Personalización (nombre y dorsal)**: Agrega un costo fijo de **`$U 490`** (`PERSONALIZATION_FEE` en `src/services/catalogService.ts`) por unidad personalizada.
- **Cupones promocionales** (`VALID_COUPONS` en `src/context/StoreContext.tsx`):
  - `GOLTEX10`: 10% de descuento sobre el subtotal.
  - `CELESTE15`: 15% de descuento sobre el subtotal.

---

## Cálculo de envíos en Uruguay (`src/utils/formatters.ts`)

El costo y plazo de entrega dependen de la zona asignada al departamento seleccionado (`getDepartmentZone`) y del umbral de envío gratis (`FREE_SHIPPING_THRESHOLD = $U 3.900`):

### Zonas por departamento
- **Zona `metro`**: `Montevideo`, `Canelones`, `San José`.
- **Zona `cercano`**: `Maldonado`, `Colonia`, `Florida`, `Lavalleja`, `Rocha`, `Flores`.
- **Zona `interior`**: Resto de los 19 departamentos (`Salto`, `Paysandú`, `Rivera`, `Tacuarembó`, `Soriano`, `Durazno`, `Cerro Largo`, `Treinta y Tres`, `Río Negro`, `Artigas`).

### Opciones y tarifas base (`calculateShippingOptions`)

| Método (`ShippingMethodId`) | Zona `metro` | Zona `cercano` | Zona `interior` | Envío gratis (`>= $U 3.900`) |
| --- | --- | --- | --- | --- |
| `domicilio-express` (Envío Full Flex / prioritario) | `$U 240` (Llega mañana) | `$U 320` (24–48 hs hábiles) | `$U 390` (24–48 hs hábiles) | Sí (`$U 0`) |
| `domicilio-estandar` (Agencia DAC / Mirtrans) | `$U 170` (48 hs hábiles) | `$U 240` (2–4 días hábiles) | `$U 290` (2–4 días hábiles) | Sí (`$U 0`) |
| `retiro-sucursal` (Sucursal 18 de Julio / Pickit) | `$U 0` (Hoy en 2 hs) | `$U 0` (24–48 hs hábiles) | `$U 0` (24–48 hs hábiles) | Siempre gratis |

---

## Seguimiento de pedidos (`/mis-compras`)

Cada `CompletedOrder` registra un historial `TrackingEvent[]` con 5 etapas (`TrackingStage` de `0` a `4`), que puede avanzarse de forma manual o automática desde el simulador en `/mis-compras`. Todos los pedidos, el carrito y las cuentas de usuario se persisten localmente en `localStorage`.
